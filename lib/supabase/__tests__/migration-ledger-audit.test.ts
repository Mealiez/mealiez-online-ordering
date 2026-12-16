import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import crypto from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'

const REPO_ROOT = process.cwd()

const EXPECTED_MIGRATION_HASHES: Record<string, string> = {
  '20240010000000_nullable_tenant_id.sql':
    '3DE67B9094ECACE8D6175C9969A78BA8A6BCF555EAD7E4EF91FEBCBECBD0592A',
  '20240011000000_commerce_tables.sql':
    '0652DD8554929E09AD212EAF1522E50679FFF8445BDCEBAA6E70A71F09B14C7B',
  '20240012000000_commerce_functions.sql':
    '07715BABB972D58CF9F24EF05C51610DB563A9E79963967B9CDCC4AAAA49C0F0',
  '20240013000000_stock_decrement_rpc.sql':
    'AB08670887D7123C164B6315958F805DB48D965BF642EE75F803D56878DD2585',
  '20240014000000_process_payment_webhook.sql':
    '2EA8108FCB432189C3E5810D600B09AF38AA5266329E78A9FF7C1A97C7F4E39E',
  '20240015000000_process_refund.sql':
    '62AE033D91429DD60199D8FE2A3024D7DE787B933D334F1FDDFE17A860208369',
}

describe('ordering SQL migrations & ledger drift audit (02.03)', () => {
  it('preserves all 6 existing tracked SQL migrations unmodified with exact SHA-256 checksums', () => {
    const migrationsDir = path.join(REPO_ROOT, 'supabase/migrations')
    const actualFiles = fs.readdirSync(migrationsDir).sort()
    assert.deepEqual(actualFiles, Object.keys(EXPECTED_MIGRATION_HASHES).sort())

    for (const [filename, expectedHash] of Object.entries(EXPECTED_MIGRATION_HASHES)) {
      const content = fs.readFileSync(path.join(migrationsDir, filename))
      const actualHash = crypto.createHash('sha256').update(content).digest('hex').toUpperCase()
      assert.equal(actualHash, expectedHash, `${filename} must remain unmodified`)
    }
  })

  it('keeps 02.03 ledger audit SQL strictly read-only and redacts cron Authorization headers', () => {
    const rawSql = fs.readFileSync(
      path.join(REPO_ROOT, 'docs/runbooks/sql/02.03_readonly_ledger_audit.sql'),
      'utf8'
    )
    const sql = rawSql.replace(/--.*$/gm, '')

    for (const pattern of [
      /\bINSERT\s+INTO\b/i,
      /\bUPDATE\s+\w+/i,
      /\bDELETE\s+FROM\b/i,
      /\bDROP\s+/i,
      /\bALTER\s+/i,
      /\bCREATE\s+/i,
      /\bTRUNCATE\b/i,
      /\bGRANT\b/i,
      /\bREVOKE\b/i,
    ]) {
      assert.equal(pattern.test(sql), false, `Read-only ledger SQL must not contain ${pattern}`)
    }

    // Must not select raw cron.job.command (which could contain Authorization bearer secrets)
    assert.equal(/(?:SELECT|,)\s*(?:[a-z_]+\.)?command(?:\s*,|\s+FROM|\s+AS)/i.test(sql), false)
    assert.equal(sql.includes('substring(command from'), true)
    assert.equal(sql.includes('target_url_redacted'), true)
  })

  it('documents schema-vs-ledger reconciliation, missing process_refund, and corrective proposal', () => {
    const report = fs.readFileSync(
      path.join(REPO_ROOT, 'docs/runbooks/02.03_migration_ledger_drift_report.md'),
      'utf8'
    )

    assert.equal(report.includes('42P01'), true)
    assert.equal(report.includes('MISSING FROM LIVE DB'), true)
    assert.equal(report.includes('process_refund'), true)
    assert.equal(report.includes('decrement_stock'), true)
    assert.equal(report.includes('onboard_new_tenant'), true)
    assert.equal(report.includes('Ordered Corrective Migration Proposal'), true)
  })
})
