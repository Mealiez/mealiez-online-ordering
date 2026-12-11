import { NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { z } from 'zod'
import { withCors } from '@/lib/api/middleware'
import { isVerifiedPlatformAdmin } from '@/lib/auth/platform-admin'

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

const RefundSchema = z.object({
  orderId: z.string().uuid(),
  reason: z.string().min(1)
})

export async function POST(request: Request) {
  try {
    const auth = await getAuthUser(request)
    if (!auth) return apiError('Unauthorized', 401)
    const { user, supabase } = auth

    const body = await request.json()
    const parsed = RefundSchema.safeParse(body)
    if (!parsed.success) return apiError('Validation failed', 400, parsed.error.format())
    const { orderId, reason } = parsed.data

    // 1. Check user roles in app_metadata
    const userRole = user.app_metadata?.role
    const tenantId = user.app_metadata?.tenant_id

    const isStaff = ['owner', 'admin', 'manager'].includes(userRole)
    const isSuperAdmin = await isVerifiedPlatformAdmin(supabase, user.id)

    if (!isStaff && !isSuperAdmin) {
      return apiError('Forbidden: Only staff or support can refund orders', 403)
    }

    // 2. Retrieve the order to check tenant scoping
    const { data: order, error: orderError } = await supabase
      .from('orders')
      .select('id, tenant_id, status, total')
      .eq('id', orderId)
      .maybeSingle()

    if (orderError || !order) {
      return apiError('Order not found', 404, orderError)
    }

    // 3. Enforce tenant isolation for staff
    if (isStaff && order.tenant_id !== tenantId) {
      return apiError('Forbidden: You can only refund orders from your own business', 403)
    }

    // 4. Call the atomic database transaction RPC
    const { data: refundResult, error: rpcError } = await supabase.rpc('process_refund', {
      p_order_id: orderId,
      p_reason: reason,
      p_operator_id: user.id
    })

    if (rpcError) {
      if (rpcError.message.includes('INVALID_ORDER_STATUS') || rpcError.message.includes('ALREADY_REFUNDED') || rpcError.message.includes('PAYMENT_NOT_FOUND')) {
        return apiError(rpcError.message, 400, rpcError)
      }
      return apiError('Failed to process refund: ' + rpcError.message, 500, rpcError)
    }

    return withCors(NextResponse.json({
      success: true,
      refund: refundResult
    }, { status: 200 }))

  } catch (error: any) {
    return apiError(error.message, 500)
  }
}