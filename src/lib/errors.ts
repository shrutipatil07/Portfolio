import type { AppErrorCode } from '../types/api'

const DEFAULT_FALLBACK_MESSAGE =
  'Something went wrong while loading this information. Please try again shortly.'

export type AppErrorOptions = {
  status?: number
  fieldErrors?: Record<string, string>
  cause?: unknown
}

/**
 * Structured application error carrying a safe, user-facing message.
 * Internal causes are kept off user-facing strings to avoid leaking details.
 */
export class AppError extends Error {
  readonly code: AppErrorCode
  readonly userMessage: string
  readonly status?: number
  readonly fieldErrors?: Record<string, string>
  override readonly cause?: unknown

  constructor(code: AppErrorCode, userMessage: string, options: AppErrorOptions = {}) {
    super(userMessage)
    this.name = 'AppError'
    this.code = code
    this.userMessage = userMessage
    this.status = options.status
    this.fieldErrors = options.fieldErrors
    this.cause = options.cause
  }
}

export function isAppError(error: unknown): error is AppError {
  return error instanceof AppError
}

export function isAbortError(error: unknown): boolean {
  if (isAppError(error) && error.code === 'ABORTED') return true
  return (
    (typeof DOMException !== 'undefined' && error instanceof DOMException && error.name === 'AbortError') ||
    (error instanceof Error && error.name === 'AbortError')
  )
}

export function normalizeError(
  error: unknown,
  fallbackMessage: string = DEFAULT_FALLBACK_MESSAGE,
): AppError {
  if (isAppError(error)) return error

  if (isAbortError(error)) {
    return new AppError('ABORTED', 'The request was cancelled.', { cause: error })
  }

  if (
    error instanceof Error &&
    (error.name === 'TimeoutError' || error.message.toLowerCase().includes('timed out'))
  ) {
    return new AppError(
      'TIMEOUT_ERROR',
      'The request timed out. Please check your connection and try again.',
      { cause: error },
    )
  }

  if (error instanceof TypeError) {
    return new AppError(
      'NETWORK_ERROR',
      'Unable to reach the server. Please check your internet connection and try again.',
      { cause: error },
    )
  }

  return new AppError('UNEXPECTED_ERROR', fallbackMessage, { cause: error })
}

export function toUserErrorMessage(
  error: unknown,
  fallbackMessage: string = DEFAULT_FALLBACK_MESSAGE,
): string {
  const normalized = normalizeError(error, fallbackMessage)
  return normalized.userMessage
}

export function assertNonEmpty<T>(
  value: T | null | undefined,
  message = 'No data was returned by the server.',
): T {
  if (value === null || value === undefined) {
    throw new AppError('EMPTY_RESPONSE', message)
  }

  return value
}
