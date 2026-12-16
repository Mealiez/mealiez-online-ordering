import { NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { withCors } from '@/lib/api/middleware'
import { getCheckoutAvailability } from '@/lib/commerce/checkout-gate'

const apiError = (code: string, message: string, status: number = 500) => {
  return withCors(NextResponse.json({ error: { code, message } }, { status }))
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
  return { user }
}

export async function POST(request: Request) {
  try {
    const auth = await getAuthUser(request)
    if (!auth) return apiError('UNAUTHENTICATED', 'Unauthorized', 401)

    // 01.07 containment: disable mock payment initiation until real Razorpay Orders API (Phase 08)
    const availability = getCheckoutAvailability()
    if (!availability.available) {
      return apiError(availability.code, availability.message, availability.status)
    }

    return apiError('PAYMENT_GATEWAY_UNAVAILABLE', 'Payment initiation is unavailable.', 503)
  } catch (error: any) {
    return apiError('INTERNAL_ERROR', error?.message || 'Internal Server Error', 500)
  }
}