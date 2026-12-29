import { useCallback } from 'react'
import { getExperience } from '../services/experience.service'
import { useAsyncData } from './useAsyncData'

export function useExperience() {
  const loader = useCallback((signal: AbortSignal) => getExperience({ signal }), [])
  return useAsyncData(loader)
}
