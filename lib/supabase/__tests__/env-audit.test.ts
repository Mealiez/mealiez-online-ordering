import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { auditEnvironmentReferences, extractSupabaseRef } from '../env-audit'

const REPO_ROOT = process.cwd()

describe('Supabase project ref & environment mismatch audit (02.01)', () => {
  it('extracts remote project refs and local CLI URLs accurately', () => {
    assert.equal(extractSupabaseRef('https://vogcvyosnlcmstvcbqyc.supabase.co'), 'vogcvyosnlcmstvcbqyc')
    assert.equal(extractSupabaseRef('http://127.0.0.1:54321'), 'local')
    assert.equal(extractSupabaseRef('http://localhost:54321'), 'local')
    assert.equal(extractSupabaseRef('not-a-url'), null)
  })

  it('detects swapped DEV/PROD references, mixed host/gateway modes, and missing paired keys', () => {
    // Simulated local/DEV config resembling observed .env.local mismatch
    const mixedReport = auditEnvironmentReferences({
      targetEnv: 'local',
      env: {
        NEXT_PUBLIC_SUPABASE_URL: 'https://vogcvyosnlcmstvcbqyc.supabase.co',
        NEXT_PUBLIC_SUPABASE_ANON_KEY: 'synthetic-anon',
        SUPABASE_SERVICE_ROLE_KEY: 'synthetic-service',
        NEXT_PUBLIC_APP_URL: 'https://order.mealiez.in',
        APP_MEALIEZ_URL: 'https://app.mealiez.in',
        AUTH_COOKIE_DOMAIN: '.mealiez.in',
        NEXT_PUBLIC_RAZORPAY_KEY_ID: 'rzp_test_synthetic',
      },
      knownProdSupabaseRefs: ['vogcvyosnlcmstvcbqyc'],
    })

    const codes = new Set(mixedReport.findings.map((f) => f.code))
    assert.equal(codes.has('MISSING_REQUIRED_VAR'), true)
    assert.equal(codes.has('KEY_ALIAS_MISMATCH'), true)
    assert.equal(codes.has('SWAPPED_PROD_SUPABASE_REF'), true)
    assert.equal(codes.has('PROD_HOSTNAME_IN_NON_PROD'), true)
    assert.equal(codes.has('PROD_COOKIE_DOMAIN_IN_LOCAL'), true)
    assert.equal(codes.has('MIXED_TEST_GATEWAY_WITH_PROD_HOST'), true)

    // Swapped DEV ref or live key in DEV also caught
    const devLiveLeak = auditEnvironmentReferences({
      targetEnv: 'development',
      env: {
        NEXT_PUBLIC_SUPABASE_URL: 'https://devprojectref12345.supabase.co',
        NEXT_PUBLIC_SUPABASE_ANON_KEY: 'synthetic-anon',
        NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: 'synthetic-pub',
        NEXT_PUBLIC_APP_URL: 'https://dev-order.mealiez.in',
        NEXT_PUBLIC_RAZORPAY_KEY_ID: 'rzp_live_forged',
      },
      knownDevSupabaseRefs: ['devprojectref12345'],
    })
    assert.equal(
      devLiveLeak.findings.some((f) => f.code === 'LIVE_GATEWAY_KEY_IN_NON_PROD'),
      true
    )

    // Clean local config produces zero findings
    const cleanLocal = auditEnvironmentReferences({
      targetEnv: 'local',
      env: {
        NEXT_PUBLIC_SUPABASE_URL: 'http://127.0.0.1:54321',
        NEXT_PUBLIC_SUPABASE_ANON_KEY: 'local-anon',
        NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: 'local-anon',
        SUPABASE_SERVICE_ROLE_KEY: 'local-service',
        SUPABASE_SECRET_KEY: 'local-service',
        NEXT_PUBLIC_APP_URL: 'http://localhost:3000',
        APP_MEALIEZ_URL: 'http://localhost:3001',
        NEXT_PUBLIC_RAZORPAY_KEY_ID: 'rzp_test_local',
      },
    })
    assert.equal(cleanLocal.hasAllRequiredVars, true)
    assert.deepEqual(cleanLocal.findings, [])
  })

  it('keeps .env.example and 02.01 audit runbook free of secret values and PROD keys', () => {
    const envExample = fs.readFileSync(path.join(REPO_ROOT, '.env.example'), 'utf8')
    const auditDoc = fs.readFileSync(path.join(REPO_ROOT, 'docs/runbooks/02.01_supabase_env_audit.md'), 'utf8')

    // .env.example must define required names with local/placeholder values only
    assert.equal(envExample.includes('NEXT_PUBLIC_SUPABASE_URL=http://127.0.0.1:54321'), true)
    assert.equal(envExample.includes('NEXT_PUBLIC_SUPABASE_ANON_KEY='), true)
    assert.equal(envExample.includes('NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY='), true)
    assert.equal(envExample.includes('SUPABASE_SERVICE_ROLE_KEY='), true)
    assert.equal(envExample.includes('SUPABASE_SECRET_KEY='), true)

    // Audit doc must record observed ref and mismatches without leaking keys
    assert.equal(auditDoc.includes('vogcvyosnlcmstvcbqyc'), true)
    assert.equal(auditDoc.includes('CRITICAL MISMATCH'), true)

    const secretPatterns = [
      /eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9\.[A-Za-z0-9_-]{20,}\.[A-Za-z0-9_-]{20,}/,
      /rzp_live_[A-Za-z0-9]+/,
      /sk_live_[A-Za-z0-9]+/,
      /-----BEGIN (?:RSA |EC |OPENSSH |DSA )?PRIVATE KEY-----/,
    ]
    for (const content of [envExample, auditDoc]) {
      for (const pattern of secretPatterns) {
        assert.equal(pattern.test(content), false, `Artifact must not contain secret matching ${pattern}`)
      }
    }
  })
})
