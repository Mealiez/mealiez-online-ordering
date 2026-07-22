import { NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { z } from 'zod'
import { withCors } from '@/lib/api/middleware'
import { isValidTransition, OrderStatus } from '@/lib/commerce/order-state-machine'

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

const PatchStatusSchema = z.object({
  status: z.string()
})

export async function PATCH(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const auth = await getAuthUser(request)
    if (!auth) return apiError('Unauthorized', 401)
    const { user, supabase } = auth

    const appMetadata = user.app_metadata || {}
    const role = appMetadata.role
    const userTenantId = appMetadata.tenant_id

    if (!userTenantId || (role !== 'admin' && role !== 'manager' && role !== 'owner')) {
      return apiError('Require tenant staff role', 403)
    }

    const body = await request.json()
    const parsed = PatchStatusSchema.safeParse(body)
    if (!parsed.success) return apiError('Validation failed', 400, parsed.error.format())
    const { status: targetStatus } = parsed.data as { status: OrderStatus }

    const { data: order, error: orderError } = await supabase
      .from('orders')
      .select('id, tenant_id, status')
      .eq('id', params.id)
      .maybeSingle()

    if (orderError) return apiError(orderError.message, 500, orderError)
    if (!order) return apiError('Order not found', 404)

    if (order.tenant_id !== userTenantId) {
      return apiError('FORBIDDEN_TENANT', 403, { message: 'Order does not belong to your tenant' })
    }

    const currentStatus = order.status as OrderStatus
    if (!isValidTransition(currentStatus, targetStatus)) {
      return apiError('INVALID_STATUS_TRANSITION', 409, { message: `Cannot transition from ${currentStatus} to ${targetStatus}` })
    }

    const { data: updatedOrder, error: updateError } = await supabase
      .from('orders')
      .update({ status: targetStatus, updated_at: new Date().toISOString() })
      .eq('id', params.id)
      .select('id, status, updated_at')
      .single()

    if (updateError) return apiError(updateError.message, 500, updateError)

    return withCors(NextResponse.json({
      orderId: updatedOrder.id,
      status: updatedOrder.status,
      updatedAt: updatedOrder.updated_at
    }, { status: 200 }))
  } catch (error: any) {
    return apiError(error.message, 500)
  }
}