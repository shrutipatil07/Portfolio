import { aboutProfile } from '../data/profile'
import { assertNonEmpty, normalizeError } from '../lib/errors'
import type { RequestOptions } from '../types/api'
import type { Profile, SocialLink } from '../types/profile'

function throwIfAborted(signal?: AbortSignal) {
  if (signal?.aborted) {
    throw new DOMException('The operation was aborted.', 'AbortError')
  }
}

/**
 * @mock Phase 2 temporary local data source.
 * Replace with a Supabase query against `SUPABASE_TABLES.profiles` in Phase 3/4.
 */
export async function getProfile(options: RequestOptions = {}): Promise<Profile> {
  try {
    throwIfAborted(options.signal)
    return assertNonEmpty(aboutProfile, 'Profile information is currently unavailable.')
  } catch (error) {
    throw normalizeError(error, 'Unable to load profile information right now.')
  }
}

/**
 * @mock Phase 2 temporary local data source.
 * Replace with a Supabase query in Phase 3/4.
 */
export async function getSocialLinks(options: RequestOptions = {}): Promise<readonly SocialLink[]> {
  try {
    const profile = await getProfile(options)
    return profile.socialLinks
  } catch (error) {
    throw normalizeError(error, 'Unable to load social links right now.')
  }
}
