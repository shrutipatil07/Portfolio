import { normalizeError } from '../lib/errors'
import { SUPABASE_TABLES, getSupabaseClient, mapSupabaseError } from '../lib/supabase/client'
import { mapExperienceRow } from '../lib/supabase/mappers'
import type { RequestOptions } from '../types/api'
import type { ExperienceWithCertificationsRow } from '../types/database'
import type { Experience } from '../types/experience'

/**
 * Fetches experience records along with their linked `experience_certifications`.
 * Returns `[]` cleanly when the table has no rows.
 */
export async function getExperience(options: RequestOptions = {}): Promise<readonly Experience[]> {
  try {
    const client = getSupabaseClient()
    let query = client
      .from(SUPABASE_TABLES.experience)
      .select('*, experience_certifications(*)')
      .order('display_order', { ascending: true })
      .order('start_date', { ascending: false })

    if (options.signal) query = query.abortSignal(options.signal)

    const { data, error } = await query
    if (error) {
      throw mapSupabaseError(error, 'Unable to load experience records right now.')
    }

    return ((data ?? []) as ExperienceWithCertificationsRow[]).map(mapExperienceRow)
  } catch (error) {
    throw normalizeError(error, 'Unable to load experience records right now.')
  }
}
