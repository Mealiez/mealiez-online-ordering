-- Migration: process_payment_webhook functions

-- public.process_payment_success
CREATE OR REPLACE FUNCTION public.process_payment_success(
  p_order_id     uuid,
  p_provider_ref text,
  p_amount       numeric
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_order    public.orders%ROWTYPE;
  v_payment  public.payments%ROWTYPE;
BEGIN
  -- Select order with lock
  SELECT * INTO v_order
  FROM public.orders
  WHERE id = p_order_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Order not found';
  END IF;

  IF v_order.status != 'pending_payment' THEN
    RAISE EXCEPTION 'Order is not in pending_payment state';
  END IF;

  -- Select payment with lock
  SELECT * INTO v_payment
  FROM public.payments
  WHERE provider_ref = p_provider_ref
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Payment not found';
  END IF;

  -- Prevent terminal state overwrite (FR-WAL-5)
  IF v_payment.status IN ('success', 'failed') THEN
    RETURN jsonb_build_object('status', v_payment.status, 'idempotent', true);
  END IF;

  -- Update order
  UPDATE public.orders
  SET status = 'placed', placed_at = now()
  WHERE id = p_order_id;

  -- Update payment
  UPDATE public.payments
  SET status = 'success', amount = p_amount
  WHERE provider_ref = p_provider_ref;

  -- Increment coupon used_count if applied
  IF v_order.coupon_id IS NOT NULL THEN
    UPDATE public.coupons
    SET used_count = used_count + 1
    WHERE id = v_order.coupon_id;
  END IF;

  RETURN jsonb_build_object(
    'status', 'success',
    'order_id', p_order_id
  );
END;
$$;

GRANT EXECUTE ON FUNCTION public.process_payment_success TO service_role;
REVOKE EXECUTE ON FUNCTION public.process_payment_success FROM PUBLIC, anon, authenticated;

-- public.process_payment_failure
CREATE OR REPLACE FUNCTION public.process_payment_failure(
  p_order_id     uuid,
  p_provider_ref text
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_order      public.orders%ROWTYPE;
  v_payment    public.payments%ROWTYPE;
  v_order_item public.order_items%ROWTYPE;
BEGIN
  -- Select order with lock
  SELECT * INTO v_order
  FROM public.orders
  WHERE id = p_order_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Order not found';
  END IF;

  IF v_order.status != 'pending_payment' THEN
    RAISE EXCEPTION 'Order is not in pending_payment state';
  END IF;

  -- Select payment with lock
  SELECT * INTO v_payment
  FROM public.payments
  WHERE provider_ref = p_provider_ref
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Payment not found';
  END IF;

  IF v_payment.status IN ('success', 'failed') THEN
    RETURN jsonb_build_object('status', v_payment.status, 'idempotent', true);
  END IF;

  -- Update order
  UPDATE public.orders
  SET status = 'cancelled'
  WHERE id = p_order_id;

  -- Update payment
  UPDATE public.payments
  SET status = 'failed'
  WHERE provider_ref = p_provider_ref;

  -- Restore stock_qty for finite-stock items via decrement_stock(-qty)
  FOR v_order_item IN (SELECT * FROM public.order_items WHERE order_id = p_order_id)
  LOOP
    PERFORM public.decrement_stock(v_order_item.menu_item_id, -v_order_item.qty);
  END LOOP;

  RETURN jsonb_build_object(
    'status', 'failed',
    'order_id', p_order_id
  );
END;
$$;

GRANT EXECUTE ON FUNCTION public.process_payment_failure TO service_role;
REVOKE EXECUTE ON FUNCTION public.process_payment_failure FROM PUBLIC, anon, authenticated;
