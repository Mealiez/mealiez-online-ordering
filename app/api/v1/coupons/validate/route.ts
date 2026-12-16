import { apiError } from '@/lib/api/middleware'
import { extractBearerToken, getDeferredFeatureGate } from '@/lib/commerce/deferred-features'

/**
 * Coupons are deferred in Phase 1 (ADR-008 / 01.08).
 * Direct validation calls fail closed and never apply or expose discounts.
 */
export async function POST(request: Request) {
  const token = extractBearerToken(request)
  if (!token) return apiError('UNAUTHENTICATED', 'Unauthorized', 401)

  const gate = getDeferredFeatureGate('coupons')
  return apiError(gate.code, gate.message, gate.status)
}
