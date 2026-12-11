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
  subtotal: number,
  coupon: CouponRow
): number {
  if (coupon.discount_type === 'percentage') {
    const discount = subtotal * (coupon.value / 100)
    return Math.min(discount, subtotal)
  } else if (coupon.discount_type === 'flat') {
    return Math.min(coupon.value, subtotal)
  }
  return 0
}

export function isCouponValid(
  coupon: CouponRow | null,
  subtotal: number
): { valid: boolean; reason?: string } {
  if (!coupon) {
    return { valid: false, reason: 'Coupon not found' }
  }
  if (!coupon.is_active) {
    return { valid: false, reason: 'Coupon is not active' }
  }
  if (coupon.expires_at && new Date(coupon.expires_at) < new Date()) {
    return { valid: false, reason: 'Coupon has expired' }
  }
  if (coupon.min_order_amt > 0 && subtotal < coupon.min_order_amt) {
    return { valid: false, reason: `Minimum order amount of ${coupon.min_order_amt} not met` }
  }
  if (coupon.max_uses !== null && coupon.used_count >= coupon.max_uses) {
    return { valid: false, reason: 'Coupon usage limit reached' }
  }
  return { valid: true }
}

export function calculateOrderTotal(
  items: Array<{ unit_price: number; qty: number }>,
  coupon: CouponRow | null
): {
  subtotal: number
  discount: number
  total: number
  coupon_id: string | null
} {
  const subtotal = items.reduce((acc, item) => acc + item.unit_price * item.qty, 0)
  
  let discount = 0
  let coupon_id = null

  if (coupon) {
    const validation = isCouponValid(coupon, subtotal)
    if (validation.valid) {
      discount = calculateDiscount(subtotal, coupon)
      coupon_id = coupon.id
    }
  }

  const total = Math.max(0, subtotal - discount)

  return {
    subtotal,
    discount,
    total,
    coupon_id
  }
}