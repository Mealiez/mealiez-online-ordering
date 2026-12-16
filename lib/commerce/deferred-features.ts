export type DeferredFeature = 'wallet' | 'coupons' | 'reviews'

export const FEATURE_DISABLED_CODE = 'FEATURE_DISABLED' as const

export interface DeferredFeatureGate {
  enabled: false
  feature: DeferredFeature
  status: 403
  code: typeof FEATURE_DISABLED_CODE
  message: string
}

const DEFERRED_MESSAGES: Record<DeferredFeature, string> = {
  wallet: 'Digital wallet mutations are disabled because wallets are deferred in Phase 1 (ADR-008).',
  coupons: 'Coupons and promotional discounts are deferred in Phase 1 (ADR-008).',
  reviews: 'Ratings and review submissions are deferred in Phase 1 (ADR-008).',
}

/**
 * Returns a fail-closed gate descriptor for deferred Phase 1 features
 * (ADR-008: wallets, coupons, reviews).
 */
export function getDeferredFeatureGate(feature: DeferredFeature): DeferredFeatureGate {
  return {
    enabled: false,
    feature,
    status: 403,
    code: FEATURE_DISABLED_CODE,
    message: DEFERRED_MESSAGES[feature],
  }
}

export function isDeferredFeatureEnabled(_feature: DeferredFeature): false {
  return false
}

/**
 * Extracts a Bearer token from an Authorization header if present and non-empty.
 */
export function extractBearerToken(request: Request): string | null {
  const authHeader = request.headers.get('Authorization') || request.headers.get('authorization')
  if (!authHeader) return null
  const match = authHeader.match(/^Bearer\s+(.+)$/i)
  const token = match?.[1]?.trim()
  return token ? token : null
}
