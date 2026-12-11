-- SECTION 1 — join_mess() RPC (FR-ID-2):

CREATE OR REPLACE FUNCTION public.join_mess(
  p_user_id    uuid,
  p_tenant_id  uuid,
  p_plan_id    uuid
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_user        public.users%ROWTYPE;
  v_plan        public.plans%ROWTYPE;
  v_sub_id      uuid;
BEGIN

  -- Verify user exists and does not already have an active subscription
  SELECT * INTO v_user FROM public.users WHERE id = p_user_id;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'USER_NOT_FOUND: %', p_user_id;
  END IF;

  -- Verify plan belongs to the tenant and is active
  SELECT * INTO v_plan
  FROM public.plans
  WHERE id = p_plan_id AND tenant_id = p_tenant_id AND is_active = true;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'PLAN_NOT_FOUND: % for tenant %', p_plan_id, p_tenant_id;
  END IF;

  -- Check for existing active subscription (belt-and-suspenders beyond unique index)
  IF EXISTS (
    SELECT 1 FROM public.subscriptions
    WHERE user_id = p_user_id AND status = 'active'
  ) THEN
    RAISE EXCEPTION 'ALREADY_SUBSCRIBED: user % already has an active subscription', p_user_id;
  END IF;

  -- ATOMIC: update user + create subscription in one transaction
  UPDATE public.users
  SET
    tenant_id = p_tenant_id,
    role      = 'member',
    user_type = CASE
      WHEN user_type = 'consumer' THEN 'both'
      ELSE user_type
    END
  WHERE id = p_user_id;

  -- Create subscription row in pending_confirmation state
  -- (status upgraded to 'active' by payment webhook — FR-SUB-2)
  INSERT INTO public.subscriptions (user_id, tenant_id, plan_id, status)
  VALUES (p_user_id, p_tenant_id, p_plan_id, 'pending_confirmation')
  RETURNING id INTO v_sub_id;

  -- Create wallet if not exists
  INSERT INTO public.wallets (user_id)
  VALUES (p_user_id)
  ON CONFLICT (user_id) DO NOTHING;

  RETURN jsonb_build_object(
    'subscription_id', v_sub_id,
    'status',          'pending_confirmation',
    'redirect_to',     null
    -- redirect_to set to app.mealiez.in ONLY after payment webhook confirms
    -- Never redirect before webhook confirmation (FR-SUB-2, fixes RA-04)
  );

EXCEPTION
  WHEN others THEN
    RAISE EXCEPTION 'join_mess failed: %', SQLERRM;
END;
$$;

GRANT EXECUTE ON FUNCTION public.join_mess
  TO service_role;
REVOKE EXECUTE ON FUNCTION public.join_mess
  FROM PUBLIC, anon, authenticated;
-- Called by webhook handler (service role) after payment confirmed

-- SECTION 2 — confirm_subscription() (called by webhook after payment):

CREATE OR REPLACE FUNCTION public.confirm_subscription(
  p_subscription_id uuid,
  p_provider_ref    text
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_sub     public.subscriptions%ROWTYPE;
  v_user_id uuid;
BEGIN
  SELECT * INTO v_sub
  FROM public.subscriptions
  WHERE id = p_subscription_id AND status = 'pending_confirmation';

  IF NOT FOUND THEN
    -- Already confirmed or cancelled — idempotent, return current state
    SELECT * INTO v_sub FROM public.subscriptions WHERE id = p_subscription_id;
    RETURN jsonb_build_object(
      'subscription_id', p_subscription_id,
      'status',          COALESCE(v_sub.status, 'not_found'),
      'idempotent',      true
    );
  END IF;

  -- Activate subscription
  UPDATE public.subscriptions
  SET status = 'active', started_at = now()
  WHERE id = p_subscription_id;

  -- Client must now force refreshSession() — enforced by API response
  RETURN jsonb_build_object(
    'subscription_id',  p_subscription_id,
    'status',           'active',
    'user_id',          v_sub.user_id,
    'tenant_id',        v_sub.tenant_id,
    'redirect_to',      'app.mealiez.in'
    -- FR-SUB-2: redirect only after this confirmation
  );
END;
$$;

GRANT EXECUTE ON FUNCTION public.confirm_subscription TO service_role;
REVOKE EXECUTE ON FUNCTION public.confirm_subscription FROM PUBLIC, anon, authenticated;

-- SECTION 3 — cancel_subscription() (FR-SUB-3, FR-ID-7, FR-ID-8):

CREATE OR REPLACE FUNCTION public.cancel_subscription(
  p_subscription_id uuid,
  p_user_id         uuid
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_sub public.subscriptions%ROWTYPE;
BEGIN
  SELECT * INTO v_sub
  FROM public.subscriptions
  WHERE id = p_subscription_id
    AND user_id = p_user_id
    AND status = 'active';

  IF NOT FOUND THEN
    RAISE EXCEPTION 'SUBSCRIPTION_NOT_FOUND or not active';
  END IF;

  -- Cancel subscription
  UPDATE public.subscriptions
  SET status = 'cancelled', cancelled_at = now()
  WHERE id = p_subscription_id;

  -- Revoke tenant membership (FR-ID-7)
  -- Open Item OI-3: confirmed behavior = clear immediately
  UPDATE public.users
  SET
    tenant_id = NULL,
    user_type = 'consumer',
    role      = 'member'
  WHERE id = p_user_id;

  -- FR-ID-8: Client must force refreshSession() after this
  -- Enforced by API route response instruction to caller

  RETURN jsonb_build_object(
    'subscription_id', p_subscription_id,
    'status',          'cancelled',
    'tenant_id',       null,
    'force_refresh',   true
    -- API route must call supabase.auth.refreshSession() on receiving this
  );
END;
$$;

GRANT EXECUTE ON FUNCTION public.cancel_subscription TO service_role;
REVOKE EXECUTE ON FUNCTION public.cancel_subscription FROM PUBLIC, anon, authenticated;

-- SECTION 4 — UPDATE onboard_new_tenant() (FR-ID-3):

-- Handle both: brand-new signup AND existing global user creating a business.

CREATE OR REPLACE FUNCTION public.onboard_new_tenant(
  p_auth_id     uuid,
  p_full_name   text,
  p_org_name    text,
  p_plan        text DEFAULT 'free'
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_tenant_id uuid;
  v_user_id   uuid;
  v_slug      text;
BEGIN
  -- Generate unique slug
  v_slug := lower(regexp_replace(p_org_name,'[^a-zA-Z0-9]','-','g'));
  v_slug := regexp_replace(v_slug, '-+', '-', 'g');
  v_slug := trim(both '-' from v_slug);
  v_slug := v_slug || '-' || substr(gen_random_uuid()::text, 1, 6);

  -- Create tenant
  INSERT INTO public.tenants (name, slug, plan)
  VALUES (p_org_name, v_slug, p_plan)
  RETURNING id INTO v_tenant_id;

  -- FR-ID-3: Handle both new identity AND existing consumer (ON CONFLICT)
  INSERT INTO public.users (auth_id, tenant_id, full_name, role, user_type)
  VALUES (p_auth_id, v_tenant_id, p_full_name, 'owner', 'owner')
  ON CONFLICT (auth_id)
  DO UPDATE SET
    tenant_id = v_tenant_id,
    role      = 'owner',
    user_type = 'owner',
    full_name = COALESCE(p_full_name, public.users.full_name)
  RETURNING id INTO v_user_id;

  -- Seed feature flags
  PERFORM public.seed_tenant_features(v_tenant_id);

  RETURN jsonb_build_object(
    'tenant_id', v_tenant_id,
    'user_id',   v_user_id,
    'slug',      v_slug,
    'role',      'owner',
    'user_type', 'owner'
  );

EXCEPTION
  WHEN others THEN
    RAISE EXCEPTION 'Onboarding failed: %', SQLERRM;
END;
$$;

-- SECTION 5 — register_consumer() function:

CREATE OR REPLACE FUNCTION public.register_consumer(
  p_auth_id   uuid,
  p_full_name text,
  p_phone     text DEFAULT NULL
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_user_id uuid;
BEGIN
  INSERT INTO public.users (auth_id, full_name, phone, role, user_type, tenant_id)
  VALUES (p_auth_id, p_full_name, p_phone, 'member', 'consumer', NULL)
  ON CONFLICT (auth_id)
  DO UPDATE SET
    full_name = COALESCE(p_full_name, public.users.full_name),
    phone     = COALESCE(p_phone, public.users.phone)
  RETURNING id INTO v_user_id;

  -- Create wallet for consumer
  INSERT INTO public.wallets (user_id)
  VALUES (v_user_id)
  ON CONFLICT (user_id) DO NOTHING;

  RETURN jsonb_build_object(
    'user_id',   v_user_id,
    'user_type', 'consumer',
    'tenant_id', null
  );

EXCEPTION
  WHEN others THEN
    RAISE EXCEPTION 'Consumer registration failed: %', SQLERRM;
END;
$$;

GRANT EXECUTE ON FUNCTION public.register_consumer TO service_role;
REVOKE EXECUTE ON FUNCTION public.register_consumer FROM PUBLIC, anon, authenticated;
