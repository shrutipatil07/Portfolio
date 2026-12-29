import { AppError, normalizeError } from '../../lib/errors'
import type { ApiRequestOptions } from '../../types/api'

const DEFAULT_TIMEOUT_MS = 10_000

/**
 * Validates that an endpoint URL is either a relative path, localhost HTTP,
 * or HTTPS — blocking unsafe schemes like javascript: or plain HTTP in prod.
 */
export function isSafeEndpointUrl(rawUrl: string): boolean {
  const url = rawUrl.trim()
  if (!url) return false
  if (url.startsWith('/') && !url.startsWith('//')) return true

  try {
    const parsed = new URL(url)
    if (parsed.protocol === 'https:') return true
    if (
      parsed.protocol === 'http:' &&
      (parsed.hostname === 'localhost' || parsed.hostname === '127.0.0.1')
    ) {
      return true
    }
    return false
  } catch {
    return false
  }
}

function mapHttpStatusError(status: number): AppError {
  if (status === 400 || status === 422) {
    return new AppError(
      'VALIDATION_ERROR',
      'Some details could not be accepted. Please review your input and try again.',
      { status },
    )
  }

  if (status === 401 || status === 403) {
    return new AppError(
      'REQUEST_FAILED',
      'This request is not authorized right now. Please try again later.',
      { status },
    )
  }

  if (status === 404) {
    return new AppError('NOT_FOUND', 'The requested resource could not be found.', { status })
  }

  if (status === 429) {
    return new AppError(
      'REQUEST_FAILED',
      'Too many requests were sent. Please wait a moment and try again.',
      { status },
    )
  }

  return new AppError(
    'REQUEST_FAILED',
    'The server could not complete this request right now. Please try again later.',
    { status },
  )
}

function createTimeoutSignal(timeoutMs: number, externalSignal?: AbortSignal): {
  signal: AbortSignal
  didTimeout: () => boolean
  cleanup: () => void
} {
  const controller = new AbortController()
  let timedOut = false

  const onExternalAbort = () => controller.abort()
  if (externalSignal) {
    if (externalSignal.aborted) {
      controller.abort()
    } else {
      externalSignal.addEventListener('abort', onExternalAbort, { once: true })
    }
  }

  const timerId = setTimeout(() => {
    timedOut = true
    controller.abort()
  }, timeoutMs)

  return {
    signal: controller.signal,
    didTimeout: () => timedOut,
    cleanup: () => {
      clearTimeout(timerId)
      externalSignal?.removeEventListener('abort', onExternalAbort)
    },
  }
}

/**
 * Shared HTTP transport helper with safe URL checks, timeouts,
 * empty-response handling, and normalized user-facing errors.
 */
export async function requestJson<T>(
  url: string,
  options: ApiRequestOptions = {},
): Promise<T | null> {
  if (!isSafeEndpointUrl(url)) {
    throw new AppError(
      'CONFIGURATION_ERROR',
      'The service endpoint is not configured with a valid URL.',
    )
  }

  const {
    method = 'GET',
    headers = {},
    body,
    timeoutMs = DEFAULT_TIMEOUT_MS,
    expectJson = true,
    signal: externalSignal,
  } = options

  const timeout = createTimeoutSignal(timeoutMs, externalSignal)

  try {
    const response = await fetch(url, {
      method,
      headers: {
        Accept: 'application/json',
        ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
        ...headers,
      },
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal: timeout.signal,
    })

    if (!response.ok) {
      throw mapHttpStatusError(response.status)
    }

    if (response.status === 204 || !expectJson) {
      return null
    }

    const rawText = await response.text()
    if (!rawText.trim()) {
      throw new AppError('EMPTY_RESPONSE', 'The server returned an empty response.', {
        status: response.status,
      })
    }

    try {
      return JSON.parse(rawText) as T
    } catch (cause) {
      throw new AppError(
        'REQUEST_FAILED',
        'Received an unexpected response format from the server.',
        { status: response.status, cause },
      )
    }
  } catch (error) {
    if (timeout.didTimeout()) {
      throw new AppError(
        'TIMEOUT_ERROR',
        'The request timed out. Please check your connection and try again.',
        { cause: error },
      )
    }
    throw normalizeError(error)
  } finally {
    timeout.cleanup()
  }
}
