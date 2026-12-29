// Runtime-agnostic core handler for the `submit-contact` Supabase Edge Function.
// Kept free of Deno globals so it can be unit-tested cleanly with Node.

export type NotificationStatus = 'pending' | 'sent' | 'failed' | 'skipped'

export type StoredMessageRecord = {
  id: string
  sender_name: string
  email: string
  subject: string
  message: string
  created_at: string
  notification_status: NotificationStatus
  notification_attempts: number
}

export type NewMessageRecord = {
  sender_name: string
  email: string
  subject: string
  message: string
  idempotency_key: string | null
  sender_ip_hash: string | null
}

export type MessageStore = {
  findByIdempotencyKey: (key: string) => Promise<StoredMessageRecord | null>
  countRecentByIpHash: (ipHash: string, sinceIso: string) => Promise<number>
  insertMessage: (
    record: NewMessageRecord,
  ) => Promise<
    | { ok: true; record: StoredMessageRecord }
    | { ok: false; conflict: true }
    | { ok: false; conflict: false; error: string }
  >
  markNotificationSent: (id: string, attempts: number, emailId: string | null, notifiedAtIso: string) => Promise<void>
  markNotificationFailed: (id: string, attempts: number, sanitizedError: string) => Promise<void>
}

export type EmailPayload = {
  from: string
  to: string
  replyTo: string
  subject: string
  html: string
  text: string
  idempotencyKey: string
}

export type EmailSendResult =
  | { ok: true; emailId: string | null }
  | { ok: false; error: string }

export type ContactHandlerConfig = {
  notificationEmail?: string
  senderEmail?: string
  allowedOrigin?: string
  rateLimitWindowMs?: number
  rateLimitMaxPerWindow?: number
  burstWindowMs?: number
  burstMaxPerWindow?: number
  now?: () => number
}

export type ContactHandlerDeps = {
  store: MessageStore
  sendEmail: (payload: EmailPayload) => Promise<EmailSendResult>
  hashIp: (ip: string) => Promise<string | null>
  config: ContactHandlerConfig
}

const DEFAULT_RATE_LIMIT_WINDOW_MS = 10 * 60_000 // 10 minutes (persistent DB window)
const DEFAULT_RATE_LIMIT_MAX = 5
const DEFAULT_BURST_WINDOW_MS = 60_000 // 1 minute (in-memory burst guard)
const DEFAULT_BURST_MAX = 5
const IDEMPOTENCY_KEY_PATTERN = /^[A-Za-z0-9_-]{8,128}$/
const EMAIL_PATTERN = /^[^@\s]+@[^@\s]+\.[^@\s]+$/

export function escapeHtml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;')
}

export function sanitizeHeaderText(value: string): string {
  return value.replaceAll(/[\r\n]+/g, ' ').trim()
}

export function sanitizeErrorMessage(raw: unknown): string {
  const message =
    raw instanceof Error
      ? raw.message
      : typeof raw === 'string'
        ? raw
        : 'Unknown email delivery error.'

  // Redact potential Resend/Bearer tokens before writing to DB logs.
  return message
    .replaceAll(/re_[A-Za-z0-9_-]{8,}/g, '[redacted-key]')
    .replaceAll(/Bearer\s+[A-Za-z0-9._-]+/gi, 'Bearer [redacted]')
    .slice(0, 500)
}

export function resolveCorsHeaders(requestOrigin: string | null, allowedOriginConfig = '*'): Record<string, string> {
  const trimmed = allowedOriginConfig.trim()
  let allowOrigin = '*'

  if (trimmed && trimmed !== '*') {
    const allowedList = trimmed
      .split(',')
      .map((entry) => entry.trim())
      .filter(Boolean)

    if (requestOrigin && allowedList.includes(requestOrigin)) {
      allowOrigin = requestOrigin
    } else if (allowedList.length > 0) {
      allowOrigin = allowedList[0]
    }
  }

  return {
    'Access-Control-Allow-Origin': allowOrigin,
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Vary': 'Origin',
  }
}

export function buildNotificationEmail(
  record: StoredMessageRecord,
  config: { notificationEmail: string; senderEmail: string },
): EmailPayload {
  const cleanSubject = sanitizeHeaderText(record.subject)
  const cleanName = sanitizeHeaderText(record.sender_name)
  const formattedTimestamp = record.created_at

  const text = [
    'New portfolio contact form submission',
    '-------------------------------------',
    `From: ${cleanName} <${record.email}>`,
    `Subject: ${cleanSubject}`,
    `Submitted At (UTC): ${formattedTimestamp}`,
    `Message ID: ${record.id}`,
    '',
    'Message:',
    record.message,
  ].join('\n')

  const html = [
    '<div style="font-family:Inter,Segoe UI,Arial,sans-serif;max-width:600px;margin:0 auto;padding:24px;background:#F7F4EE;color:#302F2B;border:1px solid #EAE3D8;border-radius:12px;">',
    '<p style="margin:0 0 8px;font-size:12px;letter-spacing:0.12em;text-transform:uppercase;color:#75604B;font-weight:700;">Portfolio Contact</p>',
    '<h2 style="margin:0 0 20px;font-family:Georgia,serif;font-size:24px;font-weight:500;color:#302F2B;">New message received</h2>',
    '<table style="width:100%;border-collapse:collapse;margin-bottom:20px;font-size:14px;">',
    `<tr><td style="padding:6px 0;color:#817B71;width:120px;"><strong>Sender</strong></td><td style="padding:6px 0;">${escapeHtml(cleanName)}</td></tr>`,
    `<tr><td style="padding:6px 0;color:#817B71;"><strong>Email</strong></td><td style="padding:6px 0;"><a href="mailto:${escapeHtml(record.email)}" style="color:#75604B;">${escapeHtml(record.email)}</a></td></tr>`,
    `<tr><td style="padding:6px 0;color:#817B71;"><strong>Subject</strong></td><td style="padding:6px 0;">${escapeHtml(cleanSubject)}</td></tr>`,
    `<tr><td style="padding:6px 0;color:#817B71;"><strong>Timestamp</strong></td><td style="padding:6px 0;">${escapeHtml(formattedTimestamp)}</td></tr>`,
    `<tr><td style="padding:6px 0;color:#817B71;"><strong>Message ID</strong></td><td style="padding:6px 0;font-family:monospace;font-size:12px;">${escapeHtml(record.id)}</td></tr>`,
    '</table>',
    '<div style="padding:16px;background:#FFFFFF;border:1px solid #C7B8A6;border-radius:8px;white-space:pre-wrap;line-height:1.6;font-size:14px;">',
    escapeHtml(record.message),
    '</div>',
    '<p style="margin:18px 0 0;font-size:12px;color:#817B71;">Reply directly to this email to respond to the sender.</p>',
    '</div>',
  ].join('')

  return {
    from: config.senderEmail,
    to: config.notificationEmail,
    replyTo: record.email,
    subject: `[Portfolio Contact] ${cleanSubject}`,
    html,
    text,
    idempotencyKey: `contact-msg-${record.id}`,
  }
}

export function createInMemoryBurstLimiter(windowMs: number, maxRequests: number) {
  const buckets = new Map<string, number[]>()
  return (key: string, nowMs: number): boolean => {
    const recent = (buckets.get(key) ?? []).filter((ts) => nowMs - ts < windowMs)
    if (recent.length >= maxRequests) {
      buckets.set(key, recent)
      return true
    }
    recent.push(nowMs)
    buckets.set(key, recent)
    return false
  }
}

function validatePayload(payload: Record<string, unknown>):
  | {
      ok: true
      data: {
        name: string
        email: string
        subject: string
        message: string
        idempotencyKey: string | null
      }
    }
  | { ok: false; status: number; message: string; fieldErrors?: Record<string, string> } {
  // Hidden honeypot field — automated bots often fill it.
  if (typeof payload.website === 'string' && payload.website.trim().length > 0) {
    return { ok: false, status: 400, message: 'Invalid submission.' }
  }

  const name = typeof payload.name === 'string' ? payload.name.trim() : ''
  const email = typeof payload.email === 'string' ? payload.email.trim() : ''
  const subject = typeof payload.subject === 'string' ? payload.subject.trim() : ''
  const message = typeof payload.message === 'string' ? payload.message.trim() : ''

  const rawKey = typeof payload.idempotencyKey === 'string' ? payload.idempotencyKey.trim() : ''
  let idempotencyKey: string | null = null
  if (rawKey.length > 0) {
    if (!IDEMPOTENCY_KEY_PATTERN.test(rawKey)) {
      return { ok: false, status: 422, message: 'Invalid request identifier.' }
    }
    idempotencyKey = rawKey
  }

  const fieldErrors: Record<string, string> = {}
  if (name.length < 2 || name.length > 80) {
    fieldErrors.name = 'Name must be between 2 and 80 characters.'
  }
  if (!email || email.length > 254 || !EMAIL_PATTERN.test(email)) {
    fieldErrors.email = 'Enter a valid email address.'
  }
  if (subject.length < 3 || subject.length > 120) {
    fieldErrors.subject = 'Subject must be between 3 and 120 characters.'
  }
  if (message.length < 20 || message.length > 2000) {
    fieldErrors.message = 'Message must be between 20 and 2,000 characters.'
  }

  if (Object.keys(fieldErrors).length > 0) {
    return {
      ok: false,
      status: 422,
      message: 'Please correct the highlighted fields and try again.',
      fieldErrors,
    }
  }

  return { ok: true, data: { name, email, subject, message, idempotencyKey } }
}

function buildConfirmationMessage(notificationStatus: NotificationStatus, duplicate: boolean): string {
  if (duplicate && notificationStatus === 'sent') {
    return 'Your message was already received and I have been notified.'
  }

  if (notificationStatus === 'sent') {
    return 'Thanks — your message has been saved and an email notification has been sent.'
  }

  return 'Your message has been saved safely. Email notification could not be sent right away, so I will review it from my dashboard.'
}

export function createContactRequestHandler(deps: ContactHandlerDeps) {
  const { store, sendEmail, hashIp, config } = deps
  const now = config.now ?? (() => Date.now())
  const rateLimitWindowMs = config.rateLimitWindowMs ?? DEFAULT_RATE_LIMIT_WINDOW_MS
  const rateLimitMax = config.rateLimitMaxPerWindow ?? DEFAULT_RATE_LIMIT_MAX
  const burstWindowMs = config.burstWindowMs ?? DEFAULT_BURST_WINDOW_MS
  const burstMax = config.burstMaxPerWindow ?? DEFAULT_BURST_MAX
  const isBurstLimited = createInMemoryBurstLimiter(burstWindowMs, burstMax)

  async function attemptNotification(record: StoredMessageRecord): Promise<NotificationStatus> {
    const nextAttempt = (record.notification_attempts ?? 0) + 1
    const notificationEmail = config.notificationEmail?.trim()
    const senderEmail = config.senderEmail?.trim()

    if (!notificationEmail || !senderEmail || !EMAIL_PATTERN.test(notificationEmail)) {
      try {
        await store.markNotificationFailed(
          record.id,
          nextAttempt,
          'Notification email secrets are not properly configured on the server.',
        )
      } catch {
        // Message is already persisted; never lose or fail the visitor response over tracking update errors.
      }
      return 'failed'
    }

    const emailPayload = buildNotificationEmail(record, { notificationEmail, senderEmail })

    let sendResult: EmailSendResult
    try {
      sendResult = await sendEmail(emailPayload)
    } catch (error) {
      sendResult = { ok: false, error: sanitizeErrorMessage(error) }
    }

    if (sendResult.ok) {
      try {
        await store.markNotificationSent(
          record.id,
          nextAttempt,
          sendResult.emailId,
          new Date(now()).toISOString(),
        )
      } catch {
        // Email was accepted by provider.
      }
      return 'sent'
    }

    try {
      await store.markNotificationFailed(record.id, nextAttempt, sanitizeErrorMessage(sendResult.error))
    } catch {
      // Message remains safely stored in PostgreSQL.
    }
    return 'failed'
  }

  return async function handleRequest(request: Request): Promise<Response> {
    const corsHeaders = resolveCorsHeaders(request.headers.get('origin'), config.allowedOrigin)
    const json = (body: Record<string, unknown>, status = 200) =>
      new Response(JSON.stringify(body), {
        status,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })

    if (request.method === 'OPTIONS') {
      return new Response('ok', { headers: corsHeaders })
    }

    if (request.method !== 'POST') {
      return json({ ok: false, message: 'Method not allowed.' }, 405)
    }

    const clientIp =
      request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
      request.headers.get('x-real-ip')?.trim() ||
      'unknown'

    if (isBurstLimited(clientIp, now())) {
      return json(
        { ok: false, message: 'Too many requests. Please wait a minute and try again.' },
        429,
      )
    }

    let rawPayload: unknown
    try {
      rawPayload = await request.json()
    } catch {
      return json({ ok: false, message: 'Invalid JSON request payload.' }, 400)
    }

    if (!rawPayload || typeof rawPayload !== 'object' || Array.isArray(rawPayload)) {
      return json({ ok: false, message: 'Invalid request payload.' }, 400)
    }

    // Explicitly ignore any browser-supplied recipient/sender email routing fields.
    const validated = validatePayload(rawPayload as Record<string, unknown>)
    if (!validated.ok) {
      return json(
        {
          ok: false,
          message: validated.message,
          ...(validated.fieldErrors ? { fieldErrors: validated.fieldErrors } : {}),
        },
        validated.status,
      )
    }

    const { name, email, subject, message, idempotencyKey } = validated.data

    // 1. Check for idempotent retry BEFORE creating a new row or sending duplicate email.
    if (idempotencyKey) {
      let existing: StoredMessageRecord | null = null
      try {
        existing = await store.findByIdempotencyKey(idempotencyKey)
      } catch {
        // Proceed conservatively; unique index still guards against duplicate inserts.
      }

      if (existing) {
        if (existing.notification_status === 'sent') {
          return json(
            {
              ok: true,
              status: 'confirmed',
              duplicate: true,
              messageId: existing.id,
              submittedAt: existing.created_at,
              notificationStatus: 'sent',
              message: buildConfirmationMessage('sent', true),
            },
            200,
          )
        }

        const retryStatus =
          existing.notification_status === 'pending' && existing.notification_attempts > 0
            ? 'pending'
            : await attemptNotification(existing)

        return json(
          {
            ok: true,
            status: 'confirmed',
            duplicate: true,
            messageId: existing.id,
            submittedAt: existing.created_at,
            notificationStatus: retryStatus,
            message: buildConfirmationMessage(retryStatus, true),
          },
          200,
        )
      }
    }

    // 2. Persistent DB-backed rate limit per hashed IP (survives cold starts).
    let ipHash: string | null = null
    if (clientIp !== 'unknown') {
      try {
        ipHash = await hashIp(clientIp)
      } catch {
        ipHash = null
      }
    }

    if (ipHash) {
      try {
        const sinceIso = new Date(now() - rateLimitWindowMs).toISOString()
        const recentCount = await store.countRecentByIpHash(ipHash, sinceIso)
        if (recentCount >= rateLimitMax) {
          return json(
            { ok: false, message: 'Too many messages sent recently. Please try again later.' },
            429,
          )
        }
      } catch {
        // Don't block legitimate contact submissions if rate-limit count fails transiently.
      }
    }

    // 3. Store message FIRST in Supabase PostgreSQL before attempting email delivery.
    const insertResult = await store.insertMessage({
      sender_name: name,
      email,
      subject,
      message,
      idempotency_key: idempotencyKey,
      sender_ip_hash: ipHash,
    })

    if (!insertResult.ok) {
      if (insertResult.conflict && idempotencyKey) {
        const raced = await store.findByIdempotencyKey(idempotencyKey).catch(() => null)
        if (raced) {
          const status = raced.notification_status
          return json(
            {
              ok: true,
              status: 'confirmed',
              duplicate: true,
              messageId: raced.id,
              submittedAt: raced.created_at,
              notificationStatus: status,
              message: buildConfirmationMessage(status, true),
            },
            200,
          )
        }
      }

      return json(
        { ok: false, message: 'Could not save your message right now. Please try again later.' },
        500,
      )
    }

    // 4. Attempt Resend email notification AFTER storage is guaranteed.
    const notificationStatus = await attemptNotification(insertResult.record)

    return json(
      {
        ok: true,
        status: 'confirmed',
        messageId: insertResult.record.id,
        submittedAt: insertResult.record.created_at,
        notificationStatus,
        message: buildConfirmationMessage(notificationStatus, false),
      },
      201,
    )
  }
}
