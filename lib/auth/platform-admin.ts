import type { AuthUser, SuperAdminUser, TenantRole } from './roles'

export interface PlatformAdminQueryResult {
  data: { user_id: string } | null
  error: { message: string; code?: string } | null
}

export interface PlatformAdminLookupClient {
  from: (table: string) => {
    select: (columns: string) => {
      eq: (column: string, value: string) => {
        maybeSingle: () => Promise<PlatformAdminQueryResult>
      }
    }
  }
}

export interface TenantUserProfileRow {
  id: string
  full_name: string
  is_active: boolean
  role: string
  branch_id?: string | null
  avatar_url?: string | null
  tenants?: { logo_url?: string | null } | Array<{ logo_url?: string | null }> | null
}

export interface SessionLookupClient extends PlatformAdminLookupClient {
  from: ((table: string) => any)
}

export interface MinimalAuthUser {
  id: string
  email?: string | null
  app_metadata?: Record<string, unknown>
  user_metadata?: Record<string, unknown>
}

/**
 * Checks whether a user belongs to the database-backed `public.platform_admins` registry.
 * Rejects mutable `user_metadata` and never trusts `app_metadata` claims alone.
 * Fails closed (`false`) if the registry table does not exist yet or any error occurs.
 */
export async function isVerifiedPlatformAdmin(
  client: unknown,
  userId: string | null | undefined
): Promise<boolean> {
  if (!userId || !client || typeof (client as PlatformAdminLookupClient).from !== 'function') {
    return false
  }

  try {
    const typedClient = client as PlatformAdminLookupClient
    const { data, error } = await typedClient
      .from('platform_admins')
      .select('user_id')
      .eq('user_id', userId)
      .maybeSingle()

    if (error || !data) {
      return false
    }

    return data.user_id === userId
  } catch {
    return false
  }
}

/**
 * Resolves a verified platform Super Admin solely from an authenticated user and
 * the database `platform_admins` registry. Ignores `user_metadata` and `app_metadata`.
 */
export async function resolveSuperAdminUser(
  client: unknown,
  user: MinimalAuthUser | null | undefined
): Promise<SuperAdminUser | null> {
  if (!user || !user.id) {
    return null
  }

  const verified = await isVerifiedPlatformAdmin(client, user.id)
  if (!verified) {
    return null
  }

  return {
    id: user.id,
    email: user.email ?? '',
    is_super_admin: true,
  }
}

/**
 * Resolves an ordinary tenant-scoped user profile for `getCurrentUser()`.
 * Forged `user_metadata.is_super_admin` is ignored so ordinary login is unaffected;
 * only DB-verified `platform_admins` return null here.
 */
export async function resolveTenantSessionUser(
  client: SessionLookupClient,
  user: MinimalAuthUser | null | undefined
): Promise<AuthUser | null> {
  if (!user || !user.id) {
    return null
  }

  if (await isVerifiedPlatformAdmin(client, user.id)) {
    return null
  }

  const tenant_id = user.app_metadata?.tenant_id as string | undefined
  if (!tenant_id) {
    console.error('[AUTH] tenant_id missing from JWT')
    return null
  }

  const { data: profile, error } = await client
    .from('users')
    .select(`
      id, 
      full_name, 
      is_active, 
      role, 
      branch_id, 
      avatar_url,
      tenants (
        logo_url
      )
    `)
    .eq('auth_id', user.id)
    .single()

  if (error || !profile || profile.is_active === false) {
    return null
  }

  const typedProfile = profile as TenantUserProfileRow
  const finalRole = typedProfile.role === 'owner' ? 'admin' : typedProfile.role
  const tenantRel = Array.isArray(typedProfile.tenants)
    ? typedProfile.tenants[0]
    : typedProfile.tenants

  return {
    id: typedProfile.id,
    auth_id: user.id,
    tenant_id,
    role: finalRole as TenantRole,
    full_name: typedProfile.full_name,
    is_active: typedProfile.is_active,
    branch_id: typedProfile.branch_id ?? undefined,
    avatar_url: typedProfile.avatar_url,
    tenant_logo: tenantRel?.logo_url ?? null,
  }
}
