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

const PatchSubscriptionSchema = z.object({
  action: z.literal('cancel')
})

export async function PATCH(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const auth = await getAuthUser(request)
    if (!auth) return apiError('Unauthorized', 401)
    const { user, supabase } = auth

    const body = await request.json()
    const parsed = PatchSubscriptionSchema.safeParse(body)
    if (!parsed.success) return apiError('Validation failed', 400, parsed.error.format())

    const { data: sub, error: subError } = await supabase
      .from('subscriptions')
      .select('id, user_id, status')
      .eq('id', params.id)
      .maybeSingle()

    if (subError || !sub) return apiError('Subscription not found', 404)
    if (sub.user_id !== user.id) return apiError('Forbidden', 403)
    if (sub.status !== 'active') return apiError('Subscription is not active', 400)

    const { error: rpcError } = await supabase.rpc('cancel_subscription', {
      p_subscription_id: params.id,
      p_user_id: user.id
    })

    if (rpcError) return apiError('Failed to cancel subscription', 500, rpcError)

    return withCors(NextResponse.json({
      success: true,
      force_refresh: true,
      message: 'Call supabase.auth.refreshSession() to update your session'
    }, { status: 200 }))
  } catch (error: any) {
    return apiError(error.message, 500)
  }
}
