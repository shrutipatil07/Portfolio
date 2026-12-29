import { AppError } from '../errors'
import { getPublicEnvConfig } from '../env'

/**
 * Planned Supabase tables and Storage buckets for Phase 3/4 integration.
 * Keep schema names centralized so service implementations stay consistent.
 */
export const SUPABASE_TABLES = {
  profiles: 'profiles',
  projects: 'projects',
  skills: 'skills',
  education: 'education',
  experience: 'experience',
  contactMessages: 'contact_messages',
} as const

export const SUPABASE_BUCKETS = {
  profileMedia: 'profile-media',
  projectImages: 'project-images',
  documents: 'documents',
} as const

export type SupabaseClientConfig = {
  url: string
  anonKey: string
  isConfigured: boolean
}

export function getSupabaseConfig(): SupabaseClientConfig {
  const { supabaseUrl = '', supabaseAnonKey = '' } = getPublicEnvConfig()
  const hasHttpsUrl = supabaseUrl.startsWith('https://')

  return {
    url: supabaseUrl,
    anonKey: supabaseAnonKey,
    isConfigured: Boolean(hasHttpsUrl && supabaseAnonKey),
  }
}

export function isSupabaseConfigured(): boolean {
  return getSupabaseConfig().isConfigured
}

/**
 * Dedicated Phase 3/4 entry point for initializing the browser Supabase client
 * using ONLY the public anon key (protected by PostgreSQL Row Level Security).
 *
 * Intentionally uninitialized in Phase 2 — no fake connection is fabricated.
 * Replace this body once `@supabase/supabase-js` is installed and migrations/RLS
 * are deployed in Phase 3/4.
 */
export function getSupabaseClient(): never {
  if (!isSupabaseConfigured()) {
    throw new AppError(
      'CONFIGURATION_ERROR',
      'Supabase is not configured yet. Please complete database setup in a later phase.',
    )
  }

  throw new AppError(
    'CONFIGURATION_ERROR',
    'Supabase client initialization is deferred until @supabase/supabase-js is installed in Phase 3/4.',
  )
}
