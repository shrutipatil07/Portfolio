/**
 * Centralized access to public Vite environment variables.
 *
 * IMPORTANT: Each `import.meta.env.VITE_*` MUST be referenced statically
 * (no dynamic `import.meta.env[key]` lookup) so Vite replaces them cleanly
 * during production builds (`vite build` / Vercel).
 *
 * NEVER add service_role keys, database passwords, or private secrets here —
 * Vite embeds all VITE_* variables directly into the client bundle.
 */
function normalizeEnvValue(raw: unknown): string | undefined {
  if (typeof raw !== 'string') return undefined
  const trimmed = raw.trim()
  return trimmed.length > 0 ? trimmed : undefined
}

export function getPublicEnvConfig() {
  return {
    supabaseUrl: normalizeEnvValue(import.meta.env.VITE_SUPABASE_URL),
    supabaseAnonKey: normalizeEnvValue(import.meta.env.VITE_SUPABASE_ANON_KEY),
    contactEndpoint: normalizeEnvValue(import.meta.env.VITE_CONTACT_ENDPOINT),
  } as const
}
