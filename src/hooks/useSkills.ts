import { useCallback } from 'react'
import { getSkills } from '../services/skills.service'
import { useAsyncData } from './useAsyncData'

export function useSkills() {
  const loader = useCallback((signal: AbortSignal) => getSkills({ signal }), [])
  return useAsyncData(loader)
}
