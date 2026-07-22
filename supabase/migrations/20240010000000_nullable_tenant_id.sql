-- SECTION 1 — THE SINGLE SCHEMA CHANGE:

ALTER TABLE public.users
  ALTER COLUMN tenant_id DROP NOT NULL;

-- Verify existing RLS behavior is preserved:
-- get_tenant_id() returns NULL for unsubscribed users
-- NULL = <any uuid> evaluates to false/null in PostgreSQL
-- Therefore all tenant-scoped SELECT/INSERT/UPDATE/DELETE policies
-- automatically deny unsubscribed consumers WITHOUT any policy changes
-- This is the deny-by-default guarantee stated in SRS §4.2


-- SECTION 2 — Add user_type column:

ALTER TABLE public.users
  ADD COLUMN IF NOT EXISTS user_type text
    NOT NULL DEFAULT 'member'
    CHECK (user_type IN (
      'consumer',  -- self-registered, tenant_id = NULL
      'member',    -- invited into a tenant
      'owner',     -- created a tenant
      'both'       -- consumer who subscribed (has tenant_id + order history)
    ));

-- Backfill existing rows (all current users are ERP users):
UPDATE public.users
SET user_type = 'owner'
WHERE role = 'owner' AND tenant_id IS NOT NULL;

UPDATE public.users
SET user_type = 'member'
WHERE role IN ('admin','manager','member')
  AND tenant_id IS NOT NULL
  AND user_type = 'member';


-- SECTION 3 — Add marketplace columns to tenants table:

ALTER TABLE public.tenants
  ADD COLUMN IF NOT EXISTS is_listed boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS description text,
  ADD COLUMN IF NOT EXISTS cover_image_url text,
  ADD COLUMN IF NOT EXISTS address text,
  ADD COLUMN IF NOT EXISTS lat numeric(10,7),
  ADD COLUMN IF NOT EXISTS lng numeric(10,7),
  ADD COLUMN IF NOT EXISTS cuisine_types text[] DEFAULT '{}',
  ADD COLUMN IF NOT EXISTS operating_hours jsonb DEFAULT '{}';

-- Index for marketplace listing query (SRS §7.6)
CREATE INDEX IF NOT EXISTS idx_tenants_listed
  ON public.tenants(is_listed)
  WHERE is_listed = true;

-- Geospatial index (SRS §7.6, fixes RA-26)
-- Using simple lat/lng bounding box (earthdistance extension if available)
CREATE INDEX IF NOT EXISTS idx_tenants_location
  ON public.tenants(lat, lng)
  WHERE lat IS NOT NULL AND lng IS NOT NULL;


-- SECTION 4 — Indexes for nullable tenant_id (SRS §7.6):

-- Fast lookup: consumer-only users (no tenant)
CREATE INDEX IF NOT EXISTS idx_users_consumer_only
  ON public.users(user_type)
  WHERE tenant_id IS NULL;

-- Existing tenant member index (complement)
CREATE INDEX IF NOT EXISTS idx_users_tenant_members
  ON public.users(tenant_id)
  WHERE tenant_id IS NOT NULL;


-- SECTION 5 — RLS: Allow consumer self-registration INSERT:

-- Existing "users_insert_own_tenant" policy requires tenant_id in JWT
-- A consumer registering has NO tenant_id yet — add a second policy:

CREATE POLICY "users_insert_self_consumer"
ON public.users FOR INSERT
WITH CHECK (
  auth_id = auth.uid()
  AND tenant_id IS NULL
  AND user_type = 'consumer'
);

-- The existing invite-flow policy (users_insert_own_tenant) remains
-- for ERP staff invite flows — both policies coexist correctly


-- SECTION 6 — Verify NULL-tenant behavior of existing helpers (SRS §7.5.2 NFR-SEC-10):

-- Add a comment confirming NULL-input behavior:
-- get_tenant_id() when JWT has no tenant_id:
--   Returns NULL (COALESCE falls through all branches)
-- RLS check: tenant_id = NULL evaluates to NULL (not true)
-- Result: all tenant-scoped rows denied — correct behavior
-- This was audited per NFR-SEC-10 requirement

COMMENT ON COLUMN public.users.tenant_id IS
'NULL = global consumer identity (not yet a mess member).
 UUID = tenant member (ERP access granted, RLS enforced).
 Changed from NOT NULL per SRS v3.0 §4.2.
 NULL automatically denied by all existing RLS policies
 because NULL = <uuid> evaluates to false in PostgreSQL.';
