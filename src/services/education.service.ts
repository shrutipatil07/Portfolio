import { education } from '../data/education'
import { assertNonEmpty, normalizeError } from '../lib/errors'
import type { RequestOptions } from '../types/api'
import type { Education } from '../types/education'

function throwIfAborted(signal?: AbortSignal) {
  if (signal?.aborted) {
    throw new DOMException('The operation was aborted.', 'AbortError')
  }
}

/**
 * @mock Phase 2 temporary local data source.
 * Replace with a Supabase query against `SUPABASE_TABLES.education` in Phase 3/4.
 */
export async function getEducation(options: RequestOptions = {}): Promise<readonly Education[]> {
  try {
    throwIfAborted(options.signal)
    return assertNonEmpty(education, 'Education records could not be loaded.')
  } catch (error) {
    throw normalizeError(error, 'Unable to load education records right now.')
  }
}
