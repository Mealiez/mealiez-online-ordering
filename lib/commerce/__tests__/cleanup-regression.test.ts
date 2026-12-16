import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import Module from 'node:module'

const REPO_ROOT = process.cwd()

function loadCompiledModule(moduleRelativeFromRoot: string) {
  const compiledOutRoot = path.resolve(__dirname, '..', '..', '..')
  const moduleAny = Module as unknown as {
    _resolveFilename: (request: string, parent: unknown, isMain: boolean, options: unknown) => string
  }
  const originalResolve = moduleAny._resolveFilename
  moduleAny._resolveFilename = function (request: string, parent: unknown, isMain: boolean, options: unknown) {
    if (request.startsWith('@/')) {
      const mapped = path.join(compiledOutRoot, request.slice(2))
      return originalResolve.call(this, mapped, parent, isMain, options)
    }
    return originalResolve.call(this, request, parent, isMain, options)
  }

  try {
    const localRequire = Module.createRequire(__filename)
    return localRequire(path.join(compiledOutRoot, moduleRelativeFromRoot))
  } finally {
    moduleAny._resolveFilename = originalResolve
  }
}

function listFilesRecursive(dir: string): string[] {
  if (!fs.existsSync(dir)) return []
  const entries = fs.readdirSync(dir, { withFileTypes: true })
  const results: string[] = []
  for (const entry of entries) {
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) {
      results.push(...listFilesRecursive(full))
    } else if (entry.isFile()) {
      results.push(full)
    }
  }
  return results
}

describe('obsolete generated artifact and unused ERP code cleanup (01.09)', () => {
  it('removes structure.txt and proven unused inherited ERP files with zero remaining imports', () => {
    const removedPaths = [
      'structure.txt',
      'components/DeviceRedirector.tsx',
      'hooks/useAuthGuard.ts',
      'lib/validations/attendance.ts',
      'lib/validations/inventory.ts',
      'lib/validations/meals.ts',
      'lib/sms/sendInvite.ts',
      'lib/utils/meal-times.ts',
      'lib/utils/phone.ts',
    ]

    for (const rel of removedPaths) {
      assert.equal(fs.existsSync(path.join(REPO_ROOT, rel)), false, `${rel} must be removed`)
    }

    const forbiddenImports = [
      'DeviceRedirector',
      'useAuthGuard',
      'validations/attendance',
      'validations/inventory',
      'validations/meals',
      'sms/sendInvite',
      'utils/meal-times',
      'utils/phone',
    ]

    const sourceFiles = [
      ...listFilesRecursive(path.join(REPO_ROOT, 'app')),
      ...listFilesRecursive(path.join(REPO_ROOT, 'components')),
      ...listFilesRecursive(path.join(REPO_ROOT, 'lib')),
    ].filter((file) => !file.endsWith('cleanup-regression.test.ts'))

    for (const file of sourceFiles) {
      const content = fs.readFileSync(file, 'utf8')
      for (const symbol of forbiddenImports) {
        assert.equal(
          content.includes(symbol),
          false,
          `${path.relative(REPO_ROOT, file)} must not reference removed symbol ${symbol}`
        )
      }
    }

    const gitignore = fs.readFileSync(path.join(REPO_ROOT, '.gitignore'), 'utf8')
    assert.equal(gitignore.split(/\r?\n/).includes('structure.txt'), true)
  })

  it('preserves all applied SQL migrations, edge functions, cron SQL, and active API routes', () => {
    const preservedFiles = [
      'supabase/migrations/20240010000000_nullable_tenant_id.sql',
      'supabase/migrations/20240011000000_commerce_tables.sql',
      'supabase/migrations/20240012000000_commerce_functions.sql',
      'supabase/migrations/20240013000000_stock_decrement_rpc.sql',
      'supabase/migrations/20240014000000_process_payment_webhook.sql',
      'supabase/migrations/20240015000000_process_refund.sql',
      'supabase/functions/process-attendance-schedules/index.ts',
      'supabase/setup_cron.sql',
      'app/(public)/page.tsx',
      'app/(consumer)/marketplace/page.tsx',
      'app/(consumer)/mess/[slug]/page.tsx',
      'app/(consumer)/cart/page.tsx',
      'app/(consumer)/checkout/page.tsx',
      'app/(consumer)/orders/page.tsx',
      'app/(consumer)/subscriptions/page.tsx',
      'app/(consumer)/dashboard/page.tsx',
      'app/(consumer)/account/page.tsx',
    ]

    for (const rel of preservedFiles) {
      assert.equal(fs.existsSync(path.join(REPO_ROOT, rel)), true, `${rel} must be preserved`)
    }
  })

  it('passes API route module smoke tests after cleanup', async () => {
    const routesToSmoke = [
      { path: 'app/api/v1/checkout/route', methods: ['POST'] },
      { path: 'app/api/v1/payments/route', methods: ['POST'] },
      { path: 'app/api/v1/payments/webhook/route', methods: ['POST'] },
      { path: 'app/api/v1/wallet/route', methods: ['GET', 'POST'] },
      { path: 'app/api/v1/coupons/validate/route', methods: ['POST'] },
      { path: 'app/api/v1/ratings/route', methods: ['GET', 'POST'] },
      { path: 'app/api/v1/marketplace/route', methods: ['GET'] },
      { path: 'app/api/v1/menus/route', methods: ['GET', 'POST'] },
      { path: 'app/api/v1/cart/route', methods: ['GET', 'POST', 'PATCH', 'DELETE'] },
      { path: 'app/api/v1/orders/route', methods: ['GET'] },
      { path: 'app/api/v1/subscriptions/route', methods: ['GET', 'POST'] },
      { path: 'app/api/v1/customers/route', methods: ['GET'] },
      { path: 'app/api/v1/refunds/route', methods: ['POST'] },
    ]

    for (const route of routesToSmoke) {
      const mod = loadCompiledModule(route.path)
      for (const method of route.methods) {
        assert.equal(typeof mod[method], 'function', `${route.path} must export ${method}`)
      }
    }

    // Exercise unauthenticated POST smoke responses on contained endpoints
    const checkout = loadCompiledModule('app/api/v1/checkout/route')
    const checkoutRes: Response = await checkout.POST(new Request('http://localhost/api/v1/checkout', { method: 'POST' }))
    assert.equal(checkoutRes.status, 401)

    const wallet = loadCompiledModule('app/api/v1/wallet/route')
    const walletRes: Response = await wallet.POST(new Request('http://localhost/api/v1/wallet', { method: 'POST' }))
    assert.equal(walletRes.status, 401)
  })
})
