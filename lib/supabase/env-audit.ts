export type TargetEnvironment = 'local' | 'development' | 'production'

export interface EnvAuditInput {
  targetEnv: TargetEnvironment
  env: Record<string, string | undefined>
  knownProdSupabaseRefs?: string[]
  knownDevSupabaseRefs?: string[]
}

export interface EnvAuditFinding {
  severity: 'critical' | 'warning'
  code:
    | 'MISSING_REQUIRED_VAR'
    | 'INVALID_SUPABASE_URL'
    | 'SWAPPED_PROD_SUPABASE_REF'
    | 'SWAPPED_DEV_SUPABASE_REF'
    | 'PROD_HOSTNAME_IN_NON_PROD'
    | 'PROD_COOKIE_DOMAIN_IN_LOCAL'
    | 'MIXED_TEST_GATEWAY_WITH_PROD_HOST'
    | 'LIVE_GATEWAY_KEY_IN_NON_PROD'
    | 'KEY_ALIAS_MISMATCH'
  message: string
}

export interface EnvAuditReport {
  targetEnv: TargetEnvironment
  supabaseRef: string | null
  hasAllRequiredVars: boolean
  findings: EnvAuditFinding[]
}

const PROD_HOSTNAMES = new Set(['order.mealiez.in', 'app.mealiez.in', 'portal.mealiez.in', 'mealiez.in'])

/**
 * Extracts a Supabase project ref from a remote `https://<ref>.supabase.co` URL,
 * or returns `'local'` for loopback Supabase CLI URLs.
 */
export function extractSupabaseRef(url: string | undefined): string | null {
  if (!url) return null
  try {
    const parsed = new URL(url)
    if (parsed.hostname === '127.0.0.1' || parsed.hostname === 'localhost') {
      return 'local'
    }
    const match = parsed.hostname.match(/^([a-z0-9]{15,30})\.supabase\.co$/i)
    return match ? match[1].toLowerCase() : null
  } catch {
    return null
  }
}

function extractHostname(url: string | undefined): string | null {
  if (!url) return null
  try {
    return new URL(url).hostname.toLowerCase()
  } catch {
    return null
  }
}

/**
 * Evaluates environment configuration for DEV/PROD mismatches, swapped refs,
 * and missing paired Supabase variables without ever returning secret values.
 */
export function auditEnvironmentReferences(input: EnvAuditInput): EnvAuditReport {
  const { targetEnv, env, knownProdSupabaseRefs = [], knownDevSupabaseRefs = [] } = input
  const findings: EnvAuditFinding[] = []

  const requiredNames = [
    'NEXT_PUBLIC_SUPABASE_URL',
    'NEXT_PUBLIC_SUPABASE_ANON_KEY',
    'NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY',
    'NEXT_PUBLIC_APP_URL',
  ]

  for (const name of requiredNames) {
    if (!env[name]?.trim()) {
      findings.push({
        severity: 'critical',
        code: 'MISSING_REQUIRED_VAR',
        message: `Missing required environment variable: ${name}`,
      })
    }
  }

  // Detect split key-naming mismatches observed in 02.01
  if (Boolean(env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim()) !== Boolean(env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim())) {
    findings.push({
      severity: 'warning',
      code: 'KEY_ALIAS_MISMATCH',
      message: 'NEXT_PUBLIC_SUPABASE_ANON_KEY and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY are not both set.',
    })
  }
  if (Boolean(env.SUPABASE_SERVICE_ROLE_KEY?.trim()) !== Boolean(env.SUPABASE_SECRET_KEY?.trim())) {
    findings.push({
      severity: 'warning',
      code: 'KEY_ALIAS_MISMATCH',
      message: 'SUPABASE_SERVICE_ROLE_KEY and SUPABASE_SECRET_KEY are not both set.',
    })
  }

  const supabaseRef = extractSupabaseRef(env.NEXT_PUBLIC_SUPABASE_URL)
  if (env.NEXT_PUBLIC_SUPABASE_URL?.trim() && !supabaseRef) {
    findings.push({
      severity: 'critical',
      code: 'INVALID_SUPABASE_URL',
      message: 'NEXT_PUBLIC_SUPABASE_URL is not a valid local or *.supabase.co URL.',
    })
  }

  const normalizedProdRefs = new Set(knownProdSupabaseRefs.map((r) => r.toLowerCase()))
  const normalizedDevRefs = new Set(knownDevSupabaseRefs.map((r) => r.toLowerCase()))

  if (targetEnv !== 'production' && supabaseRef && normalizedProdRefs.has(supabaseRef)) {
    findings.push({
      severity: 'critical',
      code: 'SWAPPED_PROD_SUPABASE_REF',
      message: `Non-production environment (${targetEnv}) targets known PROD Supabase ref "${supabaseRef}".`,
    })
  }

  if (targetEnv === 'production' && supabaseRef && (supabaseRef === 'local' || normalizedDevRefs.has(supabaseRef))) {
    findings.push({
      severity: 'critical',
      code: 'SWAPPED_DEV_SUPABASE_REF',
      message: `Production environment targets non-production Supabase ref "${supabaseRef}".`,
    })
  }

  const appHost = extractHostname(env.NEXT_PUBLIC_APP_URL)
  const erpHost = extractHostname(env.APP_MEALIEZ_URL)
  const hasProdHost = Boolean((appHost && PROD_HOSTNAMES.has(appHost)) || (erpHost && PROD_HOSTNAMES.has(erpHost)))

  if (targetEnv !== 'production' && hasProdHost) {
    findings.push({
      severity: 'critical',
      code: 'PROD_HOSTNAME_IN_NON_PROD',
      message: `Non-production environment (${targetEnv}) references production hostname (${appHost || erpHost}).`,
    })
  }

  if (targetEnv === 'local' && env.AUTH_COOKIE_DOMAIN?.trim() === '.mealiez.in') {
    findings.push({
      severity: 'warning',
      code: 'PROD_COOKIE_DOMAIN_IN_LOCAL',
      message: 'AUTH_COOKIE_DOMAIN=.mealiez.in is configured in a local environment.',
    })
  }

  const razorpayKey = env.NEXT_PUBLIC_RAZORPAY_KEY_ID?.trim() || ''
  if (targetEnv !== 'production' && razorpayKey.startsWith('rzp_live_')) {
    findings.push({
      severity: 'critical',
      code: 'LIVE_GATEWAY_KEY_IN_NON_PROD',
      message: 'Live Razorpay key prefix (rzp_live_) detected in non-production environment.',
    })
  }

  if (hasProdHost && razorpayKey.startsWith('rzp_test_')) {
    findings.push({
      severity: 'critical',
      code: 'MIXED_TEST_GATEWAY_WITH_PROD_HOST',
      message: 'Production hostname is paired with Razorpay test key prefix (rzp_test_).',
    })
  }

  const hasCriticalMissing = findings.some((f) => f.code === 'MISSING_REQUIRED_VAR')

  return {
    targetEnv,
    supabaseRef,
    hasAllRequiredVars: !hasCriticalMissing,
    findings,
  }
}
