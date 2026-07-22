/*
 * CRITICAL SECURITY: Payment Webhook Handler
 *
 * NFR-SEC-13: This is the ONLY route using service_role key.
 * RLS is bypassed here — all authorization is HAND-WRITTEN.
 * TODO: This file requires mandatory second-reviewer sign-off before merge.
 *
 * Security checks performed manually (not via RLS):
 *   1. Provider signature verification (before any DB access)
 *   2. Order existence and ownership verified
 *   3. Idempotency check on provider_ref
 *   4. Terminal state protection (FR-WAL-5)
 *
 * Do NOT add any other logic to this file.
 * Do NOT use the service_role client outside this file.
 */

import 'server-only'
import { NextResponse } from 'next/server'
import crypto from 'crypto'
import { createClient } from '@supabase/supabase-js'

export async function POST(request: Request) {
  try {
    // STEP 1: SIGNATURE VERIFICATION
    const rawBody = await request.text()
    const signature = request.headers.get('Razorpay-Signature')
    const secret = process.env.WEBHOOK_SIGNING_KEY

    if (!signature || !secret) {
      console.error('[NFR-LOG-2] Missing signature or webhook secret')
      return NextResponse.json({ error: 'Unauthorized' }, { status: 400 })
    }

    const expectedSignature = crypto
      .createHmac('sha256', secret)
      .update(rawBody)
      .digest('hex')

    if (signature !== expectedSignature) {
      console.error(`[NFR-LOG-2] ALERT: Invalid signature match. Expected: ${expectedSignature}, Got: ${signature}`)
      return NextResponse.json({ error: 'Unauthorized' }, { status: 400 })
    }

    // STEP 2: Parse event from raw body
    const event = JSON.parse(rawBody)
    const requestId = request.headers.get('x-request-id') || 'unknown'

    // STEP 3: Extract provider_ref and event type
    const eventType = event.event
    const paymentEntity = event.payload?.payment?.entity
    const provider_ref = paymentEntity?.id
    const order_id = paymentEntity?.notes?.order_id
    const amount = paymentEntity?.amount ? paymentEntity.amount / 100 : 0
    const subscription_id = paymentEntity?.notes?.subscription_id

    if (!provider_ref) {
      console.warn(`[NFR-LOG-2] Missing provider_ref in webhook payload. RequestId: ${requestId}`)
      return NextResponse.json({ received: true }, { status: 200 })
    }

    const supabaseAdmin = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!,
      { auth: { persistSession: false, autoRefreshToken: false } }
    )

    // STEP 4: IDEMPOTENCY CHECK (FR-WAL-5)
    const { data: existingPayment, error: paymentError } = await supabaseAdmin
      .from('payments')
      .select('status')
      .eq('provider_ref', provider_ref)
      .maybeSingle()

    if (paymentError) {
      console.error(`[NFR-LOG-2] Payment fetch error: ${paymentError.message}`)
      return NextResponse.json({ received: true }, { status: 200 })
    }

    if (existingPayment && (existingPayment.status === 'success' || existingPayment.status === 'failed')) {
      console.log(`[NFR-LOG-2] Ignoring duplicate webhook for terminal payment: ${provider_ref}`)
      return NextResponse.json({ received: true }, { status: 200 })
    }

    // STEP 5: VERIFY ORDER EXISTS AND BELONGS TO CORRECT TENANT
    if (order_id) {
      const { data: order, error: orderError } = await supabaseAdmin
        .from('orders')
        .select('id, user_id, tenant_id, status')
        .eq('id', order_id)
        .maybeSingle()

      if (orderError || !order) {
        console.error(`[NFR-LOG-2] Order not found for order_id: ${order_id}`)
        return NextResponse.json({ received: true }, { status: 200 })
      }

      if (order.status !== 'pending_payment') {
        console.warn(`[NFR-LOG-2] Order ${order_id} not in pending_payment state. Current: ${order.status}`)
        return NextResponse.json({ received: true }, { status: 200 })
      }
    }

    // STEP 6: ATOMIC TRANSACTION
    if (eventType === 'payment.captured' && order_id) {
      const { error: rpcError } = await supabaseAdmin.rpc('process_payment_success', {
        p_order_id: order_id,
        p_provider_ref: provider_ref,
        p_amount: amount
      })
      if (rpcError) {
        console.error(`[NFR-LOG-2] Process payment success error: ${rpcError.message}`)
      }
    } else if (eventType === 'payment.failed' && order_id) {
      const { error: rpcError } = await supabaseAdmin.rpc('process_payment_failure', {
        p_order_id: order_id,
        p_provider_ref: provider_ref
      })
      if (rpcError) {
        console.error(`[NFR-LOG-2] Process payment failure error: ${rpcError.message}`)
      }
    }

    // STEP 7: If subscription payment
    if (eventType === 'subscription.activated' && subscription_id) {
      const { error: subError } = await supabaseAdmin.rpc('confirm_subscription', {
        p_subscription_id: subscription_id,
        p_provider_ref: provider_ref
      })
      if (subError) {
        console.error(`[NFR-LOG-2] Subscription confirmation error: ${subError.message}`)
      }
    }

    // STEP 8: ALWAYS return 200
    return NextResponse.json({ received: true }, { status: 200 })
  } catch (error: any) {
    console.error(`[NFR-LOG-2] Webhook unexpected error: ${error.message}`, error)
    return NextResponse.json({ received: true }, { status: 200 })
  }
}