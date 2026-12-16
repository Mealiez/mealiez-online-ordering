/**
 * Canonical Shared Migration Governance Contract (`02.04`, `ADR-002`, `ADR-012`, `ADR-015`, `NFR-MAINT-3`).
 *
 * Enforces a single authoritative SQL migration ledger (`Mealiez/mealiez-online-ordering`,
 * `supabase/migrations/`) for shared DEV and PROD Supabase Postgres projects while treating
 * `Mealiez/mealiez-saas` as a schema/SDK consumer with zero independent DDL push authority.
 */

export type MigrationReviewerRole =
  | 'backend_dba_lead'
  | 'technical_lead'
  | 'security_engineer'
  | 'erp_integration_lead'
  | 'finance_reviewer'

export type MigrationViolationCode =
  | 'DUPLICATE_MIGRATION_AUTHORITY'
  | 'INVALID_MIGRATION_FILENAME'
  | 'DUPLICATE_MIGRATION_VERSION'
  | 'NON_MONOTONIC_VERSION'
  | 'IMMUTABLE_MIGRATION_EDIT'
  | 'DUPLICATE_FUNCTION_OVERLOAD'
  | 'FORBIDDEN_DESTRUCTIVE_SQL'
  | 'FORBIDDEN_LEDGER_MUTATION'
  | 'MISSING_REQUIRED_APPROVAL'

export interface MigrationGovernanceViolation {
  code: MigrationViolationCode
  message: string
}

export interface MigrationTreeAuditReport {
  hasSingleAuthority: boolean
  canonicalFiles: string[]
  shadowPaths: string[]
  duplicateVersions: string[]
  invalidFilenames: string[]
  violations: MigrationGovernanceViolation[]
}

export interface ExistingFunctionSignature {
  name: string
  argCount: number
  argsSignature: string
}

export interface MigrationProposalInput {
  sourceRepo: string
  targetLedgerPath: string
  filename: string
  sql: string
  approvals: MigrationReviewerRole[]
  modifiesSharedOrIdentityObjects?: boolean
  modifiesFinancialObjects?: boolean
  modifiesAppliedMigration?: boolean
  resolvesFunctionOverloadExplicitly?: boolean
}

export interface MigrationProposalValidationResult {
  accepted: boolean
  version: string | null
  requiredApprovals: MigrationReviewerRole[]
  violations: MigrationGovernanceViolation[]
}

export const CANONICAL_MIGRATION_POLICY = {
  canonicalRepo: 'Mealiez/mealiez-online-ordering',
  consumerRepo: 'Mealiez/mealiez-saas',
  canonicalLedgerPath: 'supabase/migrations',
  canonicalLedgerTable: 'supabase_migrations.schema_migrations',
  migrationOwner: 'Backend / DBA Lead (Stream A)',
  accountableOwner: 'Technical Lead',
  deploymentOrder: [
    'local_cli_ci',
    'isolated_dev_vogcvyosnlcmstvcbqyc',
    'staging_rehearsal',
    'approved_production_cutover',
  ] as const,
  immutableHistoricalVersions: [
    '20240010000000',
    '20240011000000',
    '20240012000000',
    '20240013000000',
    '20240014000000',
    '20240015000000',
  ] as readonly string[],
  prohibitedShadowDirs: [
    'database/migrations',
    'db/migrations',
    'sql/migrations',
    'migrations',
    'supabase/migrations_v2',
    'supabase/migrations_erp',
  ] as readonly string[],
} as const

const MIGRATION_FILENAME_PATTERN = /^(\d{14})_([a-z0-9_]+)\.sql$/

function normalizeRepoPath(rawPath: string): string {
  return rawPath.replace(/\\/g, '/').replace(/^\.\//, '')
}

function stripSqlComments(sql: string): string {
  return sql.replace(/--.*$/gm, '').replace(/\/\*[\s\S]*?\*\//g, '')
}

function countSqlArguments(argsList: string): number {
  const trimmed = argsList.trim()
  if (!trimmed) return 0
  return trimmed.split(',').length
}

/**
 * Extracts `CREATE [OR REPLACE] FUNCTION` declarations from migration SQL for overload collision checks.
 */
export function extractCreatedFunctions(sql: string): ExistingFunctionSignature[] {
  const cleaned = stripSqlComments(sql)
  const fnPattern =
    /\bCREATE\s+(?:OR\s+REPLACE\s+)?FUNCTION\s+(?:public\.)?([a-z_][a-z0-9_]*)\s*\(([^)]*)\)/gi
  const results: ExistingFunctionSignature[] = []
  let match: RegExpExecArray | null = fnPattern.exec(cleaned)
  while (match !== null) {
    const name = match[1].toLowerCase()
    const argsSignature = match[2].replace(/\s+/g, ' ').trim()
    results.push({
      name,
      argCount: countSqlArguments(argsSignature),
      argsSignature,
    })
    match = fnPattern.exec(cleaned)
  }
  return results
}

/**
 * Verifies a repository file inventory contains exactly one SQL migration authority
 * (`supabase/migrations/<14-digit>_<name>.sql`) with zero shadow directories or duplicate versions.
 */
export function auditMigrationTree(relativeFilePaths: string[]): MigrationTreeAuditReport {
  const normalized = relativeFilePaths.map(normalizeRepoPath)
  const shadowPaths: string[] = []
  const canonicalFiles: string[] = []
  const invalidFilenames: string[] = []
  const versionMap = new Map<string, string[]>()
  const violations: MigrationGovernanceViolation[] = []

  for (const filePath of normalized) {
    const lower = filePath.toLowerCase()
    if (!lower.endsWith('.sql')) continue

    if (lower.startsWith('supabase/migrations/')) {
      const basename = filePath.slice('supabase/migrations/'.length)
      canonicalFiles.push(filePath)
      if (basename.includes('/')) {
        invalidFilenames.push(filePath)
        violations.push({
          code: 'INVALID_MIGRATION_FILENAME',
          message: `Nested path not permitted inside canonical ledger: ${filePath}`,
        })
        continue
      }
      const match = basename.match(MIGRATION_FILENAME_PATTERN)
      if (!match) {
        invalidFilenames.push(filePath)
        violations.push({
          code: 'INVALID_MIGRATION_FILENAME',
          message: `Canonical migration must match YYYYMMDDHHMMSS_description.sql: ${filePath}`,
        })
        continue
      }
      const version = match[1]
      const list = versionMap.get(version) ?? []
      list.push(filePath)
      versionMap.set(version, list)
      continue
    }

    const isShadowDir = CANONICAL_MIGRATION_POLICY.prohibitedShadowDirs.some(
      (dir) => lower.startsWith(`${dir}/`) || lower.includes(`/${dir}/`)
    )
    if (isShadowDir || /(?:^|\/)\d{14}_[a-z0-9_]+\.sql$/.test(lower)) {
      shadowPaths.push(filePath)
      violations.push({
        code: 'DUPLICATE_MIGRATION_AUTHORITY',
        message: `Shadow or duplicate migration outside ${CANONICAL_MIGRATION_POLICY.canonicalLedgerPath}/: ${filePath}`,
      })
    }
  }

  const duplicateVersions: string[] = []
  for (const [version, files] of Array.from(versionMap.entries())) {
    if (files.length > 1) {
      duplicateVersions.push(version)
      violations.push({
        code: 'DUPLICATE_MIGRATION_VERSION',
        message: `Multiple migrations share version ${version}: ${files.join(', ')}`,
      })
    }
  }

  canonicalFiles.sort()
  shadowPaths.sort()
  duplicateVersions.sort()
  invalidFilenames.sort()

  return {
    hasSingleAuthority: violations.length === 0,
    canonicalFiles,
    shadowPaths,
    duplicateVersions,
    invalidFilenames,
    violations,
  }
}

/**
 * Validates a proposed schema migration against canonical single-ledger rules, rejecting
 * duplicate repo authorities, version collisions, edits to applied SQL, unsafe RPC overloads,
 * destructive table drops, direct ledger tampering, and unapproved PRs.
 */
export function validateMigrationProposal(
  proposal: MigrationProposalInput,
  existingFilenames: string[],
  existingFunctions: ExistingFunctionSignature[] = []
): MigrationProposalValidationResult {
  const violations: MigrationGovernanceViolation[] = []
  const normalizedTarget = normalizeRepoPath(proposal.targetLedgerPath).replace(/\/+$/, '')

  if (
    proposal.sourceRepo !== CANONICAL_MIGRATION_POLICY.canonicalRepo ||
    normalizedTarget !== CANONICAL_MIGRATION_POLICY.canonicalLedgerPath
  ) {
    violations.push({
      code: 'DUPLICATE_MIGRATION_AUTHORITY',
      message: `Migration must originate from ${CANONICAL_MIGRATION_POLICY.canonicalRepo} targeting ${CANONICAL_MIGRATION_POLICY.canonicalLedgerPath} (got repo=${proposal.sourceRepo}, path=${proposal.targetLedgerPath}).`,
    })
  }

  const match = proposal.filename.match(MIGRATION_FILENAME_PATTERN)
  const version = match ? match[1] : null
  if (!match || !version) {
    violations.push({
      code: 'INVALID_MIGRATION_FILENAME',
      message: `Filename "${proposal.filename}" must match ^YYYYMMDDHHMMSS_[a-z0-9_]+\\.sql$.`,
    })
  }

  if (proposal.modifiesAppliedMigration) {
    violations.push({
      code: 'IMMUTABLE_MIGRATION_EDIT',
      message: 'Modifying an already-tracked migration file is prohibited; submit a forward additive migration.',
    })
  }

  const existingVersions = existingFilenames
    .map((f) => f.match(MIGRATION_FILENAME_PATTERN)?.[1])
    .filter((v): v is string => Boolean(v))
    .sort()

  if (version) {
    if (
      CANONICAL_MIGRATION_POLICY.immutableHistoricalVersions.includes(version) ||
      existingVersions.includes(version)
    ) {
      violations.push({
        code: 'DUPLICATE_MIGRATION_VERSION',
        message: `Migration version ${version} already exists in the canonical ledger.`,
      })
    } else if (
      existingVersions.length > 0 &&
      version <= existingVersions[existingVersions.length - 1]
    ) {
      violations.push({
        code: 'NON_MONOTONIC_VERSION',
        message: `Version ${version} must be strictly greater than latest version ${existingVersions[existingVersions.length - 1]}.`,
      })
    }
  }

  const cleanedSql = stripSqlComments(proposal.sql)

  if (/\b(?:INSERT|UPDATE|DELETE|TRUNCATE|DROP)\b[\s\S]{0,80}\bsupabase_migrations\b/i.test(cleanedSql)) {
    violations.push({
      code: 'FORBIDDEN_LEDGER_MUTATION',
      message: 'Direct SQL mutation of supabase_migrations ledger tables is forbidden outside approved CLI/rehearsal flows.',
    })
  }

  if (/\b(?:DROP\s+TABLE|TRUNCATE\s+TABLE)\b/i.test(cleanedSql)) {
    violations.push({
      code: 'FORBIDDEN_DESTRUCTIVE_SQL',
      message: 'Destructive DROP TABLE / TRUNCATE TABLE is prohibited under ADR-015 additive-only policy.',
    })
  }

  const proposedFns = extractCreatedFunctions(cleanedSql)
  for (const fn of proposedFns) {
    const matchingExisting = existingFunctions.filter((e) => e.name === fn.name)
    const hasDifferentArity = matchingExisting.some((e) => e.argCount !== fn.argCount)
    if (hasDifferentArity && !proposal.resolvesFunctionOverloadExplicitly) {
      violations.push({
        code: 'DUPLICATE_FUNCTION_OVERLOAD',
        message: `Function ${fn.name}(${fn.argsSignature}) creates a colliding overload alongside existing signature (${matchingExisting.map((e) => e.argsSignature).join(' | ')}).`,
      })
    }
  }

  const requiredApprovals: MigrationReviewerRole[] = ['backend_dba_lead', 'technical_lead']
  if (proposal.modifiesSharedOrIdentityObjects) {
    requiredApprovals.push('security_engineer', 'erp_integration_lead')
  }
  if (proposal.modifiesFinancialObjects) {
    if (!requiredApprovals.includes('security_engineer')) {
      requiredApprovals.push('security_engineer')
    }
    requiredApprovals.push('finance_reviewer')
  }

  const approvalSet = new Set(proposal.approvals)
  const missingApprovals = requiredApprovals.filter((role) => !approvalSet.has(role))
  if (missingApprovals.length > 0) {
    violations.push({
      code: 'MISSING_REQUIRED_APPROVAL',
      message: `Missing required reviewer approval(s): ${missingApprovals.join(', ')}.`,
    })
  }

  return {
    accepted: violations.length === 0,
    version,
    requiredApprovals,
    violations,
  }
}
