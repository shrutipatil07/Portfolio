/**
 * Centralized access to public Vite environment variables.
 * NEVER add service_role keys, database passwords, or private secrets here —
 * Vite embeds all VITE_* variables directly into the client bundle.
 */
function readPublicEnv(key: 'VITE_SUPABASE_URL' | 'VITE_SUPABASE_ANON_KEY' | 'VITE_CONTACT_ENDPOINT'): string | undefined {
  const raw = import.meta.env?.[key]
  if (typeof raw !== 'string') return undefined
  const trimmed = raw.trim()
  return trimmed.length > 0 ? trimmed : undefined
}

export function getPublicEnvConfig() {
  const supabaseUrl = readPublicEnv('VITE_SUPABASE_URL')
  const supabaseAnonKey = readPublicEnv('VITE_SUPABASE_ANON_KEY')
  const contactEndpoint = readPublicEnv('VITE_CONTACT_ENDPOINT')

  return {
    supabaseUrl,
    supabaseAnonKey,
    contactEndpoint,
  } as const
}
