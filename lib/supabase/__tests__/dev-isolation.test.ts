import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { verifyIsolatedDevProvisioning } from '../dev-isolation'

const REPO_ROOT = process.cwd()

describe('isolated DEV Supabase verification & dual-app parity (02.05)', () => {
  it('passes when DEV project ref is distinct from PROD, 02.06 quarantine holds, and both apps point to DEV', () => {
    const result = verifyIsolatedDevProvisioning({
      devSupabaseRef: 'vogcvyosnlcmstvcbqyc',
      prodSupabaseRef: 'jplvixcpovpsjgsjgpks',
      requiresProdRestore: false,
      privacyApproved: false,
      sideEffectReviewComplete: true,
      quarantine: {
        cronJobsActive: 0,
        netHttpQueueCount: 0,
        vaultSecretsCount: 0,
        edgeFunctionsCount: 0,
        cronKillSwitchEnabled: true,
      },
      orderingEnv: {
        NEXT_PUBLIC_SUPABASE_URL: 'https://vogcvyosnlcmstvcbqyc.supabase.co',
        NEXT_PUBLIC_SUPABASE_ANON_KEY: 'dev-anon-placeholder',
        NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: 'dev-pub-placeholder',
        SUPABASE_SERVICE_ROLE_KEY: 'dev-sr-placeholder',
        SUPABASE_SECRET_KEY: 'dev-sec-placeholder',
        NEXT_PUBLIC_APP_URL: 'https://dev-order.mealiez.in',
        APP_MEALIEZ_URL: 'https://dev-app.mealiez.in',
        NEXT_PUBLIC_RAZORPAY_KEY_ID: 'rzp_test_devonly',
        MEALIEZ_ENV: 'development',
        MEALIEZ_DISABLE_CRON_FUNCTIONS: 'true',
      },
      erpEnv: {
        NEXT_PUBLIC_SUPABASE_URL: 'https://vogcvyosnlcmstvcbqyc.supabase.co',
        NEXT_PUBLIC_SUPABASE_ANON_KEY: 'dev-anon-placeholder',
        NEXT_PUBLIC_APP_URL: 'https://dev-app.mealiez.in',
        NEXT_PUBLIC_RAZORPAY_KEY_ID: 'rzp_test_devonly',
      },
    })

    assert.equal(result.isolated, true)
    assert.deepEqual(result.violations, [])
    assert.equal(result.orderingSupabaseRef, 'vogcvyosnlcmstvcbqyc')
    assert.equal(result.erpSupabaseRef, 'vogcvyosnlcmstvcbqyc')
  })

  it('rejects shared DEV/PROD refs, unapproved PROD restores, active post-restore cron/vault, and PROD app contamination', () => {
    // 1. Shared ref + unapproved PROD restore + uncontained cron/vault + PROD host contamination (mirrors .env.local hostname gap)
    const unsafe = verifyIsolatedDevProvisioning({
      devSupabaseRef: 'jplvixcpovpsjgsjgpks',
      prodSupabaseRef: 'jplvixcpovpsjgsjgpks',
      requiresProdRestore: true,
      privacyApproved: false,
      sideEffectReviewComplete: false,
      quarantine: {
        cronJobsActive: 1,
        netHttpQueueCount: 3,
        vaultSecretsCount: 2,
        edgeFunctionsCount: 1,
        cronKillSwitchEnabled: false,
      },
      orderingEnv: {
        NEXT_PUBLIC_SUPABASE_URL: 'https://vogcvyosnlcmstvcbqyc.supabase.co',
        NEXT_PUBLIC_SUPABASE_ANON_KEY: 'dev-anon-placeholder',
        NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: 'dev-pub-placeholder',
        NEXT_PUBLIC_APP_URL: 'https://order.mealiez.in',
        APP_MEALIEZ_URL: 'https://app.mealiez.in',
        NEXT_PUBLIC_RAZORPAY_KEY_ID: 'rzp_test_devonly',
      },
    })

    assert.equal(unsafe.isolated, false)
    const codes = new Set(unsafe.violations.map((v) => v.code))
    assert.equal(codes.has('SHARED_DEV_PROD_REF'), true)
    assert.equal(codes.has('UNAPPROVED_PROD_RESTORE'), true)
    assert.equal(codes.has('ACTIVE_CRON_OR_QUEUE_AFTER_PROVISION'), true)
    assert.equal(codes.has('UNROTATED_VAULT_SECRETS'), true)
    assert.equal(codes.has('UNCONTAINED_EDGE_FUNCTIONS'), true)
    assert.equal(codes.has('APP_CONFIG_PROD_CONTAMINATION'), true)
    assert.equal(codes.has('OUTBOUND_SIDE_EFFECT_UNCONTAINED'), true)
    assert.equal(codes.has('EXTERNAL_ERP_CONFIG_UNVERIFIED'), true)

    // 2. Dual-app split: ordering points to DEV, mealiez-saas points to PROD
    const erpMismatch = verifyIsolatedDevProvisioning({
      devSupabaseRef: 'vogcvyosnlcmstvcbqyc',
      prodSupabaseRef: 'jplvixcpovpsjgsjgpks',
      requiresProdRestore: false,
      privacyApproved: true,
      sideEffectReviewComplete: true,
      quarantine: {
        cronJobsActive: 0,
        netHttpQueueCount: 0,
        vaultSecretsCount: 0,
        edgeFunctionsCount: 0,
        cronKillSwitchEnabled: true,
      },
      orderingEnv: {
        NEXT_PUBLIC_SUPABASE_URL: 'https://vogcvyosnlcmstvcbqyc.supabase.co',
        NEXT_PUBLIC_SUPABASE_ANON_KEY: 'dev-anon',
        NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: 'dev-pub',
        SUPABASE_SERVICE_ROLE_KEY: 'dev-sr',
        SUPABASE_SECRET_KEY: 'dev-sec',
        NEXT_PUBLIC_APP_URL: 'http://localhost:3000',
        APP_MEALIEZ_URL: 'http://localhost:3001',
        NEXT_PUBLIC_RAZORPAY_KEY_ID: 'rzp_test_devonly',
        MEALIEZ_DISABLE_CRON_FUNCTIONS: 'true',
      },
      erpEnv: {
        NEXT_PUBLIC_SUPABASE_URL: 'https://jplvixcpovpsjgsjgpks.supabase.co',
        NEXT_PUBLIC_SUPABASE_ANON_KEY: 'prod-anon',
        NEXT_PUBLIC_APP_URL: 'https://app.mealiez.in',
      },
    })

    assert.equal(erpMismatch.isolated, false)
    assert.equal(
      erpMismatch.violations.some((v) => v.code === 'ENV_SPLIT_OR_MISMATCHED_SUPABASE_REF'),
      true
    )
    assert.equal(
      erpMismatch.violations.some((v) => v.code === 'APP_CONFIG_PROD_CONTAMINATION'),
      true
    )
  })

  it('records verified DEV ref, zero cron/net/vault quarantine proof, and external ERP blocker in 02.05 runbook', () => {
    const runbook = fs.readFileSync(
      path.join(REPO_ROOT, 'docs/runbooks/02.05_isolated_dev_verification.md'),
      'utf8'
    )
    assert.equal(runbook.includes('vogcvyosnlcmstvcbqyc'), true)
    assert.equal(runbook.includes('jplvixcpovpsjgsjgpks'), true)
    assert.equal(runbook.includes('xymuglmstuhhnhpeajor'), true)
    assert.equal(runbook.includes('cron_jobs_total'), true)
    assert.equal(runbook.includes('mealiez-saas'), true)
  })
})
