import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import Module from 'node:module'
import {
  FEATURE_DISABLED_CODE,
  extractBearerToken,
  getDeferredFeatureGate,
  isDeferredFeatureEnabled,
} from '../deferred-features'
import {
  PAYMENT_GATEWAY_UNAVAILABLE_CODE,
  MOCK_PAYMENT_PROVIDERS,
  getCheckoutAvailability,
} from '../checkout-gate'

import {
  calculateDiscount,
  calculateOrderTotal,
  isCouponValid,
  type CouponRow,
} from '../pricing'

const REPO_ROOT = process.cwd()

/**
 * Loads a compiled Next.js route handler module in Node test mode by mapping
 * `@/` path aliases to the compiled test output root.
 */
function loadCompiledRoute(routeRelativeFromRoot: string) {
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
    return localRequire(path.join(compiledOutRoot, routeRelativeFromRoot))
  } finally {
    moduleAny._resolveFilename = originalResolve
  }
}

describe('deferred wallet, coupon, and review containment (01.08)', () => {
  it('fails closed on deferred feature gates and bearer token extraction', () => {
    for (const feature of ['wallet', 'coupons', 'reviews'] as const) {
      assert.equal(isDeferredFeatureEnabled(feature), false)
      const gate = getDeferredFeatureGate(feature)
      assert.equal(gate.enabled, false)
      assert.equal(gate.status, 403)
      assert.equal(gate.code, FEATURE_DISABLED_CODE)
      assert.ok(gate.message.length > 0)
    }

    assert.equal(extractBearerToken(new Request('http://localhost/api/v1/wallet')), null)
    assert.equal(
      extractBearerToken(new Request('http://localhost/api/v1/wallet', { headers: { Authorization: 'Bearer   ' } })),
      null
    )
    assert.equal(
      extractBearerToken(new Request('http://localhost/api/v1/wallet', { headers: { Authorization: 'Basic abc' } })),
      null
    )
    assert.equal(
      extractBearerToken(new Request('http://localhost/api/v1/wallet', { headers: { Authorization: 'Bearer tok_123' } })),
      'tok_123'
    )
  })

  it('rejects direct API mutation calls even with hidden UI bypass (authenticated and unauthenticated)', async () => {
    const walletRoute = loadCompiledRoute('app/api/v1/wallet/route')
    const couponRoute = loadCompiledRoute('app/api/v1/coupons/validate/route')
    const ratingsRoute = loadCompiledRoute('app/api/v1/ratings/route')

    // 1. Unauthenticated direct POSTs -> 401 UNAUTHENTICATED
    for (const [name, handler, body] of [
      ['wallet POST', walletRoute.POST, { amount: 500 }],
      ['coupons POST', couponRoute.POST, { code: 'MEALIEZ10', tenant_id: '00000000-0000-0000-0000-000000000001', subtotal: 200 }],
      ['ratings POST', ratingsRoute.POST, { tenant_id: '00000000-0000-0000-0000-000000000001', rating: 5, comment: 'Great' }],
    ] as const) {
      const res: Response = await handler(
        new Request('http://localhost/api/v1/test', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(body),
        })
      )
      assert.equal(res.status, 401, `${name} without auth must return 401`)
      const json = await res.json()
      assert.equal(json.error?.code, 'UNAUTHENTICATED')
    }

    // 2. Direct POSTs with Bearer token (hidden UI bypass) -> 403 FEATURE_DISABLED
    for (const [name, handler, body] of [
      ['wallet POST', walletRoute.POST, { amount: 500 }],
      ['coupons POST', couponRoute.POST, { code: 'MEALIEZ10', tenant_id: '00000000-0000-0000-0000-000000000001', subtotal: 200 }],
      ['ratings POST', ratingsRoute.POST, { tenant_id: '00000000-0000-0000-0000-000000000001', rating: 5, comment: 'Great' }],
    ] as const) {
      const res: Response = await handler(
        new Request('http://localhost/api/v1/test', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: 'Bearer bypass-test-jwt',
          },
          body: JSON.stringify(body),
        })
      )
      assert.equal(res.status, 403, `${name} with Bearer token must return 403 FEATURE_DISABLED`)
      const json = await res.json()
      assert.equal(json.error?.code, FEATURE_DISABLED_CODE)
    }

    // 3. Direct GET /api/v1/wallet without auth -> 401
    const walletGetUnauth: Response = await walletRoute.GET(new Request('http://localhost/api/v1/wallet'))
    assert.equal(walletGetUnauth.status, 401)

    // 4. Checkout remains gated (503) and rejects wallet as a payment provider (01.07 compatibility)
    assert.equal(getCheckoutAvailability().status, 503)
    assert.equal(getCheckoutAvailability().code, PAYMENT_GATEWAY_UNAVAILABLE_CODE)
    assert.equal(MOCK_PAYMENT_PROVIDERS.has('wallet'), true)
  })

  it('never silently applies coupon discounts in pricing helpers', () => {
    const activeCoupon: CouponRow = {
      id: 'coupon-1',
      code: 'MEALIEZ10',
      discount_type: 'percentage',
      value: 10,
      min_order_amt: 0,
      expires_at: null,
      max_uses: null,
      used_count: 0,
      is_active: true,
    }

    const validation = isCouponValid(activeCoupon, 500)
    assert.equal(validation.valid, false)

    assert.equal(calculateDiscount(500, activeCoupon), 0)

    const orderSummary = calculateOrderTotal(
      [
        { unit_price: 150, qty: 2 },
        { unit_price: 50, qty: 1 },
      ],
      activeCoupon
    )
    assert.equal(orderSummary.subtotal, 350)
    assert.equal(orderSummary.discount, 0)
    assert.equal(orderSummary.total, 350)
    assert.equal(orderSummary.coupon_id, null)
  })

  it('disables server writes on deferred APIs and hides UI entry points while preserving DB tables', () => {
    // API routes must not use service role or perform DB mutations
    for (const relPath of [
      'app/api/v1/wallet/route.ts',
      'app/api/v1/coupons/validate/route.ts',
      'app/api/v1/ratings/route.ts',
    ]) {
      const content = fs.readFileSync(path.join(REPO_ROOT, relPath), 'utf8')
      assert.equal(content.includes('SUPABASE_SERVICE_ROLE_KEY'), false, `${relPath} must not use service_role`)
      assert.equal(content.includes('.insert('), false, `${relPath} must not insert`)
      assert.equal(content.includes('.update('), false, `${relPath} must not update`)
      assert.equal(content.includes('.upsert('), false, `${relPath} must not upsert`)
      assert.equal(content.includes('.delete('), false, `${relPath} must not delete`)
    }

    // Navigation & dashboard must not link to /wallet
    const consumerLayout = fs.readFileSync(path.join(REPO_ROOT, 'app/(consumer)/layout.tsx'), 'utf8')
    assert.equal(consumerLayout.includes('"/wallet"'), false)
    assert.equal(consumerLayout.includes("'/wallet'"), false)

    const dashboardPage = fs.readFileSync(path.join(REPO_ROOT, 'app/(consumer)/dashboard/page.tsx'), 'utf8')
    assert.equal(dashboardPage.includes('/wallet'), false)
    assert.equal(dashboardPage.includes('Wallet Balance'), false)

    // Wallet UI must not have top-up or mock localStorage fallbacks/writes
    const walletPage = fs.readFileSync(path.join(REPO_ROOT, 'app/(consumer)/wallet/page.tsx'), 'utf8')
    assert.equal(walletPage.includes('mealiez_wallet_balance'), false)
    assert.equal(walletPage.includes('mealiez_wallet_txs'), false)
    assert.equal(walletPage.includes('.insert('), false)
    assert.equal(walletPage.includes('.update('), false)
    assert.equal(walletPage.includes('Top-Up Balance'), false)

    // Cart UI must not expose hardcoded or client-side coupon discounts
    const cartPage = fs.readFileSync(path.join(REPO_ROOT, 'app/(consumer)/cart/page.tsx'), 'utf8')
    assert.equal(cartPage.includes('MEALIEZ10'), false)
    assert.equal(cartPage.includes('FREE50'), false)
    assert.equal(cartPage.includes('Apply Coupon'), false)
    assert.equal(cartPage.includes('Discount Coupon'), false)

    // Orders, mess detail, and MessCard must hide review/rating entry points
    const ordersPage = fs.readFileSync(path.join(REPO_ROOT, 'app/(consumer)/orders/page.tsx'), 'utf8')
    assert.equal(ordersPage.includes('Write Review'), false)

    const messPage = fs.readFileSync(path.join(REPO_ROOT, 'app/(consumer)/mess/[slug]/page.tsx'), 'utf8')
    assert.equal(messPage.includes('Write a Review'), false)
    assert.equal(messPage.includes('/review'), false)
    assert.equal(messPage.includes('Customer Reviews'), false)

    const messCard = fs.readFileSync(path.join(REPO_ROOT, 'components/marketplace/MessCard.tsx'), 'utf8')
    assert.equal(messCard.includes('ratingAvg'), false)

    // Existing historical tables must still be preserved in migrations (no DROP TABLE)
    const commerceTablesSql = fs.readFileSync(
      path.join(REPO_ROOT, 'supabase/migrations/20240011000000_commerce_tables.sql'),
      'utf8'
    )
    assert.equal(commerceTablesSql.includes('CREATE TABLE public.wallets'), true)
    assert.equal(commerceTablesSql.includes('CREATE TABLE public.wallet_transactions'), true)
    assert.equal(commerceTablesSql.includes('CREATE TABLE public.coupons'), true)
    assert.equal(commerceTablesSql.includes('CREATE TABLE public.ratings_reviews'), true)
    assert.equal(/DROP\s+TABLE/i.test(commerceTablesSql), false)
  })
})
