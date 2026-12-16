/*
 * SERVER-ONLY: Do not import this in client components
 * or any file inside app/(mobile)/
 * Use lib/auth/client-session.ts for client-side auth.
 */

// import 'server-only'
import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { cache } from 'react'
import { resolveSuperAdminUser, resolveTenantSessionUser } from './platform-admin'
import { AuthUser, SuperAdminUser } from './roles'

/**
 * getSession()
 * Wrapped in React cache() for deduplication across the same request.
 */
export const getSession = cache(async () => {
  const supabase = await createClient()
  const { data: { user }, error: userError } = await supabase.auth.getUser()
  
  if (userError || !user) return null

  // Although getUser is the source of truth, we retrieve the session
  // object to fulfill the requirement of returning both.
  const { data: { session } } = await supabase.auth.getSession()
  
  return { user, session }
})

/**
 * getCurrentUser()
 * Assembles the full user profile including tenant and role context.
 * NOTE: Returns null for platform Super Admins. Use getSuperAdminUser() instead.
 */
export async function getCurrentUser(): Promise<AuthUser | null> {
  const sessionData = await getSession()
  if (!sessionData) return null

  const supabase = await createClient()
  return resolveTenantSessionUser(supabase, sessionData.user)
}

/**
 * getSuperAdminUser()
 * Returns platform admin context. No tenant_id.
 */
export async function getSuperAdminUser(): Promise<SuperAdminUser | null> {
  const supabase = await createClient()
  const { data: { user }, error } = await supabase.auth.getUser()

  if (error || !user) return null

  return resolveSuperAdminUser(supabase, user)
}

/**
 * requireAuth()
 * Used in server components to enforce authentication and redirect if missing.
 */
export async function requireAuth(): Promise<AuthUser> {
  const user = await getCurrentUser()
  
  if (!user) {
    redirect('/login')
  }

  return user
}
