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

export async function GET(request: Request) {
  try {
    const auth = await getAuthUser(request)
    if (!auth) return apiError('Unauthorized', 401)
    const { user, supabase } = auth

    const { searchParams } = new URL(request.url)
    const tenantId = searchParams.get('tenantId')

    if (!tenantId) {
      return apiError('Missing tenantId query parameter', 400)
    }

    // Authorization check
    const userRole = user.app_metadata?.role
    const callerTenantId = user.app_metadata?.tenant_id

    const isStaff = ['owner', 'admin', 'manager'].includes(userRole)
    const isSuperAdmin = await isVerifiedPlatformAdmin(supabase, user.id)

    if (!isStaff && !isSuperAdmin) {
      return apiError('Forbidden: Only staff or support can access customer directory', 403)
    }

    if (isStaff && callerTenantId !== tenantId) {
      return apiError('Forbidden: You can only view customers of your own tenant', 403)
    }

    // Step 1: Get distinct user IDs from orders
    const { data: orderUsers, error: orderUsersError } = await supabase
      .from('orders')
      .select('user_id')
      .eq('tenant_id', tenantId)

    if (orderUsersError) return apiError('Failed to fetch orders data', 500, orderUsersError)

    // Step 2: Get distinct user IDs from subscriptions
    const { data: subUsers, error: subUsersError } = await supabase
      .from('subscriptions')
      .select('user_id')
      .eq('tenant_id', tenantId)

    if (subUsersError) return apiError('Failed to fetch subscriptions data', 500, subUsersError)

    // Step 3: Merge and de-duplicate IDs
    const userIdsSet = new Set<string>()
    orderUsers?.forEach(o => userIdsSet.add(o.user_id))
    subUsers?.forEach(s => userIdsSet.add(s.user_id))
    const userIds = Array.from(userIdsSet)

    if (userIds.length === 0) {
      return withCors(NextResponse.json({ customers: [] }, { status: 200 }))
    }

    // Step 4: Fetch user details
    const { data: customers, error: fetchError } = await supabase
      .from('users')
      .select('id, full_name, phone, avatar_url, user_type, role')
      .in('id', userIds)

    if (fetchError) return apiError('Failed to fetch customer details', 500, fetchError)

    return withCors(NextResponse.json({ customers }, { status: 200 }))

  } catch (error: any) {
    return apiError(error.message, 500)
  }
}