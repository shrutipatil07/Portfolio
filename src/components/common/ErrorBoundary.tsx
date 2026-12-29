import { Component, type ErrorInfo, type ReactNode } from 'react'
import { AlertCircle, RefreshCw } from 'lucide-react'
import { Button } from './Button'

type ErrorBoundaryProps = { children: ReactNode }
type ErrorBoundaryState = { hasError: boolean }

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false }

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true }
  }

  componentDidCatch(_error: Error, _errorInfo: ErrorInfo) {
    // Reserved for future error reporting integration.
  }

  render() {
    if (!this.state.hasError) return this.props.children

    return <main className="grid min-h-screen place-items-center bg-ivory p-6"><section className="card max-w-md p-8 text-center"><AlertCircle aria-hidden="true" className="mx-auto text-brown-dark" size={32} /><h1 className="heading-display mt-5 text-3xl text-charcoal">This page could not load.</h1><p className="mt-3 text-sm leading-6 text-charcoal/70">An unexpected error occurred. Please refresh the page and try again.</p><Button className="mt-6" onClick={() => window.location.reload()}><RefreshCw aria-hidden="true" size={16} /> Refresh page</Button></section></main>
  }
}
