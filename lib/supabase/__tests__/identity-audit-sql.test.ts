import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'

const REPO_ROOT = process.cwd()

describe('read-only ERP schema & legacy identity SQL audit pack (02.02)', () => {
  it('enforces strictly read-only, aggregate-only SQL without DDL/DML or personal row exports', () => {
    const rawSql = fs.readFileSync(
      path.join(REPO_ROOT, 'docs/runbooks/sql/02.02_readonly_identity_audit.sql'),
      'utf8'
    )
    const sql = rawSql.replace(/--.*$/gm, '')

    // Must never mutate schema or data
    const forbiddenStatements = [
      /\bINSERT\s+INTO\b/i,
      /\bUPDATE\s+\w+/i,
      /\bDELETE\s+FROM\b/i,
      /\bDROP\s+/i,
      /\bALTER\s+/i,
      /\bCREATE\s+/i,
      /\bTRUNCATE\b/i,
      /\bGRANT\b/i,
      /\bREVOKE\b/i,
      /\bCOPY\b/i,
    ]
    for (const pattern of forbiddenStatements) {
      assert.equal(pattern.test(sql), false, `Read-only audit SQL must not contain ${pattern}`)
    }

    // Must not export personal row columns directly
    for (const piiCol of ['full_name', 'email', 'phone', 'avatar_url']) {
      assert.equal(
        new RegExp(`\\b${piiCol}\\b`, 'i').test(sql),
        false,
        `Aggregate audit SQL must not select PII column ${piiCol}`
      )
    }

    // Must cover required BL-03 / BL-04 checks
    assert.equal(sql.includes('null_auth_id_count'), true)
    assert.equal(sql.includes('duplicate_auth_id_groups'), true)
    assert.equal(sql.includes('orphan_auth_id_count'), true)
    assert.equal(sql.includes('orphan_tenant_id_count'), true)
    assert.equal(sql.includes("tgt_rel.relname = 'users'"), true)
    assert.equal(sql.includes('get_tenant_id'), true)
    assert.equal(sql.includes('is_super_admin'), true)
  })

  it('records verified Mealiez-Dev catalog metrics and critical defects without exporting PII rows', () => {
    const report = fs.readFileSync(
      path.join(REPO_ROOT, 'docs/runbooks/02.02_erp_schema_identity_audit.md'),
      'utf8'
    )

    assert.equal(report.includes('**VERIFIED**'), true)
    assert.equal(report.includes('vogcvyosnlcmstvcbqyc'), true)
    assert.equal(report.includes('**519**'), true)
    assert.equal(report.includes('**495**'), true)
    assert.equal(report.includes('users_role_check'), true)
    assert.equal(report.includes('user_metadata'), true)
    assert.equal(report.includes('attendance_records_user_id_fkey'), true)
  })
})
