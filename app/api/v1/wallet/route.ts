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

    // Get user profile id
    const { data: userProfile, error: profileError } = await supabase
      .from('users')
      .select('id')
      .eq('auth_id', user.id)
      .single()

    if (profileError || !userProfile) {
      return apiError('User profile not found', 404, profileError)
    }

    // Get wallet
    let { data: wallet, error: walletError } = await supabase
      .from('wallets')
      .select('id, balance')
      .eq('user_id', userProfile.id)
      .maybeSingle()

    if (walletError) return apiError('Failed to fetch wallet', 500, walletError)

    // Create wallet if it doesn't exist yet
    if (!wallet) {
      const { data: newWallet, error: createError } = await supabase
        .from('wallets')
        .insert({ user_id: userProfile.id, balance: 0.00 })
        .select('id, balance')
        .single()
      
      if (createError) return apiError('Failed to create wallet', 500, createError)
      wallet = newWallet
    }

    // Get transactions
    const { data: transactions, error: txError } = await supabase
      .from('wallet_transactions')
      .select('id, amount, type, ref, created_at')
      .eq('wallet_id', wallet.id)
      .order('created_at', { ascending: false })

    if (txError) return apiError('Failed to fetch wallet transactions', 500, txError)

    return withCors(NextResponse.json({
      balance: Number(wallet.balance),
      transactions: transactions || []
    }, { status: 200 }))

  } catch (error: any) {
    return apiError(error.message, 500)
  }
}

const TopUpSchema = z.object({
  amount: z.number().positive()
})

export async function POST(request: Request) {
  try {
    const auth = await getAuthUser(request)
    if (!auth) return apiError('Unauthorized', 401)
    const { user, supabase } = auth

    const body = await request.json()
    const parsed = TopUpSchema.safeParse(body)
    if (!parsed.success) return apiError('Validation failed', 400, parsed.error.format())
    const { amount } = parsed.data

    // Get user profile id
    const { data: userProfile, error: profileError } = await supabase
      .from('users')
      .select('id')
      .eq('auth_id', user.id)
      .single()

    if (profileError || !userProfile) {
      return apiError('User profile not found', 404, profileError)
    }

    // Select wallet or create if not exists
    let { data: wallet, error: walletError } = await supabase
      .from('wallets')
      .select('id, balance')
      .eq('user_id', userProfile.id)
      .maybeSingle()

    if (walletError) return apiError('Failed to fetch wallet', 500, walletError)

    let newBalance = amount
    if (!wallet) {
      const { data: newWallet, error: createError } = await supabase
        .from('wallets')
        .insert({ user_id: userProfile.id, balance: amount })
        .select('id, balance')
        .single()
      
      if (createError) return apiError('Failed to create wallet', 500, createError)
      wallet = newWallet
    } else {
      newBalance = Number(wallet.balance) + amount
      const { error: updateError } = await supabase
        .from('wallets')
        .update({ balance: newBalance })
        .eq('id', wallet.id)

      if (updateError) return apiError('Failed to update balance', 500, updateError)
    }

    // Insert wallet transaction
    const { error: txError } = await supabase
      .from('wallet_transactions')
      .insert({
        wallet_id: wallet.id,
        amount: amount,
        type: 'credit',
        ref: 'UPI Top-up'
      })

    if (txError) return apiError('Failed to record transaction', 500, txError)

    // Fetch updated transactions list
    const { data: transactions } = await supabase
      .from('wallet_transactions')
      .select('id, amount, type, ref, created_at')
      .eq('wallet_id', wallet.id)
      .order('created_at', { ascending: false })

    return withCors(NextResponse.json({
      success: true,
      balance: newBalance,
      transactions: transactions || []
    }, { status: 200 }))

  } catch (error: any) {
    return apiError(error.message, 500)
  }
}