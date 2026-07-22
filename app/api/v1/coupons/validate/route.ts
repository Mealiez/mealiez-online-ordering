import { NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { z } from 'zod'
import { withCors } from '@/lib/api/middleware'
import { isCouponValid } from '@/lib/commerce/pricing'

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

const ValidateCouponSchema = z.object({
  code: z.string().min(1),
  tenant_id: z.string().uuid(),
  subtotal: z.number().min(0)
})

export async function POST(request: Request) {
  try {
    const auth = await getAuthUser(request)
    if (!auth) return apiError('Unauthorized', 401)
    const { supabase } = auth

    const body = await request.json()
    const parsed = ValidateCouponSchema.safeParse(body)
    if (!parsed.success) return apiError('Validation failed', 400, parsed.error.format())
    const { code, tenant_id, subtotal } = parsed.data

    const { data: coupon, error: couponError } = await supabase
      .from('coupons')
      .select('*')
      .eq('code', code)
      .maybeSingle()

    if (couponError) return apiError(couponError.message, 500, couponError)
    if (!coupon) {
      return withCors(NextResponse.json({ valid: false, reason: 'Coupon not found' }, { status: 200 }))
    }

    if (coupon.tenant_id && coupon.tenant_id !== tenant_id) {
      return withCors(NextResponse.json({ valid: false, reason: 'Coupon is not valid for this mess' }, { status: 200 }))
    }

    const validation = isCouponValid(coupon, subtotal)
    if (!validation.valid) {
      return withCors(NextResponse.json({ valid: false, reason: validation.reason }, { status: 200 }))
    }

    return withCors(NextResponse.json({
      valid: true,
      coupon: {
        id: coupon.id,
        code: coupon.code,
        discount_type: coupon.discount_type,
        value: Number(coupon.value),
        min_order_amt: Number(coupon.min_order_amt)
      }
    }, { status: 200 }))
  } catch (error: any) {
    return apiError(error.message, 500)
  }
}