import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import {
  PAYMENT_GATEWAY_UNAVAILABLE_CODE,
  assertNonMockPaymentProvider,
  getCheckoutAvailability,
  isMockPaymentSecret,
} from '../checkout-gate'
import { razorpayAdapter } from '../payment-adapter'

const REPO_ROOT = process.cwd()

describe('mock financial success containment (01.07)', () => {
  it('gates checkout unavailable until real Razorpay settlement is implemented', () => {
    const availability = getCheckoutAvailability()
    assert.equal(availability.available, false)
    assert.equal(availability.status, 503)
    assert.equal(availability.code, PAYMENT_GATEWAY_UNAVAILABLE_CODE)
  })

  it('rejects mock payment providers and mock client secrets without replacing Stripe with mock Razorpay', () => {
    for (const badProvider of ['stripe', 'Stripe', 'mock', 'placeholder', 'wallet', '', null, undefined]) {
      assert.throws(() => assertNonMockPaymentProvider(badProvider), /PAYMENT_GATEWAY_UNAVAILABLE/)
    }

    assert.equal(isMockPaymentSecret('mock_secret_pay_123'), true)
    assert.equal(isMockPaymentSecret('placeholder'), true)
    assert.equal(isMockPaymentSecret('order_RealRazorpayId'), false)
  })

  it('fails closed in razorpayAdapter on createOrder and fabricated verifyPayment callbacks', async () => {
    await assert.rejects(
      () => razorpayAdapter.createOrder(15000, 'INR'),
      /PAYMENT_GATEWAY_UNAVAILABLE/
    )

    const forgedVerification = await razorpayAdapter.verifyPayment({
      razorpay_order_id: 'order_forged_123',
      razorpay_payment_id: 'pay_forged_456',
      razorpay_signature: 'deadbeef',
    })
    assert.equal(forgedVerification, false)
  })

  it('removes mock_secret, fake Stripe, and localStorage paid confirmation from checkout and consumer pages', () => {
    const filesToCheck = [
      'app/api/v1/checkout/route.ts',
      'app/api/v1/payments/route.ts',
      'lib/commerce/payment-adapter.ts',
      'app/(consumer)/checkout/page.tsx',
      'app/(consumer)/orders/page.tsx',
      'app/(consumer)/subscriptions/page.tsx',
      'app/(consumer)/dashboard/page.tsx',
    ]

    for (const relPath of filesToCheck) {
      const content = fs.readFileSync(path.join(REPO_ROOT, relPath), 'utf8')
      assert.equal(content.includes('mock_secret_'), false, `${relPath} must not contain mock_secret_`)
      assert.equal(content.includes("'stripe'"), false, `${relPath} must not reference mock stripe`)
      assert.equal(content.includes('mealiez_mock_orders'), false, `${relPath} must not use mealiez_mock_orders`)
      assert.equal(
        content.includes('mealiez_mock_subscriptions'),
        false,
        `${relPath} must not use mealiez_mock_subscriptions`
      )
    }

    const checkoutUi = fs.readFileSync(path.join(REPO_ROOT, 'app/(consumer)/checkout/page.tsx'), 'utf8')
    assert.equal(checkoutUi.includes('.insert('), false, 'checkout UI must not write orders/subscriptions directly')
    assert.equal(checkoutUi.includes('.update('), false, 'checkout UI must not update wallets directly')
    assert.equal(checkoutUi.includes('Order Confirmed!'), false, 'checkout UI must not show fake confirmation')

    const subsUi = fs.readFileSync(path.join(REPO_ROOT, 'app/(consumer)/subscriptions/page.tsx'), 'utf8')
    assert.equal(subsUi.includes('.update('), false, 'subscriptions UI must not mutate subscription status directly')
  })
})
