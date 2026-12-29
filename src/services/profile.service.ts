import { normalizeError } from '../lib/errors'
import { SUPABASE_TABLES, getSupabaseClient, mapSupabaseError } from '../lib/supabase/client'
import { mapProfileRow } from '../lib/supabase/mappers'
import type { RequestOptions } from '../types/api'
import type { Profile, SocialLink } from '../types/profile'

/**
 * Fetches the primary portfolio owner profile from `public.profiles`.
 * Returns `null` when the table is empty so layouts fall back gracefully.
 */
export async function getProfile(options: RequestOptions = {}): Promise<Profile | null> {
  try {
    const client = getSupabaseClient()
    let query = client
      .from(SUPABASE_TABLES.profiles)
      .select('*')
      .eq('is_primary', true)

    if (options.signal) query = query.abortSignal(options.signal)

    const { data, error } = await query.maybeSingle()
    if (error) {
      throw mapSupabaseError(error, 'Unable to load profile information right now.')
    }

    return data ? mapProfileRow(data) : null
  } catch (error) {
    throw normalizeError(error, 'Unable to load profile information right now.')
  }
}

export async function getSocialLinks(options: RequestOptions = {}): Promise<readonly SocialLink[]> {
  try {
    const profile = await getProfile(options)
    return profile?.socialLinks ?? []
  } catch (error) {
    throw normalizeError(error, 'Unable to load social links right now.')
  }
}
