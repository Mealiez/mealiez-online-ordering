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
    // Public read
    const { searchParams } = new URL(request.url)
    const tenantId = searchParams.get('tenantId')
    const userId = searchParams.get('userId')

    const supabaseAdmin = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!,
      { auth: { persistSession: false, autoRefreshToken: false } }
    )

    let query = supabaseAdmin
      .from('ratings_reviews')
      .select('id, rating, comment, owner_reply, created_at, users(id, full_name, avatar_url)')

    if (tenantId) {
      query = query.eq('tenant_id', tenantId)
    }
    if (userId) {
      query = query.eq('user_id', userId)
    }

    const { data: reviews, error: fetchError } = await query.order('created_at', { ascending: false })

    if (fetchError) return apiError(fetchError.message, 500, fetchError)

    return withCors(NextResponse.json({ reviews }, { status: 200 }))
  } catch (error: any) {
    return apiError(error.message, 500)
  }
}

const PostReviewSchema = z.object({
  tenant_id: z.string().uuid(),
  rating: z.number().int().min(1).max(5),
  comment: z.string().optional()
})

export async function POST(request: Request) {
  try {
    const auth = await getAuthUser(request)
    if (!auth) return apiError('Unauthorized', 401)
    const { user, supabase } = auth

    const body = await request.json()
    const parsed = PostReviewSchema.safeParse(body)
    if (!parsed.success) return apiError('Validation failed', 400, parsed.error.format())
    const { tenant_id, rating, comment } = parsed.data

    // Fetch user profile id
    const { data: userProfile, error: profileError } = await supabase
      .from('users')
      .select('id')
      .eq('auth_id', user.id)
      .single()

    if (profileError || !userProfile) {
      return apiError('User profile not found', 404, profileError)
    }

    // Check unique constraint: ratings_reviews_unique_user_tenant (upsert)
    const { data: review, error: upsertError } = await supabase
      .from('ratings_reviews')
      .upsert({
        user_id: userProfile.id,
        tenant_id,
        rating,
        comment,
        updated_at: new Date().toISOString()
      }, { onConflict: 'user_id, tenant_id' })
      .select('id, rating, comment, owner_reply, created_at')
      .single()

    if (upsertError) return apiError(upsertError.message, 500, upsertError)

    return withCors(NextResponse.json({ success: true, review }, { status: 200 }))
  } catch (error: any) {
    return apiError(error.message, 500)
  }
}