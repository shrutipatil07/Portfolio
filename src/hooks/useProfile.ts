import { useCallback } from 'react'
import { getProfile } from '../services/profile.service'
import { useAsyncData } from './useAsyncData'

export function useProfile() {
  const loader = useCallback((signal: AbortSignal) => getProfile({ signal }), [])
  return useAsyncData(loader)
}
