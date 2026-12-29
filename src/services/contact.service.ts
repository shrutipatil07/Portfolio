import { getPublicEnvConfig } from '../lib/env'
import { AppError, normalizeError } from '../lib/errors'
import {
  SUPABASE_TABLES,
  getSupabaseClient,
  isSupabaseConfigured,
  mapSupabaseError,
} from '../lib/supabase/client'
import { mapContactToInsert } from '../lib/supabase/mappers'
import { validateContactInput } from '../lib/validations/contact.schema'
import type { RequestOptions } from '../types/api'
import type {
  ContactMessage,
  ContactSubmissionResult,
  NotificationDeliveryStatus,
} from '../types/message'
import { isSafeEndpointUrl, requestJson } from './api/client'

type ContactApiPayload = {
  ok?: boolean
  received?: boolean
  status?: string
  duplicate?: boolean
  messageId?: string
  notificationStatus?: NotificationDeliveryStatus
  submittedAt?: string
  message?: string
}

export type SubmitContactOptions = RequestOptions & {
  endpointOverride?: string
  /** Hidden honeypot field — real visitors always leave this blank. */
  honeypot?: string
  /** Client-generated idempotency key to prevent duplicate storage/email on retry. */
  idempotencyKey?: string
}

const SUBMIT_COOLDOWN_MS = 15_000
let lastConfirmedSubmitAt = 0

/** Helper exported for tests so cooldown state stays isolated. */
export function resetContactCooldown(): void {
  lastConfirmedSubmitAt = 0
}

export function createIdempotencyKey(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID()
  }

  return `msg-${Date.now()}-${Math.random().toString(36).slice(2, 12)}`
}

export function isContactDeliveryConfigured(endpointOverride?: string): boolean {
  const endpoint = endpointOverride ?? getPublicEnvConfig().contactEndpoint
  if (endpoint && isSafeEndpointUrl(endpoint)) return true
  return isSupabaseConfigured()
}

export function isEmailNotificationEndpointConfigured(endpointOverride?: string): boolean {
  const endpoint = endpointOverride ?? getPublicEnvConfig().contactEndpoint
  return Boolean(endpoint && isSafeEndpointUrl(endpoint))
}

/**
 * Validates and submits a contact message to either:
 *   1. The trusted Supabase Edge Function (`VITE_CONTACT_ENDPOINT` / override), which
 *      validates, rate-limits, stores in `public.messages` FIRST, and emails via Resend.
 *   2. Direct Supabase `public.messages` INSERT (fallback when Edge Function URL is not set;
 *      no email notification is claimed in this mode).
 *
 * Never trusts or sends a recipient email address from the browser.
 * Returns `status: 'confirmed'` ONLY after backend storage is confirmed.
 */
export async function submitContactMessage(
  message: ContactMessage,
  options: SubmitContactOptions = {},
): Promise<ContactSubmissionResult> {
  // Silent honeypot guard against automated spam bots.
  if (options.honeypot && options.honeypot.trim().length > 0) {
    throw new AppError(
      'VALIDATION_ERROR',
      'Unable to submit your message right now. Please try again later.',
    )
  }

  const now = Date.now()
  if (lastConfirmedSubmitAt > 0 && now - lastConfirmedSubmitAt < SUBMIT_COOLDOWN_MS) {
    const remainingSeconds = Math.ceil((SUBMIT_COOLDOWN_MS - (now - lastConfirmedSubmitAt)) / 1000)
    throw new AppError(
      'REQUEST_FAILED',
      `Please wait ${remainingSeconds} seconds before sending another message.`,
    )
  }

  const validation = validateContactInput(message)
  if (!validation.success) {
    throw new AppError(
      'VALIDATION_ERROR',
      'Please correct the highlighted fields before sending your message.',
      { fieldErrors: validation.fieldErrors },
    )
  }

  const endpoint = (options.endpointOverride ?? getPublicEnvConfig().contactEndpoint)?.trim()

  // Preferred server-side Edge Function path (stores in DB + sends Resend notification).
  if (endpoint) {
    if (!isSafeEndpointUrl(endpoint)) {
      throw new AppError(
        'CONFIGURATION_ERROR',
        'Contact delivery endpoint is invalid. Please try another contact method.',
      )
    }

    const idempotencyKey = options.idempotencyKey?.trim() || createIdempotencyKey()

    try {
      const response = await requestJson<ContactApiPayload>(endpoint, {
        method: 'POST',
        body: {
          ...validation.data,
          website: options.honeypot ?? '',
          idempotencyKey,
        },
        signal: options.signal,
      })

      if (response !== null) {
        const confirmed =
          response.ok === true ||
          response.received === true ||
          response.status === 'confirmed' ||
          response.status === 'ok'

        if (!confirmed) {
          throw new AppError(
            'REQUEST_FAILED',
            'Your message could not be confirmed by the server. Please try again later.',
          )
        }
      }

      const submittedAt = response?.submittedAt ?? new Date().toISOString()
      const notificationStatus = response?.notificationStatus
      lastConfirmedSubmitAt = Date.now()

      return {
        status: 'confirmed',
        submittedAt,
        messageId: response?.messageId,
        notificationStatus,
        duplicate: response?.duplicate === true,
        message:
          response?.message ??
          (notificationStatus === 'sent'
            ? 'Thanks — your message has been saved and an email notification has been sent.'
            : 'Your message has been saved safely.'),
      }
    } catch (error) {
      throw normalizeError(
        error,
        'Your message could not be sent right now. Please try again later.',
      )
    }
  }

  // Fallback direct Supabase INSERT (stores message only; email notification is not triggered).
  if (!isSupabaseConfigured()) {
    throw new AppError(
      'CONFIGURATION_ERROR',
      'Contact delivery is not configured yet. Please add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to .env.local.',
    )
  }

  try {
    const client = getSupabaseClient()
    let query = client.from(SUPABASE_TABLES.messages).insert(mapContactToInsert(validation.data))
    if (options.signal) query = query.abortSignal(options.signal)

    const { error } = await query
    if (error) {
      throw mapSupabaseError(
        error,
        'Your message could not be saved right now. Please try again later.',
      )
    }

    lastConfirmedSubmitAt = Date.now()
    return {
      status: 'confirmed',
      submittedAt: new Date().toISOString(),
      notificationStatus: 'skipped',
      message:
        'Your message has been saved safely. Email notifications are not enabled on this deployment yet, so I will review it in my dashboard.',
    }
  } catch (error) {
    throw normalizeError(
      error,
      'Your message could not be sent right now. Please try again later.',
    )
  }
}
