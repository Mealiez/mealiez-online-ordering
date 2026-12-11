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

const PaymentInitiateSchema = z.object({
  order_id: z.string().uuid()
})

export async function POST(request: Request) {
  try {
    const auth = await getAuthUser(request)
    if (!auth) return apiError('Unauthorized', 401)
    const { user, supabase } = auth

    const body = await request.json()
    const parsed = PaymentInitiateSchema.safeParse(body)
    if (!parsed.success) return apiError('Validation failed', 400, parsed.error.format())
    const { order_id } = parsed.data

    const { data: order, error: orderError } = await supabase
      .from('orders')
      .select('id, total, status, tenant_id')
      .eq('id', order_id)
      .eq('user_id', user.id)
      .single()

    if (orderError || !order) {
      return apiError('Order not found', 404)
    }

    if (order.status !== 'pending_payment') {
      return apiError('Order is not in pending_payment state', 409, { current_status: order.status })
    }

    // Mock payment adapter
    const paymentProvider = 'razorpay'
    const paymentRef = `pay_${Date.now()}_${Math.random().toString(36).substring(7)}`

    const { error: insertError } = await supabase
      .from('payments')
      .insert({
        order_id: order.id,
        provider: paymentProvider,
        provider_ref: paymentRef,
        status: 'initiated',
        amount: order.total
      })

    if (insertError) {
      return apiError('Failed to initiate payment', 500, insertError)
    }

    return withCors(NextResponse.json({
      orderId: order.id,
      status: 'pending_payment',
      total: Number(order.total),
      paymentIntent: {
        provider: paymentProvider,
        clientSecret: `mock_secret_${paymentRef}`,
        paymentRef: paymentRef
      }
    }, { status: 200 }))
  } catch (error: any) {
    return apiError(error.message, 500)
  }
}