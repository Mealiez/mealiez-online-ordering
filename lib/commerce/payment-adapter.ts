import "server-only";

export interface PaymentProvider {
  createOrder(amount: number, currency: string): Promise<any>;
  verifyPayment(paymentDetails: any): Promise<boolean>;
}

export const razorpayAdapter: PaymentProvider = {
  async createOrder(amount, currency) {
    return { id: 'placeholder' };
  },
  async verifyPayment(paymentDetails) {
    return true;
  }
};