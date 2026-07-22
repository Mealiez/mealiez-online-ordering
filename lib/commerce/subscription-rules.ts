import 'server-only'

export function canSubscribeToMess(
  userTenantId: string | null,
  hasActiveSubscription: boolean
): { allowed: boolean; reason?: string } {
  if (hasActiveSubscription) {
    return { allowed: false, reason: 'ALREADY_SUBSCRIBED' }
  }
  return { allowed: true }
}

export const SUBSCRIPTION_STATUS = {
  PENDING:   'pending_confirmation',
  ACTIVE:    'active',
  CANCELLED: 'cancelled',
  EXPIRED:   'expired',
} as const