import { NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { apiError, withCors } from '@/lib/api/middleware'
import { extractBearerToken, getDeferredFeatureGate } from '@/lib/commerce/deferred-features'

/**
 * Preserves public read-only access to historical ratings/reviews via anon RLS.
 * Never uses service_role and blocks new review/rating writes while deferred (01.08 / ADR-008).
 */
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const tenantId = searchParams.get('tenantId')
    const userId = searchParams.get('userId')

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
    const supabaseAnonKey =
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY

    if (!supabaseUrl || !supabaseAnonKey) {
      return apiError('INTERNAL_ERROR', 'Missing Supabase configuration', 500)
    }

    const supabase = createClient(supabaseUrl, supabaseAnonKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    })

    let query = supabase
      .from('ratings_reviews')
      .select('id, rating, comment, owner_reply, created_at, users(id, full_name, avatar_url)')

    if (tenantId) {
      query = query.eq('tenant_id', tenantId)
    }
    if (userId) {
      query = query.eq('user_id', userId)
    }

    const { data: reviews, error: fetchError } = await query.order('created_at', { ascending: false })

    if (fetchError) {
      return apiError('INTERNAL_ERROR', fetchError.message, 500)
    }

    return withCors(NextResponse.json({ reviews: reviews || [], deferred: true }, { status: 200 }))
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Internal Server Error'
    return apiError('INTERNAL_ERROR', message, 500)
  }
}

export async function POST(request: Request) {
  const token = extractBearerToken(request)
  if (!token) return apiError('UNAUTHENTICATED', 'Unauthorized', 401)

  const gate = getDeferredFeatureGate('reviews')
  return apiError(gate.code, gate.message, gate.status)
}
