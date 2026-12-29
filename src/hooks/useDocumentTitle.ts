import { useEffect } from 'react'
import { aboutProfile } from '../data/profile'

export function useDocumentTitle(title?: string) {
  useEffect(() => {
    document.title = title ? `${title} · ${aboutProfile.name}` : `${aboutProfile.name} — Portfolio`
  }, [title])
}
