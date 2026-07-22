-- ====================================================
-- SECTION 1 — PLANS TABLE (§7.2.1)
-- ====================================================

CREATE TABLE public.plans (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id     uuid NOT NULL
                  REFERENCES public.tenants(id) ON DELETE CASCADE,
  name          text NOT NULL,
  description   text,
  price         numeric(10,2) NOT NULL CHECK (price >= 0),
  billing_cycle text NOT NULL
                  CHECK (billing_cycle IN ('monthly','weekly','one_time')),
  is_active     boolean NOT NULL DEFAULT true,
  created_at    timestamptz NOT NULL DEFAULT now(),
  updated_at    timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX idx_plans_tenant ON public.plans(tenant_id);
CREATE INDEX idx_plans_active ON public.plans(tenant_id, is_active);

CREATE TRIGGER plans_updated_at
  BEFORE UPDATE ON public.plans
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- ====================================================
-- SECTION 2 — SUBSCRIPTIONS TABLE (§7.2.2)
-- ====================================================

CREATE TABLE public.subscriptions (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id       uuid NOT NULL REFERENCES public.users(id) ON DELETE RESTRICT,
  tenant_id     uuid NOT NULL REFERENCES public.tenants(id) ON DELETE RESTRICT,
  plan_id       uuid NOT NULL REFERENCES public.plans(id) ON DELETE RESTRICT,
  status        text NOT NULL DEFAULT 'pending_confirmation'
                  CHECK (status IN (
                    'pending_confirmation','active',
                    'cancelled','expired'
                  )),
  started_at    timestamptz NOT NULL DEFAULT now(),
  ends_at       timestamptz,
  cancelled_at  timestamptz,
  created_at    timestamptz NOT NULL DEFAULT now(),
  updated_at    timestamptz NOT NULL DEFAULT now()
);

-- FR-ID-2, RA-19: DB-enforced single active membership per user
CREATE UNIQUE INDEX idx_subscriptions_one_active
  ON public.subscriptions(user_id)
  WHERE status = 'active';

CREATE INDEX idx_subscriptions_user ON public.subscriptions(user_id);
CREATE INDEX idx_subscriptions_tenant ON public.subscriptions(tenant_id);

CREATE TRIGGER subscriptions_updated_at
  BEFORE UPDATE ON public.subscriptions
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- ====================================================
-- SECTION 3 — MENUS TABLE (§7.2.3)
-- ====================================================

CREATE TABLE public.menus (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id   uuid NOT NULL
                REFERENCES public.tenants(id) ON DELETE CASCADE,
  name        text NOT NULL,
  is_active   boolean NOT NULL DEFAULT true,
  created_at  timestamptz NOT NULL DEFAULT now(),
  updated_at  timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX idx_menus_tenant ON public.menus(tenant_id);

CREATE TRIGGER menus_updated_at
  BEFORE UPDATE ON public.menus
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- ====================================================
-- SECTION 4 — MENU_ITEMS TABLE (§7.2.4)
-- ====================================================

CREATE TABLE public.menu_items (
  id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  menu_id      uuid NOT NULL REFERENCES public.menus(id) ON DELETE CASCADE,
  tenant_id    uuid NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,
  name         text NOT NULL,
  description  text,
  price        numeric(10,2) NOT NULL CHECK (price >= 0),
  is_available boolean NOT NULL DEFAULT true,
  stock_qty    integer CHECK (stock_qty IS NULL OR stock_qty >= 0),
  -- NULL = unlimited availability (FR-ORD-6)
  -- integer = finite stock, decremented atomically at checkout
  image_url    text,
  created_at   timestamptz NOT NULL DEFAULT now(),
  updated_at   timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX idx_menu_items_menu ON public.menu_items(menu_id);
CREATE INDEX idx_menu_items_available
  ON public.menu_items(menu_id, is_available)
  WHERE is_available = true;

CREATE TRIGGER menu_items_updated_at
  BEFORE UPDATE ON public.menu_items
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- ====================================================
-- SECTION 5 — CARTS TABLE (§7.2.5)
-- ====================================================

CREATE TABLE public.carts (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id    uuid NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  tenant_id  uuid NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,
  -- FR-ORD-1: cart is single-mess scoped
  status     text NOT NULL DEFAULT 'open'
               CHECK (status IN ('open','converted','abandoned')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- One open cart per user at a time
CREATE UNIQUE INDEX idx_carts_one_open
  ON public.carts(user_id)
  WHERE status = 'open';

CREATE INDEX idx_carts_user ON public.carts(user_id);

CREATE TRIGGER carts_updated_at
  BEFORE UPDATE ON public.carts
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- ====================================================
-- SECTION 6 — CART_ITEMS TABLE (§7.2.6)
-- ====================================================

CREATE TABLE public.cart_items (
  id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  cart_id      uuid NOT NULL REFERENCES public.carts(id) ON DELETE CASCADE,
  menu_item_id uuid NOT NULL REFERENCES public.menu_items(id) ON DELETE RESTRICT,
  qty          integer NOT NULL CHECK (qty > 0),
  created_at   timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX idx_cart_items_cart ON public.cart_items(cart_id);

-- ====================================================
-- SECTION 7 — COUPONS TABLE (§7.2.12)
-- ====================================================

CREATE TABLE public.coupons (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id     uuid REFERENCES public.tenants(id) ON DELETE CASCADE,
  -- NULL = platform-wide coupon
  code          text NOT NULL UNIQUE,
  discount_type text NOT NULL CHECK (discount_type IN ('percentage','flat')),
  value         numeric(10,2) NOT NULL CHECK (value > 0),
  min_order_amt numeric(10,2) DEFAULT 0,
  expires_at    timestamptz,
  max_uses      integer,
  used_count    integer NOT NULL DEFAULT 0,
  is_active     boolean NOT NULL DEFAULT true,
  created_at    timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX idx_coupons_code ON public.coupons(code);
CREATE INDEX idx_coupons_tenant ON public.coupons(tenant_id)
  WHERE tenant_id IS NOT NULL;

-- ====================================================
-- SECTION 8 — ORDERS TABLE (§7.2.7)
-- ====================================================

CREATE TABLE public.orders (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id    uuid NOT NULL REFERENCES public.users(id) ON DELETE RESTRICT,
  tenant_id  uuid NOT NULL REFERENCES public.tenants(id) ON DELETE RESTRICT,
  status     text NOT NULL DEFAULT 'pending_payment'
               CHECK (status IN (
                 'pending_payment','placed','preparing',
                 'ready','delivered','cancelled'
               )),
  -- FR-ORD-7: state machine enforced server-side in lib/commerce/order-state-machine.ts
  total      numeric(10,2) NOT NULL CHECK (total >= 0),
  coupon_id  uuid REFERENCES public.coupons(id) ON DELETE SET NULL,
  placed_at  timestamptz,
  -- NULL until payment confirmed
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- SRS §7.6 indexes:
CREATE INDEX idx_orders_tenant_status
  ON public.orders(tenant_id, status);
-- ERP incoming-orders list

CREATE INDEX idx_orders_user_placed
  ON public.orders(user_id, placed_at DESC);
-- Consumer order history, paginated

CREATE TRIGGER orders_updated_at
  BEFORE UPDATE ON public.orders
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- ====================================================
-- SECTION 9 — ORDER_ITEMS TABLE (§7.2.8)
-- ====================================================

CREATE TABLE public.order_items (
  id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id     uuid NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  menu_item_id uuid NOT NULL REFERENCES public.menu_items(id) ON DELETE RESTRICT,
  qty          integer NOT NULL CHECK (qty > 0),
  unit_price   numeric(10,2) NOT NULL,
  -- snapshot at order time — price may change after
  created_at   timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX idx_order_items_order ON public.order_items(order_id);

-- ====================================================
-- SECTION 10 — WALLETS TABLE (§7.2.9)
-- ====================================================

CREATE TABLE public.wallets (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id    uuid NOT NULL UNIQUE
               REFERENCES public.users(id) ON DELETE CASCADE,
  balance    numeric(10,2) NOT NULL DEFAULT 0 CHECK (balance >= 0),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TRIGGER wallets_updated_at
  BEFORE UPDATE ON public.wallets
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- ====================================================
-- SECTION 11 — WALLET_TRANSACTIONS TABLE (§7.2.10)
-- ====================================================

CREATE TABLE public.wallet_transactions (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  wallet_id  uuid NOT NULL
               REFERENCES public.wallets(id) ON DELETE RESTRICT,
  amount     numeric(10,2) NOT NULL,
  type       text NOT NULL CHECK (type IN ('credit','debit')),
  ref        text,
  -- order id or refund reference
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX idx_wallet_tx_wallet ON public.wallet_transactions(wallet_id);

-- ====================================================
-- SECTION 12 — PAYMENTS TABLE (§7.2.11)
-- ====================================================

CREATE TABLE public.payments (
  id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id     uuid NOT NULL REFERENCES public.orders(id) ON DELETE RESTRICT,
  provider     text NOT NULL,
  provider_ref text NOT NULL UNIQUE,
  -- FR-WAL-5: idempotency key — unique constraint prevents double-processing
  status       text NOT NULL DEFAULT 'initiated'
                 CHECK (status IN ('initiated','success','failed','refunded')),
  -- success and failed are TERMINAL states (FR-WAL-5)
  amount       numeric(10,2) NOT NULL,
  created_at   timestamptz NOT NULL DEFAULT now(),
  updated_at   timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX idx_payments_order ON public.payments(order_id);
CREATE INDEX idx_payments_ref ON public.payments(provider_ref);

CREATE TRIGGER payments_updated_at
  BEFORE UPDATE ON public.payments
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- ====================================================
-- SECTION 13 — RATINGS_REVIEWS TABLE (§7.2.13)
-- ====================================================

CREATE TABLE public.ratings_reviews (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     uuid NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  tenant_id   uuid NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,
  rating      integer NOT NULL CHECK (rating >= 1 AND rating <= 5),
  comment     text,
  owner_reply text,
  created_at  timestamptz NOT NULL DEFAULT now(),
  updated_at  timestamptz NOT NULL DEFAULT now(),

  CONSTRAINT ratings_reviews_unique_user_tenant
    UNIQUE (user_id, tenant_id)
  -- one review per consumer per mess
);

CREATE INDEX idx_ratings_tenant ON public.ratings_reviews(tenant_id);

CREATE TRIGGER ratings_reviews_updated_at
  BEFORE UPDATE ON public.ratings_reviews
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- ====================================================
-- SECTION 14 — RLS POLICIES (§7.5, §7.5.1 NFR-SEC-9)
-- ====================================================

-- Enable RLS on all new tables:

ALTER TABLE public.plans ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.menus ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.menu_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.carts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cart_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.coupons ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.wallets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.wallet_transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ratings_reviews ENABLE ROW LEVEL SECURITY;

-- PLANS: tenant staff only
CREATE POLICY "plans_select" ON public.plans FOR SELECT
  USING (tenant_id = public.get_tenant_id());
CREATE POLICY "plans_insert" ON public.plans FOR INSERT
  WITH CHECK (tenant_id = public.get_tenant_id()
    AND public.get_user_role() IN ('owner','admin','manager'));
CREATE POLICY "plans_update" ON public.plans FOR UPDATE
  USING (tenant_id = public.get_tenant_id())
  WITH CHECK (tenant_id = public.get_tenant_id()
    AND public.get_user_role() IN ('owner','admin','manager'));

-- MENUS: public read, tenant staff write
CREATE POLICY "menus_select_public" ON public.menus FOR SELECT
  USING (true); -- public marketplace read
CREATE POLICY "menus_insert" ON public.menus FOR INSERT
  WITH CHECK (tenant_id = public.get_tenant_id()
    AND public.get_user_role() IN ('owner','admin','manager'));
CREATE POLICY "menus_update" ON public.menus FOR UPDATE
  USING (tenant_id = public.get_tenant_id())
  WITH CHECK (tenant_id = public.get_tenant_id()
    AND public.get_user_role() IN ('owner','admin','manager'));

-- MENU_ITEMS: public read, tenant staff write
CREATE POLICY "menu_items_select_public" ON public.menu_items FOR SELECT
  USING (true); -- public marketplace read
CREATE POLICY "menu_items_insert" ON public.menu_items FOR INSERT
  WITH CHECK (tenant_id = public.get_tenant_id()
    AND public.get_user_role() IN ('owner','admin','manager'));
CREATE POLICY "menu_items_update" ON public.menu_items FOR UPDATE
  USING (tenant_id = public.get_tenant_id())
  WITH CHECK (tenant_id = public.get_tenant_id()
    AND public.get_user_role() IN ('owner','admin','manager'));

-- CARTS: consumer owns their own cart
CREATE POLICY "carts_consumer" ON public.carts FOR ALL
  USING (user_id = (
    SELECT id FROM public.users WHERE auth_id = auth.uid()
  ));

-- CART_ITEMS: via cart ownership
CREATE POLICY "cart_items_consumer" ON public.cart_items FOR ALL
  USING (cart_id IN (
    SELECT id FROM public.carts
    WHERE user_id = (
      SELECT id FROM public.users WHERE auth_id = auth.uid()
    )
  ));

-- ORDERS: §7.5.1 dual-scoped — consumer OR tenant staff
-- Each branch individually verified per NFR-SEC-9
CREATE POLICY "orders_select" ON public.orders FOR SELECT
  USING (
    user_id = (SELECT id FROM public.users WHERE auth_id = auth.uid())
    OR tenant_id = public.get_tenant_id()
  );
-- Consumer can create their own orders
CREATE POLICY "orders_insert" ON public.orders FOR INSERT
  WITH CHECK (
    user_id = (SELECT id FROM public.users WHERE auth_id = auth.uid())
  );
-- Only tenant staff can update status
CREATE POLICY "orders_update" ON public.orders FOR UPDATE
  USING (tenant_id = public.get_tenant_id())
  WITH CHECK (tenant_id = public.get_tenant_id()
    AND public.get_user_role() IN ('owner','admin','manager'));

-- ORDER_ITEMS: via order ownership
CREATE POLICY "order_items_select" ON public.order_items FOR SELECT
  USING (order_id IN (
    SELECT id FROM public.orders
    WHERE user_id = (SELECT id FROM public.users WHERE auth_id = auth.uid())
       OR tenant_id = public.get_tenant_id()
  ));

-- WALLETS: consumer owns their own wallet
CREATE POLICY "wallets_consumer" ON public.wallets FOR SELECT
  USING (user_id = (
    SELECT id FROM public.users WHERE auth_id = auth.uid()
  ));

-- WALLET_TRANSACTIONS: via wallet ownership
CREATE POLICY "wallet_tx_consumer" ON public.wallet_transactions FOR SELECT
  USING (wallet_id IN (
    SELECT id FROM public.wallets
    WHERE user_id = (
      SELECT id FROM public.users WHERE auth_id = auth.uid()
    )
  ));

-- PAYMENTS: consumer + tenant staff
CREATE POLICY "payments_select" ON public.payments FOR SELECT
  USING (order_id IN (
    SELECT id FROM public.orders
    WHERE user_id = (SELECT id FROM public.users WHERE auth_id = auth.uid())
       OR tenant_id = public.get_tenant_id()
  ));
-- No direct INSERT/UPDATE from client on payments table
-- Payments are created/updated exclusively by webhook handler via service role

-- SUBSCRIPTIONS: consumer views own, tenant staff views theirs
CREATE POLICY "subscriptions_select" ON public.subscriptions FOR SELECT
  USING (
    user_id = (SELECT id FROM public.users WHERE auth_id = auth.uid())
    OR tenant_id = public.get_tenant_id()
  );
CREATE POLICY "subscriptions_insert" ON public.subscriptions FOR INSERT
  WITH CHECK (
    user_id = (SELECT id FROM public.users WHERE auth_id = auth.uid())
  );
CREATE POLICY "subscriptions_update" ON public.subscriptions FOR UPDATE
  USING (
    user_id = (SELECT id FROM public.users WHERE auth_id = auth.uid())
    OR tenant_id = public.get_tenant_id()
  );

-- RATINGS: public read, consumer manages own
CREATE POLICY "ratings_select_public" ON public.ratings_reviews FOR SELECT
  USING (true);
CREATE POLICY "ratings_insert" ON public.ratings_reviews FOR INSERT
  WITH CHECK (user_id = (
    SELECT id FROM public.users WHERE auth_id = auth.uid()
  ));
CREATE POLICY "ratings_update" ON public.ratings_reviews FOR UPDATE
  USING (user_id = (
    SELECT id FROM public.users WHERE auth_id = auth.uid()
  ));

-- COUPONS: public read (for validation display), tenant + platform admin write
CREATE POLICY "coupons_select" ON public.coupons FOR SELECT
  USING (true);
