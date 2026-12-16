import {
  evaluateEmailDeliveryGate,
  resolveSideEffectEnvironment,
} from '../supabase/side-effect-guard'

export interface EmailPayload {
  from: string
  to: string
  subject: string
  html: string
}

export interface EmailSendResult {
  data?: unknown
  error: { message: string } | null
}

export type EmailTransport = (payload: EmailPayload) => Promise<EmailSendResult>

/**
 * Resolves a safe environment-scoped sender address instead of defaulting to PROD `notify.mealiez.in`.
 */
export function resolveSafeEmailSender(
  env: Record<string, string | undefined> = process.env
): string {
  const configured = env.EMAIL_FROM?.trim()
  if (configured) return configured

  return resolveSideEffectEnvironment(env) === 'production'
    ? 'no-reply@notify.mealiez.in'
    : 'no-reply@dev-notify.mealiez.in'
}

/**
 * Lazily loads and initializes the Resend SDK only when a vetted send executes.
 */
export async function getResendClient(
  env: Record<string, string | undefined> = process.env
) {
  const apiKey = env.RESEND_API_KEY?.trim()
  if (!apiKey) {
    throw new Error('MISSING_RESEND_API_KEY: RESEND_API_KEY is not configured.')
  }
  const { Resend } = await import('resend')
  return new Resend(apiKey)
}

/**
 * Enforces non-production recipient & sender allowlisting before loading or invoking Resend.
 */
export async function sendContainedEmail(
  payload: EmailPayload,
  options?: {
    env?: Record<string, string | undefined>
    transport?: EmailTransport
  }
): Promise<EmailSendResult> {
  const env = options?.env ?? process.env
  const gate = evaluateEmailDeliveryGate({
    to: payload.to,
    from: payload.from,
    env,
  })

  if (!gate.allowed) {
    const message = `${gate.code}: ${gate.reason}`
    console.warn(`[EMAIL_CONTAINED] ${message}`)
    return { error: { message } }
  }

  const transport: EmailTransport =
    options?.transport ??
    (async (msg) => {
      const client = await getResendClient(env)
      return client.emails.send(msg)
    })

  return transport(payload)
}
