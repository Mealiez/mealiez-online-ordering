import { NextResponse } from 'next/server'
import { z } from 'zod'
import { createClient } from '@supabase/supabase-js'
import { withCors } from '@/lib/api/middleware'

const ConsumerRegisterSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
  full_name: z.string().min(1),
  phone: z.string().optional()
})

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const parsed = ConsumerRegisterSchema.safeParse(body)
    
    if (!parsed.success) {
      return withCors(NextResponse.json({ error: 'Validation failed', details: parsed.error.format() }, { status: 400 }))
    }
    
    const { email, password, full_name, phone } = parsed.data

    const supabaseAdmin = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!,
      { auth: { persistSession: false, autoRefreshToken: false } }
    )

    const { data: authData, error: authError } = await supabaseAdmin.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: { full_name }
    })

    if (authError) {
      if (authError.message.toLowerCase().includes('already registered') || authError.status === 422 || authError.code === 'user_already_exists') {
        return withCors(NextResponse.json({ error: 'EMAIL_IN_USE', message: 'Email already in use' }, { status: 409 }))
      }
      return withCors(NextResponse.json({ error: 'Auth failed', message: authError.message }, { status: 500 }))
    }

    if (!authData.user) {
      return withCors(NextResponse.json({ error: 'Failed to create user' }, { status: 500 }))
    }

    const { error: rpcError } = await supabaseAdmin.rpc('register_consumer', {
      p_auth_id: authData.user.id,
      p_full_name: full_name,
      p_phone: phone ?? null
    })

    if (rpcError) {
      return withCors(NextResponse.json({ error: 'Database error', message: rpcError.message }, { status: 500 }))
    }

    const appMetadata = {
      user_type: 'consumer',
      role: 'member',
      tenant_id: null
    }

    const { data: updatedUser, error: updateError } = await supabaseAdmin.auth.admin.updateUserById(authData.user.id, {
      app_metadata: appMetadata
    })

    if (updateError || !updatedUser.user?.app_metadata || updatedUser.user.app_metadata.user_type !== 'consumer') {
      return withCors(NextResponse.json({ error: 'Failed to write metadata' }, { status: 500 }))
    }

    return withCors(NextResponse.json({
      success: true,
      redirect_to: '/marketplace'
    }, { status: 201 }))

  } catch (error: any) {
    return withCors(NextResponse.json({ error: 'Internal Server Error', message: error.message }, { status: 500 }))
  }
}
