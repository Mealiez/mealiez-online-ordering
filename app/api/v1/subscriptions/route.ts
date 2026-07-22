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

    const { data: sub, error } = await supabase
      .from('subscriptions')
      .select(`
        id, status, started_at, ends_at,
        plans(id, name, price, billing_cycle),
        tenants(id, name, slug)
      `)
      .eq('user_id', user.id)
      .eq('status', 'active')
      .maybeSingle()

    if (error) return apiError(error.message, 500, error)

    return withCors(NextResponse.json({ data: sub || null }, { status: 200 }))
  } catch (error: any) {
    return apiError(error.message, 500)
  }
}

const PostSubscriptionSchema = z.object({
  tenant_id: z.string().uuid(),
  plan_id: z.string().uuid()
})

export async function POST(request: Request) {
  try {
    const auth = await getAuthUser(request)
    if (!auth) return apiError('Unauthorized', 401)
    const { user, supabase } = auth

    const body = await request.json()
    const parsed = PostSubscriptionSchema.safeParse(body)
    if (!parsed.success) return apiError('Validation failed', 400, parsed.error.format())
    const { tenant_id, plan_id } = parsed.data

    const { data: existingSub } = await supabase
      .from('subscriptions')
      .select('id')
      .eq('user_id', user.id)
      .eq('status', 'active')
      .maybeSingle()

    if (existingSub) {
      return apiError('ALREADY_SUBSCRIBED', 409, { message: 'You already have an active subscription' })
    }

    const { data: tenant, error: tenantError } = await supabase
      .from('tenants')
      .select('id, is_listed')
      .eq('id', tenant_id)
      .maybeSingle()

    if (tenantError || !tenant || !tenant.is_listed) {
      return apiError('TENANT_NOT_FOUND', 404, { message: 'Tenant not found or not listed' })
    }

    const { data: plan, error: planError } = await supabase
      .from('plans')
      .select('id, is_active')
      .eq('id', plan_id)
      .eq('tenant_id', tenant_id)
      .maybeSingle()

    if (planError || !plan || !plan.is_active) {
      return apiError('PLAN_NOT_FOUND', 404, { message: 'Plan not found or inactive for this tenant' })
    }

    const { data: rpcData, error: rpcError } = await supabase.rpc('join_mess', {
      p_user_id: user.id,
      p_tenant_id: tenant_id,
      p_plan_id: plan_id
    })

    if (rpcError) {
      return apiError('Failed to join mess', 500, rpcError)
    }

    return withCors(NextResponse.json({
      subscriptionId: rpcData.subscription_id,
      status: 'pending_confirmation',
      redirectTo: null,
      force_refresh: true
    }, { status: 201 }))
  } catch (error: any) {
    return apiError(error.message, 500)
  }
}