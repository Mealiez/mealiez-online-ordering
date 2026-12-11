import { NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { z } from 'zod'
import { withCors } from '@/lib/api/middleware'

const apiError = (message: string, status: number = 500, details?: any) => {
  return withCors(NextResponse.json({ error: message, details }, { status }))
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const tenantId = searchParams.get('tenantId')

    if (!tenantId) {
      return apiError('Missing tenantId', 400)
    }

    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      { auth: { persistSession: false, autoRefreshToken: false } }
    )

    const { data, error } = await supabase
      .from('menus')
      .select(`
        id, name, is_active,
        menu_items (id, name, description, price, is_available, stock_qty, image_url)
      `)
      .eq('tenant_id', tenantId)
      .eq('is_active', true)
      .eq('menu_items.is_available', true)

    if (error) {
      return apiError(error.message, 500, error)
    }

    const response = NextResponse.json({ data }, { status: 200 })
    response.headers.set('Cache-Control', 'public, s-maxage=30')
    return withCors(response)

  } catch (error: any) {
    return apiError(error.message || 'Internal Server Error', 500)
  }
}

const PostMenuSchema = z.object({
  name: z.string().min(1),
  items: z.array(z.object({
    name: z.string().min(1),
    price: z.number().min(0),
    description: z.string().optional(),
    image_url: z.string().url().optional()
  })).optional()
})

export async function POST(request: Request) {
  try {
    const authHeader = request.headers.get('Authorization')
    if (!authHeader) {
      return apiError('Unauthorized', 401)
    }
    const token = authHeader.replace('Bearer ', '')

    const supabaseAdmin = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!,
      { auth: { persistSession: false, autoRefreshToken: false } }
    )

    const { data: { user }, error: userError } = await supabaseAdmin.auth.getUser(token)
    if (userError || !user) {
      return apiError(userError?.message || 'Unauthorized', 401)
    }

    const appMetadata = user.app_metadata || {}
    const role = appMetadata.role
    const tenant_id = appMetadata.tenant_id

    if (!tenant_id || (role !== 'admin' && role !== 'manager' && role !== 'owner')) {
      return apiError('Require tenant staff role', 403)
    }

    const body = await request.json()
    const parsed = PostMenuSchema.safeParse(body)
    if (!parsed.success) {
      return apiError('Validation failed', 400, parsed.error.format())
    }

    const { name, items } = parsed.data

    const { data: menuData, error: menuError } = await supabaseAdmin
      .from('menus')
      .insert({
        tenant_id,
        name,
        is_active: true
      })
      .select()
      .single()

    if (menuError) {
      return apiError(menuError.message, 500, menuError)
    }

    let createdItems = []
    if (items && items.length > 0) {
      const itemsToInsert = items.map(item => ({
        ...item,
        tenant_id,
        menu_id: menuData.id,
        is_available: true
      }))

      const { data: itemsData, error: itemsError } = await supabaseAdmin
        .from('menu_items')
        .insert(itemsToInsert)
        .select()

      if (itemsError) {
        return apiError('Menu created but failed to add items: ' + itemsError.message, 500, itemsError)
      }
      createdItems = itemsData
    }

    return withCors(NextResponse.json({
      success: true,
      data: {
        ...menuData,
        menu_items: createdItems
      }
    }, { status: 201 }))

  } catch (error: any) {
    return apiError(error.message || 'Internal Server Error', 500)
  }
}