import { experience } from '../data/experience'
import { assertNonEmpty, normalizeError } from '../lib/errors'
import type { RequestOptions } from '../types/api'
import type { Experience } from '../types/experience'

function throwIfAborted(signal?: AbortSignal) {
  if (signal?.aborted) {
    throw new DOMException('The operation was aborted.', 'AbortError')
  }
}

/**
 * @mock Phase 2 temporary local data source.
 * Replace with a Supabase query against `SUPABASE_TABLES.experience` in Phase 3/4.
 */
export async function getExperience(options: RequestOptions = {}): Promise<readonly Experience[]> {
  try {
    throwIfAborted(options.signal)
    return assertNonEmpty(experience, 'Experience records could not be loaded.')
  } catch (error) {
    throw normalizeError(error, 'Unable to load experience records right now.')
  }
}
