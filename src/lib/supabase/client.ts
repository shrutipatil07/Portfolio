import { createClient, type SupabaseClient } from '@supabase/supabase-js'
import type { Database } from '../../types/database'
import { getPublicEnvConfig } from '../env'
import { AppError, isAppError } from '../errors'

/**
 * Supabase table and Storage bucket names matching supabase/migrations/*.sql.
 * Keep identifiers centralized so service implementations stay aligned with SQL.
 */
export const SUPABASE_TABLES = {
  siteAdmins: 'site_admins',
  profiles: 'profiles',
  projects: 'projects',
  skills: 'skills',
  education: 'education',
  experience: 'experience',
  experienceCertifications: 'experience_certifications',
  messages: 'messages',
} as const

export const SUPABASE_BUCKETS = {
  profileImages: 'profile-images',
  projectImages: 'project-images',
  resume: 'resume',
} as const

export type SupabaseBucket = (typeof SUPABASE_BUCKETS)[keyof typeof SUPABASE_BUCKETS]

export type SupabaseClientConfig = {
  url: string
  anonKey: string
  isConfigured: boolean
}

let cachedClient: SupabaseClient<Database> | null = null
let cachedKey = ''

export function getSupabaseConfig(): SupabaseClientConfig {
  const { supabaseUrl = '', supabaseAnonKey = '' } = getPublicEnvConfig()
  const hasValidUrl =
    supabaseUrl.startsWith('https://') ||
    supabaseUrl.startsWith('http://localhost') ||
    supabaseUrl.startsWith('http://127.0.0.1')

  return {
    url: supabaseUrl,
    anonKey: supabaseAnonKey,
    isConfigured: Boolean(hasValidUrl && supabaseAnonKey),
  }
}

export function isSupabaseConfigured(): boolean {
  return getSupabaseConfig().isConfigured
}

/**
 * Returns a singleton typed browser Supabase client configured ONLY with the
 * public anon/publishable key. Never pass a service_role or secret key here.
 */
export function getSupabaseClient(): SupabaseClient<Database> {
  const config = getSupabaseConfig()
  if (!config.isConfigured) {
    throw new AppError(
      'CONFIGURATION_ERROR',
      'Supabase is not configured yet. Please add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to .env.local.',
    )
  }

  const cacheKey = `${config.url}::${config.anonKey}`
  if (!cachedClient || cachedKey !== cacheKey) {
    cachedClient = createClient<Database>(config.url, config.anonKey, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
        detectSessionInUrl: false,
      },
    })
    cachedKey = cacheKey
  }

  return cachedClient
}

/**
 * Resolves a stored media reference to a browser-safe URL:
 * - Full https:// URLs and relative / paths are returned unchanged.
 * - Bare Storage object paths are resolved via the public bucket URL.
 */
export function resolveStoragePublicUrl(
  bucket: SupabaseBucket,
  pathOrUrl: string | null | undefined,
): string | null {
  if (!pathOrUrl) return null
  const trimmed = pathOrUrl.trim()
  if (!trimmed) return null

  if (trimmed.startsWith('https://') || (trimmed.startsWith('/') && !trimmed.startsWith('//'))) {
    return trimmed
  }

  if (/^[a-zA-Z][a-zA-Z\d+\-.]*:/.test(trimmed)) {
    return null
  }

  if (!isSupabaseConfigured()) {
    return null
  }

  const normalizedPath = trimmed.replace(/^\/+/, '')
  const { data } = getSupabaseClient().storage.from(bucket).getPublicUrl(normalizedPath)
  return data.publicUrl || null
}

/**
 * Maps PostgREST / Supabase error objects into safe AppError messages
 * without exposing SQL details, table internals, or credentials.
 */
export function mapSupabaseError(
  error: { code?: string; message?: string; status?: number },
  fallbackMessage = 'Unable to load this information from the server right now.',
): AppError {
  const code = error.code ?? ''

  if (code === '23514' || code === '22P02') {
    return new AppError(
      'VALIDATION_ERROR',
      'Some submitted values did not pass validation. Please review your input and try again.',
      { cause: error },
    )
  }

  if (code === '42501') {
    return new AppError(
      'REQUEST_FAILED',
      'This action is not permitted by database access policies.',
      { status: 403, cause: error },
    )
  }

  if (code === 'PGRST116') {
    return new AppError('NOT_FOUND', 'The requested record could not be found.', {
      status: 404,
      cause: error,
    })
  }

  if (error.message && /failed to fetch|networkerror/i.test(error.message)) {
    return new AppError(
      'NETWORK_ERROR',
      'Unable to reach the database right now. Please check your internet connection and try again.',
      { cause: error },
    )
  }

  return new AppError('REQUEST_FAILED', fallbackMessage, {
    status: error.status,
    cause: error,
  })
}

/**
 * Lightweight connectivity check against a public table (`projects`).
 */
export async function checkSupabaseConnection(signal?: AbortSignal): Promise<{ ok: boolean }> {
  try {
    const client = getSupabaseClient()
    let query = client.from(SUPABASE_TABLES.projects).select('id').limit(1)
    if (signal) query = query.abortSignal(signal)
    const { error } = await query
    if (error) throw mapSupabaseError(error, 'Could not verify the Supabase connection.')
    return { ok: true }
  } catch (error) {
    if (isAppError(error)) throw error
    throw new AppError(
      'NETWORK_ERROR',
      'Unable to verify the Supabase connection. Please check your environment settings.',
      { cause: error },
    )
  }
}
