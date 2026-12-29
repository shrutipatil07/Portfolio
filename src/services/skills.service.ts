import { normalizeError } from '../lib/errors'
import { SUPABASE_TABLES, getSupabaseClient, mapSupabaseError } from '../lib/supabase/client'
import { mapSkillRows } from '../lib/supabase/mappers'
import type { RequestOptions } from '../types/api'
import type { SkillCategory } from '../types/skill'

/**
 * Fetches all rows from `public.skills` and groups them by `category`.
 * Returns `[]` cleanly when the table has no rows.
 */
export async function getSkills(options: RequestOptions = {}): Promise<readonly SkillCategory[]> {
  try {
    const client = getSupabaseClient()
    let query = client
      .from(SUPABASE_TABLES.skills)
      .select('*')
      .order('display_order', { ascending: true })

    if (options.signal) query = query.abortSignal(options.signal)

    const { data, error } = await query
    if (error) {
      throw mapSupabaseError(error, 'Unable to load skills right now.')
    }

    return mapSkillRows(data ?? [])
  } catch (error) {
    throw normalizeError(error, 'Unable to load skills right now.')
  }
}
