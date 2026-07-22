import { NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { withCors } from '@/lib/api/middleware'

const apiError = (message: string, status: number = 500, details?: any) => {
  return withCors(NextResponse.json({ error: message, details }, { status }))
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const q = searchParams.get('q') || ''
    const latStr = searchParams.get('lat')
    const lngStr = searchParams.get('lng')
    const radiusStr = searchParams.get('radius_km')
    const cuisine = searchParams.get('cuisine')
    const page = parseInt(searchParams.get('page') || '1', 10)
    let pageSize = parseInt(searchParams.get('page_size') || '20', 10)
    
    if (pageSize > 50) pageSize = 50
    const offset = (page - 1) * pageSize

    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      { auth: { persistSession: false, autoRefreshToken: false } }
    )

    let query = supabase
      .from('tenants')
      .select(`
        id, name, slug, description, cover_image_url,
        address, lat, lng, cuisine_types,
        operating_hours, is_listed,
        plans (id, name, price, billing_cycle, is_active)
      `, { count: 'exact' })
      .eq('is_listed', true)
      .eq('is_active', true)

    if (q) {
      query = query.ilike('name', `%${q}%`)
    }

    if (cuisine) {
      const cuisineArray = cuisine.split(',').map(c => c.trim())
      query = query.overlaps('cuisine_types', cuisineArray)
    }

    if (latStr && lngStr && radiusStr) {
      const lat = parseFloat(latStr)
      const lng = parseFloat(lngStr)
      const radius_km = parseFloat(radiusStr)
      const latDelta = radius_km / 111
      const lngDelta = radius_km / 111
      
      query = query
        .gte('lat', lat - latDelta)
        .lte('lat', lat + latDelta)
        .gte('lng', lng - lngDelta)
        .lte('lng', lng + lngDelta)
    }

    query = query
      .range(offset, offset + pageSize - 1)
      .order('name', { ascending: true })

    const { data, count, error } = await query

    if (error) {
      return apiError(error.message, 500, error)
    }

    const response = NextResponse.json({
      data,
      meta: {
        total: count || 0,
        page,
        page_size: pageSize,
        total_pages: Math.ceil((count || 0) / pageSize)
      }
    }, { status: 200 })

    response.headers.set('Cache-Control', 'public, s-maxage=60, stale-while-revalidate=300')

    return withCors(response)

  } catch (error: any) {
    return apiError(error.message || 'Internal Server Error', 500)
  }
}