import { projects } from '../data/projects'
import { AppError, assertNonEmpty, normalizeError } from '../lib/errors'
import type { RequestOptions } from '../types/api'
import type { Project } from '../types/project'

function throwIfAborted(signal?: AbortSignal) {
  if (signal?.aborted) {
    throw new DOMException('The operation was aborted.', 'AbortError')
  }
}

/**
 * @mock Phase 2 temporary local data source.
 * Replace with a Supabase query against `SUPABASE_TABLES.projects` in Phase 3/4.
 */
export async function getProjects(options: RequestOptions = {}): Promise<readonly Project[]> {
  try {
    throwIfAborted(options.signal)
    return assertNonEmpty(projects, 'Projects could not be loaded.')
  } catch (error) {
    throw normalizeError(error, 'Unable to load projects right now.')
  }
}

/**
 * @mock Phase 2 temporary local data source.
 * Returns projects marked as `featured` (falls back to the first projects if none are flagged).
 * Replace with a filtered Supabase query in Phase 3/4.
 */
export async function getFeaturedProjects(
  limit = 3,
  options: RequestOptions = {},
): Promise<readonly Project[]> {
  try {
    const allProjects = await getProjects(options)
    const featured = allProjects.filter((project) => project.featured)
    if (featured.length >= limit || featured.length === allProjects.length) {
      return featured.slice(0, limit)
    }

    const featuredIds = new Set(featured.map((project) => project.id))
    const remaining = allProjects.filter((project) => !featuredIds.has(project.id))
    return [...featured, ...remaining].slice(0, limit)
  } catch (error) {
    throw normalizeError(error, 'Unable to load featured projects right now.')
  }
}

/**
 * @mock Phase 2 temporary local data source.
 * Replace with a parameterized Supabase `.eq('id', id).maybeSingle()` query in Phase 3/4.
 */
export async function getProjectById(
  id: string,
  options: RequestOptions = {},
): Promise<Project> {
  try {
    throwIfAborted(options.signal)
    const normalizedId = id.trim()
    if (!normalizedId) {
      throw new AppError('VALIDATION_ERROR', 'A valid project identifier is required.')
    }

    const match = projects.find((project) => project.id === normalizedId)
    if (!match) {
      throw new AppError('NOT_FOUND', 'The requested project could not be found.')
    }

    return match
  } catch (error) {
    throw normalizeError(error, 'Unable to load this project right now.')
  }
}
