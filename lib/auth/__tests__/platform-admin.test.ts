import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import {
  isVerifiedPlatformAdmin,
  resolveSuperAdminUser,
  resolveTenantSessionUser,
  type MinimalAuthUser,
  type PlatformAdminQueryResult,
} from '../platform-admin'

function createMockSupabaseClient(options: {
  platformAdminResult?: PlatformAdminQueryResult
  platformAdminThrows?: Error
  userProfileResult?: { data: any; error: any }
}) {
  return {
    from(table: string) {
      if (table === 'platform_admins') {
        return {
          select() {
            return {
              eq() {
                return {
                  async maybeSingle() {
                    if (options.platformAdminThrows) {
                      throw options.platformAdminThrows
                    }
                    return (
                      options.platformAdminResult ?? {
                        data: null,
                        error: null,
                      }
                    )
                  },
                }
              },
            }
          },
        }
      }

      if (table === 'users') {
        return {
          select() {
            return {
              eq() {
                return {
                  async single() {
                    return (
                      options.userProfileResult ?? {
                        data: null,
                        error: { message: 'Not found' },
                      }
                    )
                  },
                }
              },
            }
          },
        }
      }

      throw new Error(`Unexpected table query: ${table}`)
    },
  }
}

describe('platform-admin authorization containment (01.06)', () => {
  it('denies super admin when user_metadata.is_super_admin=true is forged', async () => {
    const forgedUser: MinimalAuthUser = {
      id: 'auth-user-1',
      email: 'attacker@example.com',
      user_metadata: { is_super_admin: true },
      app_metadata: { role: 'member', tenant_id: 'tenant-1' },
    }
    const client = createMockSupabaseClient({
      platformAdminResult: { data: null, error: null },
    })

    assert.equal(await isVerifiedPlatformAdmin(client, forgedUser.id), false)
    assert.equal(await resolveSuperAdminUser(client, forgedUser), null)
  })

  it('denies super admin when app_metadata claims admin without a DB platform_admins row', async () => {
    const appMetaClaimUser: MinimalAuthUser = {
      id: 'auth-user-2',
      email: 'claim@example.com',
      user_metadata: {},
      app_metadata: { is_super_admin: true, role: 'super_admin' },
    }
    const client = createMockSupabaseClient({
      platformAdminResult: { data: null, error: null },
    })

    assert.equal(await isVerifiedPlatformAdmin(client, appMetaClaimUser.id), false)
    assert.equal(await resolveSuperAdminUser(client, appMetaClaimUser), null)
  })

  it('fails closed when platform_admins table does not exist or query throws', async () => {
    const user: MinimalAuthUser = {
      id: 'auth-user-3',
      email: 'admin@mealiez.in',
      user_metadata: { is_super_admin: true },
      app_metadata: { is_super_admin: true, role: 'super_admin' },
    }

    const missingTableClient = createMockSupabaseClient({
      platformAdminResult: {
        data: null,
        error: { code: 'PGRST205', message: 'Could not find the table public.platform_admins' },
      },
    })
    assert.equal(await isVerifiedPlatformAdmin(missingTableClient, user.id), false)
    assert.equal(await resolveSuperAdminUser(missingTableClient, user), null)

    const throwingClient = createMockSupabaseClient({
      platformAdminThrows: new Error('DB connection error'),
    })
    assert.equal(await isVerifiedPlatformAdmin(throwingClient, user.id), false)
    assert.equal(await resolveSuperAdminUser(throwingClient, user), null)
  })

  it('grants super admin only when DB platform_admins contains matching user_id', async () => {
    const adminUser: MinimalAuthUser = {
      id: 'auth-admin-1',
      email: 'ops@mealiez.in',
      user_metadata: {},
      app_metadata: {},
    }
    const client = createMockSupabaseClient({
      platformAdminResult: { data: { user_id: 'auth-admin-1' }, error: null },
    })

    assert.equal(await isVerifiedPlatformAdmin(client, adminUser.id), true)
    assert.deepEqual(await resolveSuperAdminUser(client, adminUser), {
      id: 'auth-admin-1',
      email: 'ops@mealiez.in',
      is_super_admin: true,
    })

    const mismatchClient = createMockSupabaseClient({
      platformAdminResult: { data: { user_id: 'other-user' }, error: null },
    })
    assert.equal(await resolveSuperAdminUser(mismatchClient, adminUser), null)
  })

  it('keeps ordinary tenant user login unaffected even when user_metadata.is_super_admin=true is forged', async () => {
    const ordinaryUser: MinimalAuthUser = {
      id: 'auth-tenant-user-1',
      email: 'manager@mess.in',
      user_metadata: { is_super_admin: true },
      app_metadata: { tenant_id: 'tenant-abc', role: 'manager' },
    }
    const client = createMockSupabaseClient({
      platformAdminResult: { data: null, error: null },
      userProfileResult: {
        data: {
          id: 'public-user-1',
          full_name: 'Mess Manager',
          is_active: true,
          role: 'manager',
          branch_id: 'branch-1',
          avatar_url: null,
          tenants: { logo_url: 'https://cdn.example/logo.png' },
        },
        error: null,
      },
    })

    const sessionUser = await resolveTenantSessionUser(client, ordinaryUser)
    assert.deepEqual(sessionUser, {
      id: 'public-user-1',
      auth_id: 'auth-tenant-user-1',
      tenant_id: 'tenant-abc',
      role: 'manager',
      full_name: 'Mess Manager',
      is_active: true,
      branch_id: 'branch-1',
      avatar_url: null,
      tenant_logo: 'https://cdn.example/logo.png',
    })
  })

  it('denies unauthenticated or malformed inputs safely', async () => {
    const client = createMockSupabaseClient({})
    assert.equal(await isVerifiedPlatformAdmin(null, 'auth-1'), false)
    assert.equal(await isVerifiedPlatformAdmin(client, ''), false)
    assert.equal(await resolveSuperAdminUser(client, null), null)
    assert.equal(await resolveTenantSessionUser(client, null), null)
  })
})
