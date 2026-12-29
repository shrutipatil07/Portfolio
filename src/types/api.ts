export type AppErrorCode =
  | 'VALIDATION_ERROR'
  | 'CONFIGURATION_ERROR'
  | 'NETWORK_ERROR'
  | 'TIMEOUT_ERROR'
  | 'ABORTED'
  | 'NOT_FOUND'
  | 'EMPTY_RESPONSE'
  | 'REQUEST_FAILED'
  | 'UNEXPECTED_ERROR'

export type RequestOptions = {
  signal?: AbortSignal
}

export type ApiRequestOptions = RequestOptions & {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'
  headers?: Record<string, string>
  body?: unknown
  timeoutMs?: number
  expectJson?: boolean
}
