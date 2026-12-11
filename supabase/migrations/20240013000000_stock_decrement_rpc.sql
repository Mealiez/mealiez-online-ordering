-- Migration: stock decrement RPC

CREATE OR REPLACE FUNCTION public.decrement_stock(
  p_item_id uuid,
  p_qty     integer
)
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE v_new_qty integer;
BEGIN
  UPDATE menu_items
  SET stock_qty = stock_qty - p_qty
  WHERE id = p_item_id
    AND stock_qty IS NOT NULL
    AND stock_qty >= p_qty
  RETURNING stock_qty INTO v_new_qty;

  -- Returns null if no row updated (insufficient stock)
  RETURN v_new_qty;
END;
$$;

GRANT EXECUTE ON FUNCTION public.decrement_stock TO authenticated, service_role;
