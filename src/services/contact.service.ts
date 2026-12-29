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
import type { ContactMessage, ContactSubmissionResult } from '../types/message'
import { isSafeEndpointUrl, requestJson } from './api/client'

type ContactApiPayload = {
  ok?: boolean
  received?: boolean
  status?: string
  submittedAt?: string
  message?: string
}

export type SubmitContactOptions = RequestOptions & {
  endpointOverride?: string
  /** Hidden honeypot field — real visitors always leave this blank. */
  honeypot?: string
}

const SUBMIT_COOLDOWN_MS = 15_000
let lastConfirmedSubmitAt = 0

/** Helper exported for tests so cooldown state stays isolated. */
export function resetContactCooldown(): void {
  lastConfirmedSubmitAt = 0
}

export function isContactDeliveryConfigured(endpointOverride?: string): boolean {
  const endpoint = endpointOverride ?? getPublicEnvConfig().contactEndpoint
  if (endpoint && isSafeEndpointUrl(endpoint)) return true
  return isSupabaseConfigured()
}

/**
 * Validates and submits a contact message to either:
 *   1. An explicit HTTP/Edge Function endpoint (`VITE_CONTACT_ENDPOINT` / override), or
 *   2. Directly into Supabase `public.messages` (INSERT-only under RLS; NO `.select()`).
 *
 * Returns `status: 'confirmed'` ONLY after the backend confirms the insert.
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

  // Preferred server-side path when an Edge Function or HTTPS endpoint is configured.
  if (endpoint) {
    if (!isSafeEndpointUrl(endpoint)) {
      throw new AppError(
        'CONFIGURATION_ERROR',
        'Contact delivery endpoint is invalid. Please try another contact method.',
      )
    }

    try {
      const response = await requestJson<ContactApiPayload>(endpoint, {
        method: 'POST',
        body: validation.data,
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
      lastConfirmedSubmitAt = Date.now()
      return {
        status: 'confirmed',
        submittedAt,
        message: response?.message ?? 'Thanks — your message has been received.',
      }
    } catch (error) {
      throw normalizeError(
        error,
        'Your message could not be sent right now. Please try again later.',
      )
    }
  }

  // Direct Supabase INSERT (requires Phase 3 RLS policy: anon INSERT only, no SELECT).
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
      message: 'Thanks — your message has been sent and saved.',
    }
  } catch (error) {
    throw normalizeError(
      error,
      'Your message could not be sent right now. Please try again later.',
    )
  }
}
