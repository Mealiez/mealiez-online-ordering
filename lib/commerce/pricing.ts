import 'server-only'

export type CouponType = 'percentage' | 'flat'

export interface CouponRow {
  id: string
  code: string
  discount_type: CouponType
  value: number
  min_order_amt: number
  expires_at: string | null
  max_uses: number | null
  used_count: number
  is_active: boolean
}

export function calculateDiscount(
  _subtotal: number,
  _coupon: CouponRow
): number {
  // 01.08 containment (ADR-008): coupons are deferred; never apply discounts.
  return 0
}

export function isCouponValid(
  _coupon: CouponRow | null,
  _subtotal: number
): { valid: boolean; reason?: string } {
  // 01.08 containment (ADR-008): reject all coupon validations while deferred.
  return { valid: false, reason: 'Coupons are deferred and currently disabled.' }
}

export function calculateOrderTotal(
  items: Array<{ unit_price: number; qty: number }>,
  _coupon: CouponRow | null
): {
  subtotal: number
  discount: number
  total: number
  coupon_id: string | null
} {
  const subtotal = items.reduce((acc, item) => acc + item.unit_price * item.qty, 0)

  // 01.08 containment: never silently apply discounts or bind coupon_id.
  return {
    subtotal,
    discount: 0,
    total: Math.max(0, subtotal),
    coupon_id: null,
  }
}