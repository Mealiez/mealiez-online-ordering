import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { execFileSync } from 'node:child_process'
import {
  CANONICAL_MIGRATION_POLICY,
  auditMigrationTree,
  validateMigrationProposal,
} from '../migration-governance'

const REPO_ROOT = process.cwd()

describe('canonical shared migration ownership & duplicate rejection (02.04)', () => {
  it('verifies current repository has a single canonical migration ledger and no shadow SQL history', () => {
    const trackedRaw = execFileSync('git', ['ls-files', '*.sql'], {
      cwd: REPO_ROOT,
      encoding: 'utf8',
    })
    const trackedSql = trackedRaw
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean)

    const report = auditMigrationTree(trackedSql)
    assert.equal(report.hasSingleAuthority, true)
    assert.deepEqual(report.shadowPaths, [])
    assert.deepEqual(report.duplicateVersions, [])
    assert.deepEqual(report.invalidFilenames, [])
    assert.equal(report.canonicalFiles.length, 6)

    // Explicit failure check when a second independent migration history is introduced
    const shadowAttempt = auditMigrationTree([
      ...trackedSql,
      'database/migrations/20261216000001_shadow_erp.sql',
    ])
    assert.equal(shadowAttempt.hasSingleAuthority, false)
    assert.equal(
      shadowAttempt.violations.some((v) => v.code === 'DUPLICATE_MIGRATION_AUTHORITY'),
      true
    )
  })

  it('rejects simulated duplicate migration proposals across repo, version, immutability, overload, ledger, and approvals', () => {
    const existing = [
      '20240010000000_nullable_tenant_id.sql',
      '20240011000000_commerce_tables.sql',
      '20240012000000_commerce_functions.sql',
      '20240013000000_stock_decrement_rpc.sql',
      '20240014000000_process_payment_webhook.sql',
      '20240015000000_process_refund.sql',
    ]

    // 1. Foreign repo (mealiez-saas) / shadow ledger attempt
    const foreignRepoResult = validateMigrationProposal(
      {
        sourceRepo: CANONICAL_MIGRATION_POLICY.consumerRepo,
        targetLedgerPath: 'database/migrations',
        filename: '20261216100000_erp_parallel_change.sql',
        sql: 'ALTER TABLE public.tenants ADD COLUMN extra_note text;',
        approvals: ['backend_dba_lead', 'technical_lead'],
      },
      existing
    )
    assert.equal(foreignRepoResult.accepted, false)
    assert.equal(
      foreignRepoResult.violations.some((v) => v.code === 'DUPLICATE_MIGRATION_AUTHORITY'),
      true
    )

    // 2. Duplicate version number & immutable edit attempt
    const duplicateVersionResult = validateMigrationProposal(
      {
        sourceRepo: CANONICAL_MIGRATION_POLICY.canonicalRepo,
        targetLedgerPath: 'supabase/migrations',
        filename: '20240012000000_duplicate_commerce_fn.sql',
        sql: 'SELECT 1;',
        approvals: ['backend_dba_lead', 'technical_lead'],
        modifiesAppliedMigration: true,
      },
      existing
    )
    assert.equal(duplicateVersionResult.accepted, false)
    assert.equal(
      duplicateVersionResult.violations.some((v) => v.code === 'DUPLICATE_MIGRATION_VERSION'),
      true
    )
    assert.equal(
      duplicateVersionResult.violations.some((v) => v.code === 'IMMUTABLE_MIGRATION_EDIT'),
      true
    )

    // 3. Colliding RPC overload + manual ledger tamper + missing domain approvals
    const overloadAndTamperResult = validateMigrationProposal(
      {
        sourceRepo: CANONICAL_MIGRATION_POLICY.canonicalRepo,
        targetLedgerPath: 'supabase/migrations',
        filename: '20261216100001_colliding_onboard.sql',
        sql: `
          CREATE OR REPLACE FUNCTION public.onboard_new_tenant(p_name text, p_slug text)
          RETURNS uuid LANGUAGE sql AS $$ SELECT gen_random_uuid(); $$;
          INSERT INTO supabase_migrations.schema_migrations(version) VALUES ('9999');
        `,
        approvals: ['backend_dba_lead'],
        modifiesSharedOrIdentityObjects: true,
        modifiesFinancialObjects: true,
      },
      existing,
      [
        { name: 'onboard_new_tenant', argCount: 4, argsSignature: 'p1 text, p2 text, p3 text, p4 uuid' },
        { name: 'onboard_new_tenant', argCount: 6, argsSignature: 'p1 text, p2 text, p3 text, p4 text, p5 text, p6 uuid' },
      ]
    )
    assert.equal(overloadAndTamperResult.accepted, false)
    assert.equal(
      overloadAndTamperResult.violations.some((v) => v.code === 'DUPLICATE_FUNCTION_OVERLOAD'),
      true
    )
    assert.equal(
      overloadAndTamperResult.violations.some((v) => v.code === 'FORBIDDEN_LEDGER_MUTATION'),
      true
    )
    assert.equal(
      overloadAndTamperResult.violations.some((v) => v.code === 'MISSING_REQUIRED_APPROVAL'),
      true
    )
  })

  it('accepts valid canonical additive proposals and verifies 02.04 governance runbook completeness', () => {
    const valid = validateMigrationProposal(
      {
        sourceRepo: CANONICAL_MIGRATION_POLICY.canonicalRepo,
        targetLedgerPath: 'supabase/migrations',
        filename: '20261216120000_v2_profiles_additive.sql',
        sql: 'CREATE TABLE IF NOT EXISTS public.profiles (id uuid PRIMARY KEY);',
        approvals: [
          'backend_dba_lead',
          'technical_lead',
          'security_engineer',
          'erp_integration_lead',
        ],
        modifiesSharedOrIdentityObjects: true,
      },
      ['20240015000000_process_refund.sql']
    )
    assert.equal(valid.accepted, true)
    assert.deepEqual(valid.violations, [])

    const runbook = fs.readFileSync(
      path.join(REPO_ROOT, 'docs/runbooks/02.04_canonical_migration_ownership.md'),
      'utf8'
    )
    assert.equal(runbook.includes('Mealiez/mealiez-online-ordering'), true)
    assert.equal(runbook.includes('Mealiez/mealiez-saas'), true)
    assert.equal(runbook.includes('supabase/migrations/'), true)
    assert.equal(runbook.includes('DUPLICATE_MIGRATION_AUTHORITY'), true)
    assert.equal(runbook.includes('DUPLICATE_FUNCTION_OVERLOAD'), true)
  })
})
