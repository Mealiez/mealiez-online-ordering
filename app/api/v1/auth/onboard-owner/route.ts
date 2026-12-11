import { NextResponse } from 'next/server'
import { z } from 'zod'
import { createClient } from '@supabase/supabase-js'
import { withCors } from '@/lib/api/middleware'

const OnboardOwnerSchema = z.object({
  org_name: z.string().min(1),
  plan: z.string().min(1)
})

export async function POST(request: Request) {
  try {
    const authHeader = request.headers.get('Authorization')
    if (!authHeader) {
      return withCors(NextResponse.json({ error: 'Unauthorized' }, { status: 401 }))
    }
    const token = authHeader.replace('Bearer ', '')

    const supabaseAdmin = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!,
      { auth: { persistSession: false, autoRefreshToken: false } }
    )
    
    const { data: { user }, error: userError } = await supabaseAdmin.auth.getUser(token)
    
    if (userError || !user) {
      return withCors(NextResponse.json({ error: 'Unauthorized', message: userError?.message }, { status: 401 }))
    }

    const body = await request.json()
    const parsed = OnboardOwnerSchema.safeParse(body)
    
    if (!parsed.success) {
      return withCors(NextResponse.json({ error: 'Validation failed', details: parsed.error.format() }, { status: 400 }))
    }
    
    const { org_name, plan } = parsed.data

    const { data: rpcData, error: rpcError } = await supabaseAdmin.rpc('onboard_new_tenant', {
      p_auth_id: user.id,
      p_full_name: user.user_metadata?.full_name || '',
      p_org_name: org_name,
      p_plan: plan
    })

    if (rpcError) {
      return withCors(NextResponse.json({ error: 'Database error', message: rpcError.message }, { status: 500 }))
    }

    const new_tenant_id = rpcData.tenant_id

    const appMetadata = {
      ...user.app_metadata,
      user_type: 'owner',
      role: 'owner',
      tenant_id: new_tenant_id
    }

    const { error: updateError } = await supabaseAdmin.auth.admin.updateUserById(user.id, {
      app_metadata: appMetadata
    })

    if (updateError) {
      return withCors(NextResponse.json({ error: 'Failed to write metadata' }, { status: 500 }))
    }

    return withCors(NextResponse.json({
      success: true,
      tenant_id: new_tenant_id,
      redirect_to: `${process.env.APP_MEALIEZ_URL || ''}/dashboard`,
      force_session_refresh: true
    }, { status: 201 }))

  } catch (error: any) {
    return withCors(NextResponse.json({ error: 'Internal Server Error', message: error.message }, { status: 500 }))
  }
}
