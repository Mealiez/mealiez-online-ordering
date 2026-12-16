import {
  auditEnvironmentReferences,
  extractSupabaseRef,
  type EnvAuditFinding,
  type TargetEnvironment,
} from './env-audit'
import { evaluateOutboundEndpoint, KNOWN_PROD_SUPABASE_REFS } from './side-effect-guard'

export type DevIsolationViolationCode =
  | 'MISSING_DEV_OR_PROD_REF'
  | 'SHARED_DEV_PROD_REF'
  | 'UNAPPROVED_PROD_RESTORE'
  | 'ACTIVE_CRON_OR_QUEUE_AFTER_PROVISION'
  | 'UNROTATED_VAULT_SECRETS'
  | 'UNCONTAINED_EDGE_FUNCTIONS'
  | 'ENV_SPLIT_OR_MISMATCHED_SUPABASE_REF'
  | 'APP_CONFIG_PROD_CONTAMINATION'
  | 'OUTBOUND_SIDE_EFFECT_UNCONTAINED'
  | 'EXTERNAL_ERP_CONFIG_UNVERIFIED'

export interface DevQuarantineSnapshot {
  cronJobsActive: number
  netHttpQueueCount: number
  vaultSecretsCount: number
  edgeFunctionsCount: number
  cronKillSwitchEnabled: boolean
}

export interface DevIsolationEvaluationInput {
  devSupabaseRef: string
  prodSupabaseRef: string
  requiresProdRestore: boolean
  privacyApproved: boolean
  sideEffectReviewComplete: boolean
  quarantine: DevQuarantineSnapshot
  orderingEnv: Record<string, string | undefined>
  erpEnv?: Record<string, string | undefined>
  targetEnv?: Exclude<TargetEnvironment, 'production'>
}

export interface DevIsolationViolation {
  code: DevIsolationViolationCode
  message: string
}

export interface DevIsolationEvaluationResult {
  isolated: boolean
  devSupabaseRef: string
  orderingSupabaseRef: string | null
  erpSupabaseRef: string | null
  violations: DevIsolationViolation[]
  envFindings: {
    ordering: EnvAuditFinding[]
    erp: EnvAuditFinding[]
  }
}

/**
 * Evaluates whether a provisioned or restored DEV Supabase project satisfies distinct-ref isolation,
 * post-provision 02.06 quarantine invariants, restore approval gates, and dual-app DEV parity.
 */
export function verifyIsolatedDevProvisioning(
  input: DevIsolationEvaluationInput
): DevIsolationEvaluationResult {
  const targetEnv = input.targetEnv ?? 'development'
  const devRef = input.devSupabaseRef.trim().toLowerCase()
  const prodRef = input.prodSupabaseRef.trim().toLowerCase()
  const violations: DevIsolationViolation[] = []

  if (!devRef || !prodRef) {
    violations.push({
      code: 'MISSING_DEV_OR_PROD_REF',
      message: 'Both DEV and PROD Supabase project refs must be explicitly identified.',
    })
  } else if (devRef === prodRef || KNOWN_PROD_SUPABASE_REFS.includes(devRef as typeof KNOWN_PROD_SUPABASE_REFS[number])) {
    violations.push({
      code: 'SHARED_DEV_PROD_REF',
      message: `DEV Supabase ref "${devRef}" must be strictly distinct from PROD ref "${prodRef}".`,
    })
  }

  if (input.requiresProdRestore && (!input.privacyApproved || !input.sideEffectReviewComplete)) {
    violations.push({
      code: 'UNAPPROVED_PROD_RESTORE',
      message: 'Physical PROD data restore is forbidden until both privacy approval and 02.06 side-effect review pass.',
    })
  }

  if (input.quarantine.cronJobsActive > 0 || input.quarantine.netHttpQueueCount > 0) {
    violations.push({
      code: 'ACTIVE_CRON_OR_QUEUE_AFTER_PROVISION',
      message: `Quarantine failed: cronJobsActive=${input.quarantine.cronJobsActive}, netHttpQueueCount=${input.quarantine.netHttpQueueCount}.`,
    })
  }

  if (input.quarantine.vaultSecretsCount > 0) {
    violations.push({
      code: 'UNROTATED_VAULT_SECRETS',
      message: `Restored/DEV Vault still holds ${input.quarantine.vaultSecretsCount} secret(s) pending purge or DEV rotation.`,
    })
  }

  if (input.quarantine.edgeFunctionsCount > 0 && !input.quarantine.cronKillSwitchEnabled) {
    violations.push({
      code: 'UNCONTAINED_EDGE_FUNCTIONS',
      message: 'Deployed DEV Edge Functions lack MEALIEZ_DISABLE_CRON_FUNCTIONS containment.',
    })
  }

  const orderingReport = auditEnvironmentReferences({
    targetEnv,
    env: input.orderingEnv,
    knownProdSupabaseRefs: [prodRef],
    knownDevSupabaseRefs: [devRef],
  })

  if (orderingReport.findings.some((f) => f.severity === 'critical')) {
    violations.push({
      code: 'APP_CONFIG_PROD_CONTAMINATION',
      message: `Ordering app DEV config has critical findings: ${orderingReport.findings
        .filter((f) => f.severity === 'critical')
        .map((f) => f.code)
        .join(', ')}.`,
    })
  }

  if (orderingReport.supabaseRef !== devRef) {
    violations.push({
      code: 'ENV_SPLIT_OR_MISMATCHED_SUPABASE_REF',
      message: `Ordering app points to "${orderingReport.supabaseRef}" instead of verified DEV ref "${devRef}".`,
    })
  }

  if (input.orderingEnv.MEALIEZ_DISABLE_CRON_FUNCTIONS?.trim() !== 'true') {
    violations.push({
      code: 'OUTBOUND_SIDE_EFFECT_UNCONTAINED',
      message: 'Ordering DEV config must explicitly set MEALIEZ_DISABLE_CRON_FUNCTIONS=true.',
    })
  }

  const orderingAppEndpoint = input.orderingEnv.NEXT_PUBLIC_APP_URL
  if (orderingAppEndpoint && !evaluateOutboundEndpoint(orderingAppEndpoint, targetEnv, [prodRef]).allowed) {
    violations.push({
      code: 'APP_CONFIG_PROD_CONTAMINATION',
      message: `Ordering NEXT_PUBLIC_APP_URL "${orderingAppEndpoint}" targets a non-DEV hostname.`,
    })
  }

  let erpFindings: EnvAuditFinding[] = []
  let erpRef: string | null = null

  if (!input.erpEnv) {
    violations.push({
      code: 'EXTERNAL_ERP_CONFIG_UNVERIFIED',
      message: 'mealiez-saas ERP environment configuration is external/inaccessible and unverified for DEV parity.',
    })
  } else {
    const erpUrl = input.erpEnv.NEXT_PUBLIC_SUPABASE_URL
    erpRef = extractSupabaseRef(erpUrl)
    const erpAppHost = input.erpEnv.NEXT_PUBLIC_APP_URL || ''
    const erpAudit = auditEnvironmentReferences({
      targetEnv,
      env: {
        ...input.erpEnv,
        NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY:
          input.erpEnv.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? input.erpEnv.NEXT_PUBLIC_SUPABASE_ANON_KEY,
      },
      knownProdSupabaseRefs: [prodRef],
      knownDevSupabaseRefs: [devRef],
    })
    erpFindings = erpAudit.findings

    if (erpAudit.findings.some((f) => f.severity === 'critical') || (erpAppHost && !evaluateOutboundEndpoint(erpAppHost, targetEnv, [prodRef]).allowed)) {
      violations.push({
        code: 'APP_CONFIG_PROD_CONTAMINATION',
        message: 'mealiez-saas DEV config targets PROD hostnames, keys, or Supabase project.',
      })
    }

    if (erpRef !== devRef) {
      violations.push({
        code: 'ENV_SPLIT_OR_MISMATCHED_SUPABASE_REF',
        message: `mealiez-saas points to "${erpRef}" instead of shared DEV ref "${devRef}" (ADR-002 violation).`,
      })
    }
  }

  return {
    isolated: violations.length === 0,
    devSupabaseRef: devRef,
    orderingSupabaseRef: orderingReport.supabaseRef,
    erpSupabaseRef: erpRef,
    violations,
    envFindings: {
      ordering: orderingReport.findings,
      erp: erpFindings,
    },
  }
}
