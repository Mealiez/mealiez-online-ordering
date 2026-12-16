import { extractSupabaseRef, type TargetEnvironment } from './env-audit'

export const KNOWN_PROD_SUPABASE_REFS = ['jplvixcpovpsjgsjgpks'] as const

const PROD_HOSTNAMES = new Set([
  'mealiez.in',
  'www.mealiez.in',
  'order.mealiez.in',
  'app.mealiez.in',
  'portal.mealiez.in',
  'api.razorpay.com',
])

const SAFE_SYNTHETIC_EMAIL_DOMAINS = new Set([
  'example.com',
  'example.org',
  'example.net',
  'mealiez.test',
  'local.test',
  'resend.dev',
])

export type SideEffectBlockCode =
  | 'INVALID_OUTBOUND_URL'
  | 'BLOCKED_PROD_SUPABASE_ENDPOINT'
  | 'BLOCKED_PROD_HOSTNAME'
  | 'CRON_DISABLED_IN_NON_PROD'
  | 'MISSING_RESEND_API_KEY'
  | 'INVALID_EMAIL_ADDRESS'
  | 'LIVE_RECIPIENT_BLOCKED_IN_NON_PROD'
  | 'PROD_EMAIL_SENDER_IN_NON_PROD'

export interface OutboundGuardDecision {
  allowed: boolean
  code?: SideEffectBlockCode
  reason?: string
}

export interface EmailGateInput {
  to: string
  from?: string
  env?: Record<string, string | undefined>
}

export interface CronDispatchGateInput {
  targetEnv: TargetEnvironment
  targetUrl: string
  disableCronFlag?: boolean
  knownProdSupabaseRefs?: readonly string[]
}

/**
 * Resolves whether execution is explicitly an authorized production runtime.
 * Never treats ambiguous NODE_ENV=production builds without production app URL / MEALIEZ_ENV as production.
 */
export function resolveSideEffectEnvironment(
  env: Record<string, string | undefined> = process.env
): TargetEnvironment {
  const explicit = (env.MEALIEZ_ENV || env.APP_ENV || '').trim().toLowerCase()
  if (explicit === 'production') return 'production'
  if (explicit === 'development' || explicit === 'staging' || explicit === 'preview') {
    return 'development'
  }
  if (explicit === 'local' || explicit === 'test') return 'local'

  const appUrl = (env.NEXT_PUBLIC_APP_URL || '').trim().toLowerCase()
  const supabaseRef = extractSupabaseRef(env.NEXT_PUBLIC_SUPABASE_URL)
  if (
    env.CONTEXT === 'production' &&
    (appUrl.includes('://order.mealiez.in') || appUrl.includes('://app.mealiez.in')) &&
    supabaseRef !== 'local'
  ) {
    return 'production'
  }

  return appUrl.includes('localhost') || appUrl.includes('127.0.0.1') || supabaseRef === 'local'
    ? 'local'
    : 'development'
}

/**
 * Fails closed when any non-production outbound HTTP call targets PROD Supabase Edge Functions,
 * PROD application domains, or live payment endpoints.
 */
export function evaluateOutboundEndpoint(
  targetUrl: string,
  targetEnv: TargetEnvironment,
  knownProdRefs: readonly string[] = KNOWN_PROD_SUPABASE_REFS
): OutboundGuardDecision {
  let parsed: URL
  try {
    parsed = new URL(targetUrl)
  } catch {
    return {
      allowed: false,
      code: 'INVALID_OUTBOUND_URL',
      reason: 'Outbound endpoint URL is malformed or missing.',
    }
  }

  if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
    return {
      allowed: false,
      code: 'INVALID_OUTBOUND_URL',
      reason: `Unsupported outbound protocol "${parsed.protocol}".`,
    }
  }

  if (targetEnv === 'production') {
    return { allowed: true }
  }

  const ref = extractSupabaseRef(targetUrl)
  const blockedRefs = new Set(knownProdRefs.map((r) => r.toLowerCase()))
  if (ref && blockedRefs.has(ref)) {
    return {
      allowed: false,
      code: 'BLOCKED_PROD_SUPABASE_ENDPOINT',
      reason: `Non-production environment (${targetEnv}) cannot target PROD Supabase project "${ref}".`,
    }
  }

  const hostname = parsed.hostname.toLowerCase()
  if (PROD_HOSTNAMES.has(hostname) || hostname.endsWith('.mealiez.in') && !hostname.startsWith('dev-')) {
    return {
      allowed: false,
      code: 'BLOCKED_PROD_HOSTNAME',
      reason: `Non-production environment (${targetEnv}) cannot call production hostname "${hostname}".`,
    }
  }

  return { allowed: true }
}

/**
 * Fails closed on non-production cron/scheduled job dispatches and hardcoded PROD Edge Function targets.
 */
export function evaluateCronDispatchGate(input: CronDispatchGateInput): OutboundGuardDecision {
  if (input.disableCronFlag && input.targetEnv !== 'production') {
    return {
      allowed: false,
      code: 'CRON_DISABLED_IN_NON_PROD',
      reason: `Scheduled jobs are disabled in ${input.targetEnv} by MEALIEZ_DISABLE_CRON_FUNCTIONS.`,
    }
  }

  return evaluateOutboundEndpoint(
    input.targetUrl,
    input.targetEnv,
    input.knownProdSupabaseRefs ?? KNOWN_PROD_SUPABASE_REFS
  )
}

/**
 * Enforces recipient and sender allowlisting for Resend emails outside production so DEV/synthetic
 * jobs cannot contact live production customers.
 */
export function evaluateEmailDeliveryGate(input: EmailGateInput): OutboundGuardDecision {
  const env = input.env ?? process.env
  const targetEnv = resolveSideEffectEnvironment(env)

  if (!env.RESEND_API_KEY?.trim()) {
    return {
      allowed: false,
      code: 'MISSING_RESEND_API_KEY',
      reason: 'RESEND_API_KEY is not configured; outbound email blocked.',
    }
  }

  const recipient = input.to.trim().toLowerCase()
  const atIndex = recipient.lastIndexOf('@')
  if (!recipient || atIndex <= 0 || atIndex === recipient.length - 1) {
    return {
      allowed: false,
      code: 'INVALID_EMAIL_ADDRESS',
      reason: 'Recipient email address is invalid.',
    }
  }

  if (targetEnv === 'production') {
    return { allowed: true }
  }

  const sender = (input.from || env.EMAIL_FROM || '').trim().toLowerCase()
  if (sender.includes('@notify.mealiez.in') || sender.includes('@mealiez.in')) {
    return {
      allowed: false,
      code: 'PROD_EMAIL_SENDER_IN_NON_PROD',
      reason: `Non-production environment (${targetEnv}) must use a dev/sandbox sender address instead of "${sender}".`,
    }
  }

  const domain = recipient.slice(atIndex + 1)
  const allowlist = new Set(
    (env.DEV_EMAIL_ALLOWLIST || '')
      .split(',')
      .map((entry) => entry.trim().toLowerCase())
      .filter(Boolean)
  )

  const isSyntheticDomain =
    SAFE_SYNTHETIC_EMAIL_DOMAINS.has(domain) || domain.endsWith('.resend.dev')
  if (!isSyntheticDomain && !allowlist.has(recipient)) {
    return {
      allowed: false,
      code: 'LIVE_RECIPIENT_BLOCKED_IN_NON_PROD',
      reason: `Blocked outbound email to "${domain}" in ${targetEnv}; only synthetic domains or DEV_EMAIL_ALLOWLIST entries are permitted.`,
    }
  }

  return { allowed: true }
}
