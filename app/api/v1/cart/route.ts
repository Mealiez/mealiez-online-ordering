import { NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { z } from 'zod'
import { withCors } from '@/lib/api/middleware'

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

export async function GET(request: Request) {
  try {
    const auth = await getAuthUser(request)
    if (!auth) return apiError('Unauthorized', 401)
    const { user, supabase } = auth

    const { data: cart, error: cartError } = await supabase
      .from('carts')
      .select('id, tenant_id, status, cart_items(id, menu_item_id, qty, menu_items(id, name, price, is_available, stock_qty, image_url))')
      .eq('user_id', user.id)
      .eq('status', 'open')
      .maybeSingle()

    if (cartError) return apiError(cartError.message, 500, cartError)
    if (!cart) return withCors(NextResponse.json({ cart: null }, { status: 200 }))

    return withCors(NextResponse.json({ cart }, { status: 200 }))
  } catch (error: any) {
    return apiError(error.message, 500)
  }
}

const PostCartSchema = z.object({
  menu_item_id: z.string().uuid(),
  qty: z.number().int().min(1)
})

export async function POST(request: Request) {
  try {
    const auth = await getAuthUser(request)
    if (!auth) return apiError('Unauthorized', 401)
    const { user, supabase } = auth

    const body = await request.json()
    const parsed = PostCartSchema.safeParse(body)
    if (!parsed.success) return apiError('Validation failed', 400, parsed.error.format())
    const { menu_item_id, qty } = parsed.data

    const { data: menuItem, error: itemError } = await supabase
      .from('menu_items')
      .select('tenant_id, is_available')
      .eq('id', menu_item_id)
      .single()

    if (itemError || !menuItem || !menuItem.is_available) {
      return apiError('ITEM_NOT_FOUND', 404, { message: 'Menu item not found or unavailable' })
    }

    const { data: openCart, error: openCartError } = await supabase
      .from('carts')
      .select('id, tenant_id')
      .eq('user_id', user.id)
      .eq('status', 'open')
      .maybeSingle()

    if (openCartError) return apiError(openCartError.message, 500, openCartError)

    let cartId = openCart?.id

    if (openCart) {
      if (openCart.tenant_id !== menuItem.tenant_id) {
        return withCors(NextResponse.json({
          error: {
            code: 'CART_TENANT_CONFLICT',
            message: 'Your cart contains items from a different mess. Clear your cart to add items from this mess.',
            current_tenant_id: openCart.tenant_id
          }
        }, { status: 409 }))
      }
    } else {
      const { data: newCart, error: newCartError } = await supabase
        .from('carts')
        .insert({ user_id: user.id, tenant_id: menuItem.tenant_id, status: 'open' })
        .select('id')
        .single()
      
      if (newCartError) return apiError('Failed to create cart', 500, newCartError)
      cartId = newCart.id
    }

    const { data: existingItem } = await supabase
      .from('cart_items')
      .select('id, qty')
      .eq('cart_id', cartId)
      .eq('menu_item_id', menu_item_id)
      .maybeSingle()

    if (existingItem) {
      const { error: updateError } = await supabase
        .from('cart_items')
        .update({ qty: existingItem.qty + qty })
        .eq('id', existingItem.id)
      if (updateError) return apiError(updateError.message, 500, updateError)
    } else {
      const { error: insertError } = await supabase
        .from('cart_items')
        .insert({ cart_id: cartId, menu_item_id, qty })
      if (insertError) return apiError(insertError.message, 500, insertError)
    }

    const { data: finalCart } = await supabase
      .from('carts')
      .select('id, tenant_id, status, cart_items(id, menu_item_id, qty, menu_items(id, name, price, is_available, stock_qty, image_url))')
      .eq('id', cartId)
      .single()

    return withCors(NextResponse.json({ cart: finalCart }, { status: 200 }))
  } catch (error: any) {
    return apiError(error.message, 500)
  }
}

const PatchCartSchema = z.object({
  item_id: z.string().uuid(),
  qty: z.number().int().min(0)
})

export async function PATCH(request: Request) {
  try {
    const auth = await getAuthUser(request)
    if (!auth) return apiError('Unauthorized', 401)
    const { user, supabase } = auth

    const body = await request.json()
    const parsed = PatchCartSchema.safeParse(body)
    if (!parsed.success) return apiError('Validation failed', 400, parsed.error.format())
    const { item_id, qty } = parsed.data

    const { data: cartItem, error: cartItemError } = await supabase
      .from('cart_items')
      .select('id, cart_id, carts!inner(user_id, status)')
      .eq('id', item_id)
      .eq('carts.user_id', user.id)
      .eq('carts.status', 'open')
      .maybeSingle()

    if (cartItemError || !cartItem) {
      return apiError('Cart item not found', 404)
    }

    if (qty === 0) {
      await supabase.from('cart_items').delete().eq('id', item_id)
    } else {
      await supabase.from('cart_items').update({ qty }).eq('id', item_id)
    }

    const { data: updatedCart } = await supabase
      .from('carts')
      .select('id, tenant_id, status, cart_items(id, menu_item_id, qty, menu_items(id, name, price, is_available, stock_qty, image_url))')
      .eq('id', cartItem.cart_id)
      .single()

    return withCors(NextResponse.json({ cart: updatedCart }, { status: 200 }))
  } catch (error: any) {
    return apiError(error.message, 500)
  }
}

export async function DELETE(request: Request) {
  try {
    const auth = await getAuthUser(request)
    if (!auth) return apiError('Unauthorized', 401)
    const { user, supabase } = auth

    const { error } = await supabase
      .from('carts')
      .update({ status: 'abandoned' })
      .eq('user_id', user.id)
      .eq('status', 'open')

    if (error) return apiError(error.message, 500, error)

    return withCors(NextResponse.json({ success: true, cart: null }, { status: 200 }))
  } catch (error: any) {
    return apiError(error.message, 500)
  }
}