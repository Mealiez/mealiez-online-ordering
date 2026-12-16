import { NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { apiError, withCors } from '@/lib/api/middleware'
import { extractBearerToken, getDeferredFeatureGate } from '@/lib/commerce/deferred-features'

function createCallerSupabaseClient(token: string) {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  const supabaseAnonKey =
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY

  if (!supabaseUrl || !supabaseAnonKey) {
    throw new Error('Missing Supabase configuration')
  }

  return createClient(supabaseUrl, supabaseAnonKey, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: { headers: { Authorization: `Bearer ${token}` } },
  })
}

/**
 * Preserves read-only access to historical wallet records via caller-scoped RLS.
 * Never auto-creates wallets or mutates balances while wallets are deferred (01.08 / ADR-008).
 */
export async function GET(request: Request) {
  try {
    const token = extractBearerToken(request)
    if (!token) return apiError('UNAUTHENTICATED', 'Unauthorized', 401)

    const supabase = createCallerSupabaseClient(token)
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser(token)

    if (authError || !user) {
      return apiError('UNAUTHENTICATED', 'Unauthorized', 401)
    }

    const { data: userProfile, error: profileError } = await supabase
      .from('users')
      .select('id')
      .eq('auth_id', user.id)
      .maybeSingle()

    if (profileError) {
      return apiError('INTERNAL_ERROR', 'Failed to fetch user profile', 500)
    }

    if (!userProfile) {
      return withCors(
        NextResponse.json(
          { balance: 0, transactions: [], deferred: true },
          { status: 200 }
        )
      )
    }

    const { data: wallet, error: walletError } = await supabase
      .from('wallets')
      .select('id, balance')
      .eq('user_id', userProfile.id)
      .maybeSingle()

    if (walletError) {
      return apiError('INTERNAL_ERROR', 'Failed to fetch wallet', 500)
    }

    if (!wallet) {
      return withCors(
        NextResponse.json(
          { balance: 0, transactions: [], deferred: true },
          { status: 200 }
        )
      )
    }

    const { data: transactions, error: txError } = await supabase
      .from('wallet_transactions')
      .select('id, amount, type, ref, created_at')
      .eq('wallet_id', wallet.id)
      .order('created_at', { ascending: false })

    if (txError) {
      return apiError('INTERNAL_ERROR', 'Failed to fetch wallet transactions', 500)
    }

    return withCors(
      NextResponse.json(
        {
          balance: Number(wallet.balance),
          transactions: transactions || [],
          deferred: true,
        },
        { status: 200 }
      )
    )
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Internal Server Error'
    return apiError('INTERNAL_ERROR', message, 500)
  }
}

export async function POST(request: Request) {
  const token = extractBearerToken(request)
  if (!token) return apiError('UNAUTHENTICATED', 'Unauthorized', 401)

  const gate = getDeferredFeatureGate('wallet')
  return apiError(gate.code, gate.message, gate.status)
}
