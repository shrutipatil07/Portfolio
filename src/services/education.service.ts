import { normalizeError } from '../lib/errors'
import { SUPABASE_TABLES, getSupabaseClient, mapSupabaseError } from '../lib/supabase/client'
import { mapEducationRow } from '../lib/supabase/mappers'
import type { RequestOptions } from '../types/api'
import type { Education } from '../types/education'

/**
 * Fetches education records ordered by `display_order ASC, start_date DESC`.
 * Returns `[]` cleanly when the table has no rows.
 */
export async function getEducation(options: RequestOptions = {}): Promise<readonly Education[]> {
  try {
    const client = getSupabaseClient()
    let query = client
      .from(SUPABASE_TABLES.education)
      .select('*')
      .order('display_order', { ascending: true })
      .order('start_date', { ascending: false, nullsFirst: false })

    if (options.signal) query = query.abortSignal(options.signal)

    const { data, error } = await query
    if (error) {
      throw mapSupabaseError(error, 'Unable to load education records right now.')
    }

    return (data ?? []).map(mapEducationRow)
  } catch (error) {
    throw normalizeError(error, 'Unable to load education records right now.')
  }
}
