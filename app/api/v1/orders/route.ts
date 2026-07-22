import { NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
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

    const { searchParams } = new URL(request.url)
    const page = parseInt(searchParams.get('page') || '1', 10)
    const pageSize = parseInt(searchParams.get('page_size') || '20', 10)
    const statusFilter = searchParams.get('status')
    const tenantIdParam = searchParams.get('tenant_id')

    const appMetadata = user.app_metadata || {}
    const userTenantId = appMetadata.tenant_id

    const isStaff = userTenantId && tenantIdParam === userTenantId

    const offset = (page - 1) * pageSize

    let query = supabase
      .from('orders')
      .select(`
        id, status, total, placed_at, created_at,
        order_items (id, qty, unit_price, menu_items(id, name, image_url))
      `, { count: 'exact' })

    if (isStaff) {
      query = query.eq('tenant_id', userTenantId)
      if (statusFilter) {
        query = query.eq('status', statusFilter)
      }
    } else {
      query = query.eq('user_id', user.id)
    }

    query = query
      .order('placed_at', { ascending: false })
      .range(offset, offset + pageSize - 1)

    const { data, count, error } = await query

    if (error) {
      return apiError(error.message, 500, error)
    }

    return withCors(NextResponse.json({
      data,
      meta: {
        total: count || 0,
        page,
        page_size: pageSize,
        total_pages: Math.ceil((count || 0) / pageSize)
      }
    }, { status: 200 }))
  } catch (error: any) {
    return apiError(error.message, 500)
  }
}