import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'

const REPO_ROOT = process.cwd()

describe('repository documentation and development baseline (01.10)', () => {
  it('replaces generic create-next-app README with DEV setup, architecture, env names, and baseline blockers', () => {
    const readme = fs.readFileSync(path.join(REPO_ROOT, 'README.md'), 'utf8')

    // Must not still be the generic create-next-app placeholder
    assert.equal(readme.includes('bootstrapped with [`create-next-app`]'), false)

    // Required baseline sections and accuracy checks
    assert.equal(readme.includes('27770bf8b5ef6e50d023ad931eb90e1ddf6a5749'), true)
    assert.equal(readme.includes('Node.js:'), true)
    assert.equal(readme.includes('npm ci'), true)
    assert.equal(readme.includes('NEXT_PUBLIC_SUPABASE_URL'), true)
    assert.equal(readme.includes('NEXT_PUBLIC_SUPABASE_ANON_KEY'), true)
    assert.equal(readme.includes('NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY'), true)
    assert.equal(readme.includes('SUPABASE_SERVICE_ROLE_KEY'), true)
    assert.equal(readme.includes('SUPABASE_SECRET_KEY'), true)
    assert.equal(readme.includes('WEBHOOK_SIGNING_KEY'), true)
    assert.equal(readme.includes('npx --no-install tsc --noEmit'), true)
    assert.equal(readme.includes('npm run lint'), true)

    // Must explicitly document baseline build failures rather than claiming green build
    assert.equal(readme.includes('FAILS (exit 1)'), true)
    assert.equal(readme.includes('/change-password'), true)
    assert.equal(readme.includes('/checkout'), true)
  })

  it('does not embed secret values or require PROD credentials in README.md', () => {
    const readme = fs.readFileSync(path.join(REPO_ROOT, 'README.md'), 'utf8')

    assert.equal(readme.includes('Never connect local development or tests to PROD Supabase'), true)
    assert.equal(readme.includes('without any PROD or live DEV credentials'), true)

    const secretPatterns = [
      /-----BEGIN (?:RSA |EC |OPENSSH |DSA )?PRIVATE KEY-----/,
      /AKIA[0-9A-Z]{16}/,
      /gh[pousr]_[A-Za-z0-9_]{20,}/,
      /eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9\.[A-Za-z0-9_-]{20,}\.[A-Za-z0-9_-]{20,}/,
      /rzp_live_[A-Za-z0-9]+/,
      /sk_live_[A-Za-z0-9]+/,
      /re_[A-Za-z0-9]{20,}/,
    ]
    for (const pattern of secretPatterns) {
      assert.equal(pattern.test(readme), false, `README.md must not match secret pattern ${pattern}`)
    }
  })

  it('keeps package.json scripts consistent with documented commands', () => {
    const pkg = JSON.parse(fs.readFileSync(path.join(REPO_ROOT, 'package.json'), 'utf8'))
    assert.equal(typeof pkg.scripts.dev, 'string')
    assert.equal(typeof pkg.scripts.build, 'string')
    assert.equal(typeof pkg.scripts.lint, 'string')
    assert.equal(typeof pkg.scripts.start, 'string')
  })
})
