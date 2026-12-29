// Supabase Edge Function: submit-contact
//
// Flow:
//   React Contact Form
//     -> submit-contact Edge Function
//     -> Validate & spam-check (honeypot + burst & DB IP-hash rate limit + idempotency key)
//     -> Store message in public.messages FIRST (status = 'pending')
//     -> Send email notification via Resend to CONTACT_NOTIFICATION_EMAIL
//     -> Update notification tracking columns ('sent' or 'failed' with sanitized error)
//     -> Return honest status to visitor (never loses stored message if email fails)
//
// Required server-side secrets (set via Supabase CLI or Dashboard — NEVER in frontend/Git):
//   supabase secrets set CONTACT_NOTIFICATION_EMAIL=<your-gmail-address>
//   supabase secrets set RESEND_API_KEY=<your-resend-api-key>
//   supabase secrets set VERIFIED_SENDER_EMAIL=<verified-sender-address>
//   supabase secrets set ALLOWED_ORIGIN=https://<your-vercel-domain>
//
// Deploy later (after approval):
//   supabase functions deploy submit-contact --no-verify-jwt

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'
import {
  createContactRequestHandler,
  sanitizeErrorMessage,
  type EmailPayload,
  type EmailSendResult,
  type MessageStore,
  type StoredMessageRecord,
} from './handler.ts'

async function sha256Hex(value: string): Promise<string | null> {
  const data = new TextEncoder().encode(value)
  const digest = await crypto.subtle.digest('SHA-256', data)
  return Array.from(new Uint8Array(digest))
    .map((byte) => byte.toString(16).padStart(2, '0'))
    .join('')
}

function createResendSender(apiKey: string | undefined) {
  return async (payload: EmailPayload): Promise<EmailSendResult> => {
    if (!apiKey) {
      return { ok: false, error: 'RESEND_API_KEY is not configured.' }
    }

    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
        'Idempotency-Key': payload.idempotencyKey,
      },
      body: JSON.stringify({
        from: payload.from,
        to: [payload.to],
        reply_to: payload.replyTo,
        subject: payload.subject,
        html: payload.html,
        text: payload.text,
      }),
    })

    const rawText = await response.text()
    let parsed: { id?: string; message?: string; name?: string } | null = null
    try {
      parsed = rawText ? (JSON.parse(rawText) as { id?: string; message?: string; name?: string }) : null
    } catch {
      parsed = null
    }

    if (!response.ok) {
      const detail = parsed?.message || parsed?.name || `Resend returned HTTP ${response.status}`
      return { ok: false, error: sanitizeErrorMessage(detail) }
    }

    return { ok: true, emailId: parsed?.id ?? null }
  }
}

function createSupabaseMessageStore(): MessageStore {
  const supabaseUrl = Deno.env.get('SUPABASE_URL')
  // Server-side runtime secret automatically injected by Supabase Edge Functions.
  const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')

  if (!supabaseUrl || !serviceRoleKey) {
    throw new Error('SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY is unavailable in Edge Function runtime.')
  }

  const supabase = createClient(supabaseUrl, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  })

  const selectColumns =
    'id, sender_name, email, subject, message, created_at, notification_status, notification_attempts'

  return {
    async findByIdempotencyKey(key: string): Promise<StoredMessageRecord | null> {
      const { data, error } = await supabase
        .from('messages')
        .select(selectColumns)
        .eq('idempotency_key', key)
        .maybeSingle()

      if (error) throw new Error(error.message)
      return (data as StoredMessageRecord | null) ?? null
    },

    async countRecentByIpHash(ipHash: string, sinceIso: string): Promise<number> {
      const { count, error } = await supabase
        .from('messages')
        .select('id', { count: 'exact', head: true })
        .eq('sender_ip_hash', ipHash)
        .gte('created_at', sinceIso)

      if (error) throw new Error(error.message)
      return count ?? 0
    },

    async insertMessage(record) {
      const { data, error } = await supabase
        .from('messages')
        .insert({
          sender_name: record.sender_name,
          email: record.email,
          subject: record.subject,
          message: record.message,
          idempotency_key: record.idempotency_key,
          sender_ip_hash: record.sender_ip_hash,
          notification_status: 'pending',
          notification_attempts: 0,
        })
        .select(selectColumns)
        .single()

      if (error) {
        if (error.code === '23505') {
          return { ok: false, conflict: true }
        }
        return { ok: false, conflict: false, error: sanitizeErrorMessage(error.message) }
      }

      return { ok: true, record: data as StoredMessageRecord }
    },

    async markNotificationSent(id, attempts, emailId, notifiedAtIso) {
      await supabase
        .from('messages')
        .update({
          notification_status: 'sent',
          notification_attempts: attempts,
          resend_email_id: emailId,
          notified_at: notifiedAtIso,
          notification_error: null,
        })
        .eq('id', id)
    },

    async markNotificationFailed(id, attempts, sanitizedError) {
      await supabase
        .from('messages')
        .update({
          notification_status: 'failed',
          notification_attempts: attempts,
          notification_error: sanitizeErrorMessage(sanitizedError),
        })
        .eq('id', id)
    },
  }
}

const handler = createContactRequestHandler({
  store: createSupabaseMessageStore(),
  sendEmail: createResendSender(Deno.env.get('RESEND_API_KEY')),
  hashIp: sha256Hex,
  config: {
    notificationEmail: Deno.env.get('CONTACT_NOTIFICATION_EMAIL'),
    senderEmail: Deno.env.get('VERIFIED_SENDER_EMAIL'),
    allowedOrigin: Deno.env.get('ALLOWED_ORIGIN') ?? '*',
  },
})

Deno.serve(handler)
