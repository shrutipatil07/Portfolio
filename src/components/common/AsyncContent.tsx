import { AlertCircle, Inbox, LoaderCircle, RefreshCw } from 'lucide-react'
import type { ReactNode } from 'react'
import { Button } from './Button'

type AsyncContentProps = {
  children: ReactNode
  emptyDescription: string
  emptyTitle: string
  error: string | null
  isEmpty: boolean
  isLoading: boolean
  onRetry: () => void
}

export function AsyncContent({ children, emptyDescription, emptyTitle, error, isEmpty, isLoading, onRetry }: AsyncContentProps) {
  if (isLoading) {
    return <div className="grid min-h-56 place-items-center rounded-card border border-brown-light/45 bg-beige/35 p-8 text-center"><div><LoaderCircle aria-hidden="true" className="mx-auto animate-spin text-brown-dark" size={27} /><p className="mt-4 text-sm font-medium text-charcoal/70">Loading information…</p></div></div>
  }

  if (error) {
    return <div className="rounded-card border border-red-200 bg-red-50 p-6 text-center"><AlertCircle aria-hidden="true" className="mx-auto text-red-700" size={26} /><h2 className="mt-3 font-display text-2xl text-charcoal">Something went wrong</h2><p className="mx-auto mt-2 max-w-md text-sm leading-6 text-charcoal/70">{error}</p><Button className="mt-5" onClick={onRetry} variant="secondary"><RefreshCw aria-hidden="true" size={16} /> Try again</Button></div>
  }

  if (isEmpty) {
    return <div className="rounded-card border border-brown-light/45 bg-beige/35 p-8 text-center"><Inbox aria-hidden="true" className="mx-auto text-brown-dark" size={28} /><h2 className="mt-3 font-display text-2xl text-charcoal">{emptyTitle}</h2><p className="mx-auto mt-2 max-w-md text-sm leading-6 text-charcoal/70">{emptyDescription}</p></div>
  }

  return <>{children}</>
}
