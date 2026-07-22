-- Migration: process_refund function
-- FR-WAL-6, RA-16: atomic refund transaction

CREATE OR REPLACE FUNCTION public.process_refund(
  p_order_id    uuid,
  p_reason      text,
  p_operator_id uuid
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_order    public.orders%ROWTYPE;
  v_payment  public.payments%ROWTYPE;
  v_wallet   public.wallets%ROWTYPE;
  v_wallet_tx_id uuid;
BEGIN
  -- 1. Select order with lock
  SELECT * INTO v_order
  FROM public.orders
  WHERE id = p_order_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'ORDER_NOT_FOUND: %', p_order_id;
  END IF;

  -- 2. Verify order status (FR-WAL-6: placed, preparing, ready)
  IF v_order.status NOT IN ('placed', 'preparing', 'ready', 'delivered') THEN
    RAISE EXCEPTION 'INVALID_ORDER_STATUS: Order is in status % and cannot be refunded', v_order.status;
  END IF;

  -- 3. Select payment with lock
  SELECT * INTO v_payment
  FROM public.payments
  WHERE order_id = p_order_id AND status = 'success'
  FOR UPDATE;

  IF NOT FOUND THEN
    -- Check if already refunded
    IF EXISTS (
      SELECT 1 FROM public.payments 
      WHERE order_id = p_order_id AND status = 'refunded'
    ) THEN
      RAISE EXCEPTION 'ALREADY_REFUNDED: Order % has already been refunded', p_order_id;
    ELSE
      RAISE EXCEPTION 'PAYMENT_NOT_FOUND: No successful payment found for order %', p_order_id;
    END IF;
  END IF;

  -- 4. Update payment status to refunded
  UPDATE public.payments
  SET status = 'refunded', updated_at = now()
  WHERE id = v_payment.id;

  -- 5. Transition order to cancelled if not yet delivered
  IF v_order.status IN ('placed', 'preparing', 'ready') THEN
    UPDATE public.orders
    SET status = 'cancelled', updated_at = now()
    WHERE id = p_order_id;
  END IF;

  -- 6. Credit customer's wallet
  -- Ensure wallet exists
  INSERT INTO public.wallets (user_id, balance)
  VALUES (v_order.user_id, 0)
  ON CONFLICT (user_id) DO NOTHING;

  SELECT * INTO v_wallet
  FROM public.wallets
  WHERE user_id = v_order.user_id
  FOR UPDATE;

  UPDATE public.wallets
  SET balance = balance + v_order.total, updated_at = now()
  WHERE id = v_wallet.id;

  -- 7. Insert wallet transaction
  INSERT INTO public.wallet_transactions (wallet_id, amount, type, ref)
  VALUES (v_wallet.id, v_order.total, 'credit', p_order_id::text)
  RETURNING id INTO v_wallet_tx_id;

  RETURN jsonb_build_object(
    'success',       true,
    'order_id',      p_order_id,
    'refund_amount', v_order.total,
    'wallet_tx_id',  v_wallet_tx_id,
    'wallet_balance', v_wallet.balance + v_order.total
  );

EXCEPTION
  WHEN others THEN
    RAISE EXCEPTION 'process_refund failed: %', SQLERRM;
END;
$$;

GRANT EXECUTE ON FUNCTION public.process_refund TO service_role;
REVOKE EXECUTE ON FUNCTION public.process_refund FROM PUBLIC, anon, authenticated;
