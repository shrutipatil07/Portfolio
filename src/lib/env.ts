/**
 * Centralized access to public Vite environment variables.
 *
 * IMPORTANT: Each `import.meta.env.*` MUST be referenced statically
 * (no dynamic `import.meta.env[key]` lookup) so Vite replaces them cleanly
 * during production builds (`vite build` / Vercel).
 *
 * Supports both standard Vite names (`VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`)
 * and Supabase's default dashboard/Vercel integration names
 * (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`).
 *
 * NEVER add service_role keys, database passwords, or private secrets here —
 * Vite embeds all exposed variables directly into the client bundle.
 */
function normalizeEnvValue(raw: unknown): string | undefined {
  if (typeof raw !== 'string') return undefined
  const trimmed = raw.trim()
  return trimmed.length > 0 ? trimmed : undefined
}

export function getPublicEnvConfig() {
  return {
    supabaseUrl:
      normalizeEnvValue(import.meta.env.VITE_SUPABASE_URL) ??
      normalizeEnvValue(import.meta.env.NEXT_PUBLIC_SUPABASE_URL),
    supabaseAnonKey:
      normalizeEnvValue(import.meta.env.VITE_SUPABASE_ANON_KEY) ??
      normalizeEnvValue(import.meta.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY),
    contactEndpoint: normalizeEnvValue(import.meta.env.VITE_CONTACT_ENDPOINT),
  } as const
}
