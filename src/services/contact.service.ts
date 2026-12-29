import { getPublicEnvConfig } from '../lib/env'
import { AppError, normalizeError } from '../lib/errors'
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
}

export function isContactDeliveryConfigured(endpointOverride?: string): boolean {
  const endpoint = endpointOverride ?? getPublicEnvConfig().contactEndpoint
  return Boolean(endpoint && isSafeEndpointUrl(endpoint))
}

/**
 * Validates and submits a contact message to a configured HTTP endpoint.
 * NEVER fabricates a success result: only returns `status: 'confirmed'` when
 * the backend responds with HTTP 2xx (and explicit confirmation when JSON is returned).
 *
 * Phase 3/4 replacement seam: swap the transport below to insert into
 * `SUPABASE_TABLES.contactMessages` (via Supabase Edge Function or RLS insert policy).
 */
export async function submitContactMessage(
  message: ContactMessage,
  options: SubmitContactOptions = {},
): Promise<ContactSubmissionResult> {
  const validation = validateContactInput(message)
  if (!validation.success) {
    throw new AppError(
      'VALIDATION_ERROR',
      'Please correct the highlighted fields before sending your message.',
      { fieldErrors: validation.fieldErrors },
    )
  }

  const endpoint = (options.endpointOverride ?? getPublicEnvConfig().contactEndpoint)?.trim()
  if (!endpoint) {
    throw new AppError(
      'CONFIGURATION_ERROR',
      'Contact delivery is not configured yet. Please use the GitHub or LinkedIn links in the meantime.',
    )
  }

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

    // Require explicit confirmation when a JSON response payload is returned.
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

    return {
      status: 'confirmed',
      submittedAt: response?.submittedAt ?? new Date().toISOString(),
      message: response?.message ?? 'Thanks — your message has been received.',
    }
  } catch (error) {
    throw normalizeError(
      error,
      'Your message could not be sent right now. Please try again later.',
    )
  }
}
