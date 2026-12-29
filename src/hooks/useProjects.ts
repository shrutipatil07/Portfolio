import { useCallback } from 'react'
import { getFeaturedProjects, getProjects } from '../services/projects.service'
import { useAsyncData } from './useAsyncData'

export function useProjects() {
  const loader = useCallback((signal: AbortSignal) => getProjects({ signal }), [])
  return useAsyncData(loader)
}

export function useFeaturedProjects(limit = 3) {
  const loader = useCallback(
    (signal: AbortSignal) => getFeaturedProjects(limit, { signal }),
    [limit],
  )
  return useAsyncData(loader)
}
