import { NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { withCors } from '@/lib/api/middleware'

const apiError = (message: string, status: number = 500, details?: any) => {
  return withCors(NextResponse.json({ error: message, details }, { status }))
}

export async function GET(
  request: Request,
  { params }: { params: { tenantId: string } }
) {
  try {
    const tenantId = params.tenantId

    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      { auth: { persistSession: false, autoRefreshToken: false } }
    )

    const tenantPromise = supabase
      .from('tenants')
      .select(`
        id, name, slug, description, cover_image_url,
        address, lat, lng, cuisine_types,
        operating_hours, is_listed, is_active,
        plans (id, name, description, price, billing_cycle, is_active)
      `)
      .eq('id', tenantId)
      .eq('is_listed', true)
      .eq('is_active', true)
      .single()

    const menusPromise = supabase
      .from('menus')
      .select(`
        id, name, is_active,
        menu_items (id, name, description, price, is_available, stock_qty, image_url)
      `)
      .eq('tenant_id', tenantId)
      .eq('is_active', true)
      .eq('menu_items.is_available', true)

    const ratingsPromise = supabase
      .from('ratings_reviews')
      .select('rating', { count: 'exact' })
      .eq('tenant_id', tenantId)

    const [tenantRes, menusRes, ratingsRes] = await Promise.all([
      tenantPromise,
      menusPromise,
      ratingsPromise
    ])

    if (tenantRes.error) {
      if (tenantRes.error.code === 'PGRST116') {
        return apiError('Tenant not found or inactive', 404)
      }
      return apiError(tenantRes.error.message, 500, tenantRes.error)
    }

    const tenant = tenantRes.data
    const menus = menusRes.data || []
    const activePlans = (tenant.plans || []).filter((p: any) => p.is_active)
    
    let avgRating = 0
    let ratingCount = ratingsRes.count || 0
    if (ratingsRes.data && ratingsRes.data.length > 0) {
      const sum = ratingsRes.data.reduce((acc, row) => acc + row.rating, 0)
      avgRating = sum / ratingsRes.data.length
    }

    const response = NextResponse.json({
      tenant: {
        id: tenant.id,
        name: tenant.name,
        slug: tenant.slug,
        description: tenant.description,
        cover_image_url: tenant.cover_image_url,
        address: tenant.address,
        lat: tenant.lat,
        lng: tenant.lng,
        cuisine_types: tenant.cuisine_types,
        operating_hours: tenant.operating_hours,
        is_listed: tenant.is_listed,
        is_active: tenant.is_active
      },
      menu: menus,
      rating: {
        average: Number(avgRating.toFixed(1)),
        count: ratingCount
      },
      plans: activePlans
    }, { status: 200 })

    response.headers.set('Cache-Control', 'public, s-maxage=30, stale-while-revalidate=120')

    return withCors(response)

  } catch (error: any) {
    return apiError(error.message || 'Internal Server Error', 500)
  }
}