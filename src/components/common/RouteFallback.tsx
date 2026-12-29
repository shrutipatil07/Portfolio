import { LoaderCircle } from 'lucide-react'

export function RouteFallback() {
  return (
    <div
      aria-busy="true"
      aria-live="polite"
      className="grid min-h-screen place-items-center bg-ivory p-6"
    >
      <div className="text-center">
        <LoaderCircle aria-hidden="true" className="mx-auto animate-spin text-brown-dark" size={26} />
        <p className="mt-3 text-sm font-medium text-taupe">Loading page…</p>
      </div>
    </div>
  )
}
