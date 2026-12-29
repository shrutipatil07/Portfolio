import { useCallback } from 'react'
import { getEducation } from '../services/education.service'
import { useAsyncData } from './useAsyncData'

export function useEducation() {
  const loader = useCallback((signal: AbortSignal) => getEducation({ signal }), [])
  return useAsyncData(loader)
}
