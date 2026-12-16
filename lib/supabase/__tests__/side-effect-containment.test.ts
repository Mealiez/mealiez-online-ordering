import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import {
  evaluateCronDispatchGate,
  evaluateEmailDeliveryGate,
  evaluateOutboundEndpoint,
  resolveSideEffectEnvironment,
} from '../side-effect-guard'
import { resolveSafeEmailSender, sendContainedEmail } from '../../email/resend'

const REPO_ROOT = process.cwd()

describe('pre-restore cron, function, and outbound side-effect containment (02.06)', () => {
  it('blocks synthetic cron and outbound HTTP calls targeting PROD endpoints or live payment hosts', () => {
    // 1. Hardcoded PROD cron URL from supabase/setup_cron.sql must fail closed in DEV/local
    const prodCronDecision = evaluateCronDispatchGate({
      targetEnv: 'development',
      targetUrl: 'https://jplvixcpovpsjgsjgpks.supabase.co/functions/v1/process-attendance-schedules',
      disableCronFlag: false,
    })
    assert.equal(prodCronDecision.allowed, false)
    assert.equal(prodCronDecision.code, 'BLOCKED_PROD_SUPABASE_ENDPOINT')

    // 2. Even a DEV Edge Function URL is blocked when MEALIEZ_DISABLE_CRON_FUNCTIONS is enabled
    const disabledCronDecision = evaluateCronDispatchGate({
      targetEnv: 'development',
      targetUrl: 'https://vogcvyosnlcmstvcbqyc.supabase.co/functions/v1/process-attendance-schedules',
      disableCronFlag: true,
    })
    assert.equal(disabledCronDecision.allowed, false)
    assert.equal(disabledCronDecision.code, 'CRON_DISABLED_IN_NON_PROD')

    // 3. Production app/payment hosts fail closed in local/development
    for (const url of [
      'https://order.mealiez.in/api/v1/orders',
      'https://app.mealiez.in/api/webhooks/internal',
      'https://api.razorpay.com/v1/orders',
    ]) {
      const decision = evaluateOutboundEndpoint(url, 'local')
      assert.equal(decision.allowed, false, `Expected ${url} to be blocked in local`)
      assert.equal(decision.code, 'BLOCKED_PROD_HOSTNAME')
    }

    // 4. Verified DEV endpoint succeeds when cron kill-switch is explicitly false
    const allowedDev = evaluateCronDispatchGate({
      targetEnv: 'development',
      targetUrl: 'https://vogcvyosnlcmstvcbqyc.supabase.co/functions/v1/process-attendance-schedules',
      disableCronFlag: false,
    })
    assert.equal(allowedDev.allowed, true)
  })

  it('prevents synthetic email jobs from contacting live recipients or using PROD senders', async () => {
    let transportCalls = 0
    const spyTransport = async () => {
      transportCalls += 1
      return { data: { id: 'mock-id' }, error: null }
    }

    const devEnv = {
      NODE_ENV: 'production', // Simulates local/DEV next build where NODE_ENV=production
      MEALIEZ_ENV: 'development',
      RESEND_API_KEY: 're_test_placeholder',
      DEV_EMAIL_ALLOWLIST: 'qa-sink@custom.internal',
    }

    assert.equal(resolveSideEffectEnvironment(devEnv), 'development')
    assert.equal(resolveSafeEmailSender(devEnv), 'no-reply@dev-notify.mealiez.in')

    // Live customer email must NEVER invoke Resend transport
    const blockedLiveRecipient = await sendContainedEmail(
      {
        from: `Mealiez <${resolveSafeEmailSender(devEnv)}>`,
        to: 'real.customer@gmail.com',
        subject: 'Synthetic test',
        html: '<p>Test</p>',
      },
      { env: devEnv, transport: spyTransport }
    )
    assert.equal(transportCalls, 0)
    assert.equal(blockedLiveRecipient.error?.message.includes('LIVE_RECIPIENT_BLOCKED_IN_NON_PROD'), true)

    // PROD sender address (no-reply@notify.mealiez.in) must fail closed in non-production
    const blockedProdSender = await sendContainedEmail(
      {
        from: 'Mealiez <no-reply@notify.mealiez.in>',
        to: 'qa@mealiez.test',
        subject: 'Synthetic test',
        html: '<p>Test</p>',
      },
      { env: devEnv, transport: spyTransport }
    )
    assert.equal(transportCalls, 0)
    assert.equal(blockedProdSender.error?.message.includes('PROD_EMAIL_SENDER_IN_NON_PROD'), true)

    // Synthetic recipient domain and explicit DEV_EMAIL_ALLOWLIST entry succeed cleanly
    const syntheticResult = await sendContainedEmail(
      {
        from: `Mealiez <${resolveSafeEmailSender(devEnv)}>`,
        to: 'student1@mealiez.test',
        subject: 'Synthetic OTP',
        html: '<p>123456</p>',
      },
      { env: devEnv, transport: spyTransport }
    )
    assert.equal(syntheticResult.error, null)
    assert.equal(transportCalls, 1)

    const allowlistGate = evaluateEmailDeliveryGate({
      to: 'qa-sink@custom.internal',
      from: 'no-reply@dev-notify.mealiez.in',
      env: devEnv,
    })
    assert.equal(allowlistGate.allowed, true)
  })

  it('enforces Edge Function kill-switch, guarded post-restore SQL, and preserves setup_cron reference', () => {
    const edgeFn = fs.readFileSync(
      path.join(REPO_ROOT, 'supabase/functions/process-attendance-schedules/index.ts'),
      'utf8'
    )
    assert.equal(edgeFn.includes('MEALIEZ_DISABLE_CRON_FUNCTIONS'), true)
    assert.equal(edgeFn.includes('jplvixcpovpsjgsjgpks'), true)
    assert.equal(edgeFn.includes('BLOCKED_PROD_SUPABASE_ENDPOINT'), true)

    const sqlRunbook = fs.readFileSync(
      path.join(REPO_ROOT, 'docs/runbooks/sql/02.06_contain_restored_side_effects.sql'),
      'utf8'
    )
    assert.equal(sqlRunbook.includes('app.confirm_dev_containment'), true)
    assert.equal(sqlRunbook.includes('UPDATE cron.job SET active = false'), true)
    assert.equal(sqlRunbook.includes('DELETE FROM net.http_request_queue'), true)
    assert.equal(sqlRunbook.includes('target_url_redacted'), true)

    const docRunbook = fs.readFileSync(
      path.join(REPO_ROOT, 'docs/runbooks/02.06_side_effect_containment.md'),
      'utf8'
    )
    assert.equal(docRunbook.includes('vogcvyosnlcmstvcbqyc'), true)
    assert.equal(docRunbook.includes('jplvixcpovpsjgsjgpks'), true)
    assert.equal(docRunbook.includes('Do **NOT** assume a physical Supabase restore'), true)
  })
})
