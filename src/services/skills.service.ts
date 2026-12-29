import { skills } from '../data/skills'
import { assertNonEmpty, normalizeError } from '../lib/errors'
import type { RequestOptions } from '../types/api'
import type { SkillCategory } from '../types/skill'

function throwIfAborted(signal?: AbortSignal) {
  if (signal?.aborted) {
    throw new DOMException('The operation was aborted.', 'AbortError')
  }
}

/**
 * @mock Phase 2 temporary local data source.
 * Replace with a Supabase query against `SUPABASE_TABLES.skills` in Phase 3/4.
 */
export async function getSkills(options: RequestOptions = {}): Promise<readonly SkillCategory[]> {
  try {
    throwIfAborted(options.signal)
    return assertNonEmpty(skills, 'Skills could not be loaded.')
  } catch (error) {
    throw normalizeError(error, 'Unable to load skills right now.')
  }
}
