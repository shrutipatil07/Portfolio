import { AppError, normalizeError } from '../lib/errors'
import { SUPABASE_TABLES, getSupabaseClient, mapSupabaseError } from '../lib/supabase/client'
import { mapProjectRow } from '../lib/supabase/mappers'
import type { RequestOptions } from '../types/api'
import type { Project } from '../types/project'

/**
 * Fetches all projects ordered by `featured DESC, display_order ASC`.
 * Returns `[]` cleanly when the database table has no rows.
 */
export async function getProjects(options: RequestOptions = {}): Promise<readonly Project[]> {
  try {
    const client = getSupabaseClient()
    let query = client
      .from(SUPABASE_TABLES.projects)
      .select('*')
      .order('featured', { ascending: false })
      .order('display_order', { ascending: true })

    if (options.signal) query = query.abortSignal(options.signal)

    const { data, error } = await query
    if (error) {
      throw mapSupabaseError(error, 'Unable to load projects right now.')
    }

    return (data ?? []).map(mapProjectRow)
  } catch (error) {
    throw normalizeError(error, 'Unable to load projects right now.')
  }
}

/**
 * Fetches featured projects (falling back to top-ordered projects if fewer
 * than `limit` are marked featured). Returns `[]` when empty.
 */
export async function getFeaturedProjects(
  limit = 3,
  options: RequestOptions = {},
): Promise<readonly Project[]> {
  try {
    const client = getSupabaseClient()
    let query = client
      .from(SUPABASE_TABLES.projects)
      .select('*')
      .order('featured', { ascending: false })
      .order('display_order', { ascending: true })
      .limit(limit)

    if (options.signal) query = query.abortSignal(options.signal)

    const { data, error } = await query
    if (error) {
      throw mapSupabaseError(error, 'Unable to load featured projects right now.')
    }

    return (data ?? []).map(mapProjectRow)
  } catch (error) {
    throw normalizeError(error, 'Unable to load featured projects right now.')
  }
}

export async function getProjectById(
  slug: string,
  options: RequestOptions = {},
): Promise<Project> {
  try {
    const normalizedSlug = slug.trim()
    if (!normalizedSlug) {
      throw new AppError('VALIDATION_ERROR', 'A valid project identifier is required.')
    }

    const client = getSupabaseClient()
    let query = client
      .from(SUPABASE_TABLES.projects)
      .select('*')
      .eq('slug', normalizedSlug)

    if (options.signal) query = query.abortSignal(options.signal)

    const { data, error } = await query.maybeSingle()
    if (error) {
      throw mapSupabaseError(error, 'Unable to load this project right now.')
    }

    if (!data) {
      throw new AppError('NOT_FOUND', 'The requested project could not be found.')
    }

    return mapProjectRow(data)
  } catch (error) {
    throw normalizeError(error, 'Unable to load this project right now.')
  }
}
