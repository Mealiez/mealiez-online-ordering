import 'server-only'
import { PAYMENT_GATEWAY_UNAVAILABLE_CODE } from './checkout-gate'

export interface PaymentProvider {
  createOrder(amount: number, currency: string): Promise<never>
  verifyPayment(paymentDetails: unknown): Promise<boolean>
}

/**
 * Placeholder Razorpay adapter contained for 01.07: fails closed until
 * server-side Razorpay Orders API and HMAC verification are wired in Phase 08.
 */
export const razorpayAdapter: PaymentProvider = {
  async createOrder(_amount: number, _currency: string): Promise<never> {
    throw new Error(
      `${PAYMENT_GATEWAY_UNAVAILABLE_CODE}: Razorpay order creation is not enabled yet; mock order creation is disabled.`
    )
  },
  async verifyPayment(_paymentDetails: unknown): Promise<boolean> {
    return false
  },
}
