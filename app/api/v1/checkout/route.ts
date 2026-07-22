import { NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { z } from 'zod'
import { withCors } from '@/lib/api/middleware'
import { isCouponValid, calculateOrderTotal } from '@/lib/commerce/pricing'

const apiError = (message: string, status: number = 500, details?: any) => {
  return withCors(NextResponse.json({ error: message, details }, { status }))
}

const getAuthUser = async (request: Request) => {
  const authHeader = request.headers.get('Authorization')
  if (!authHeader) return null
  const token = authHeader.replace('Bearer ', '')

  const supabaseAdmin = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    { auth: { persistSession: false, autoRefreshToken: false } }
  )
  const { data: { user }, error } = await supabaseAdmin.auth.getUser(token)
  if (error || !user) return null
  return { user, supabase: supabaseAdmin }
}

const CheckoutSchema = z.object({
  cart_id: z.string().uuid(),
  coupon_code: z.string().optional()
})

export async function POST(request: Request) {
  try {
    const auth = await getAuthUser(request)
    if (!auth) return apiError('Unauthorized', 401)
    const { user, supabase } = auth

    const body = await request.json()
    const parsed = CheckoutSchema.safeParse(body)
    if (!parsed.success) return apiError('Validation failed', 400, parsed.error.format())
    const { cart_id, coupon_code } = parsed.data

    const { data: cart, error: cartError } = await supabase
      .from('carts')
      .select('id, user_id, tenant_id, status, cart_items(qty, menu_item_id, menu_items(id, name, price, is_available, stock_qty))')
      .eq('id', cart_id)
      .eq('user_id', user.id)
      .eq('status', 'open')
      .single()

    if (cartError || !cart) {
      return apiError('Cart not found or not open', 404)
    }

    if (!cart.cart_items || cart.cart_items.length === 0) {
      return apiError('Cart is empty', 422)
    }

    const unavailableItems = []
    for (const item of cart.cart_items) {
      const mi = item.menu_items as any
      if (!mi || Array.isArray(mi)) {
        return apiError('Invalid menu item data', 500)
      }
      
      if (!mi.is_available) {
        unavailableItems.push({ item_id: mi.id, name: mi.name, reason: 'Item is not available' })
        continue
      }
      if (mi.stock_qty !== null && mi.stock_qty < item.qty) {
        unavailableItems.push({ item_id: mi.id, name: mi.name, reason: `Insufficient stock (Requested: ${item.qty}, Available: ${mi.stock_qty})` })
      }
    }

    if (unavailableItems.length > 0) {
      return apiError('Some items are no longer available', 422, { unavailableItems })
    }

    let couponRow = null
    if (coupon_code) {
      const { data: cpn } = await supabase
        .from('coupons')
        .select('*')
        .eq('code', coupon_code)
        .maybeSingle()
        
      if (!cpn || (cpn.tenant_id && cpn.tenant_id !== cart.tenant_id)) {
        return apiError('INVALID_COUPON', 422, { message: 'Coupon is not valid for this mess' })
      }
      couponRow = cpn
    }

    const pricingItems = cart.cart_items.map(ci => ({
      unit_price: (ci.menu_items as any).price,
      qty: ci.qty
    }))

    const orderPricing = calculateOrderTotal(pricingItems, couponRow)

    if (couponRow) {
      const validation = isCouponValid(couponRow, orderPricing.subtotal)
      if (!validation.valid) {
        return apiError('INVALID_COUPON', 422, { message: validation.reason })
      }
    }

    // Atomic stock decrement
    const decrementedItems = []
    let decrementFailed = false
    
    for (const item of cart.cart_items) {
      const mi = item.menu_items as any
      if (mi.stock_qty !== null) {
        const { data: newQty, error: decrError } = await supabase.rpc('decrement_stock', {
          p_item_id: item.menu_item_id,
          p_qty: item.qty
        })
        
        if (decrError || newQty === null) {
          decrementFailed = true
          break
        }
        decrementedItems.push({ item_id: item.menu_item_id, qty: item.qty })
      }
    }

    if (decrementFailed) {
      // Rollback successful decrements by incrementing them back
      for (const di of decrementedItems) {
        await supabase.rpc('decrement_stock', { p_item_id: di.item_id, p_qty: -di.qty })
      }
      return apiError('OUT_OF_STOCK', 409, { message: 'One or more items ran out of stock during checkout' })
    }

    const { data: order, error: orderError } = await supabase
      .from('orders')
      .insert({
        user_id: user.id,
        tenant_id: cart.tenant_id,
        status: 'pending_payment',
        total: orderPricing.total,
        coupon_id: orderPricing.coupon_id,
        placed_at: null
      })
      .select('id')
      .single()

    if (orderError || !order) {
      return apiError('Failed to create order', 500, orderError)
    }

    const orderItemsToInsert = cart.cart_items.map(ci => ({
      order_id: order.id,
      menu_item_id: ci.menu_item_id,
      qty: ci.qty,
      unit_price: (ci.menu_items as any).price
    }))

    const { error: insertOrderItemsError } = await supabase
      .from('order_items')
      .insert(orderItemsToInsert)
      
    if (insertOrderItemsError) {
      return apiError('Failed to insert order items', 500, insertOrderItemsError)
    }

    if (couponRow) {
      await supabase
        .from('coupons')
        .update({ used_count: couponRow.used_count + 1 })
        .eq('id', couponRow.id)
    }

    await supabase
      .from('carts')
      .update({ status: 'converted' })
      .eq('id', cart.id)

    // Mock payment adapter for now
    const paymentProvider = 'stripe'
    const paymentRef = `pay_${Date.now()}_${Math.random().toString(36).substring(7)}`
    
    await supabase
      .from('payments')
      .insert({
        order_id: order.id,
        provider: paymentProvider,
        provider_ref: paymentRef,
        status: 'initiated',
        amount: orderPricing.total
      })

    return withCors(NextResponse.json({
      orderId: order.id,
      status: 'pending_payment',
      total: orderPricing.total,
      paymentIntent: { 
        provider: paymentProvider, 
        clientSecret: `mock_secret_${paymentRef}`
      }
    }, { status: 200 }))

  } catch (error: any) {
    return apiError(error.message, 500)
  }
}