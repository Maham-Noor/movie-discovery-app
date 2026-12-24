import { Component, type ReactNode } from 'react'
import { reportError } from '@/services/monitoring/reportError'
import { Button } from './Button'

interface ErrorBoundaryProps {
  children: ReactNode
}

/**
 * Catches a crash while drawing a page, so the header and footer survive.
 * React only supports this in class components.
 */
export class ErrorBoundary extends Component<ErrorBoundaryProps, { hasCrashed: boolean }> {
  state = { hasCrashed: false }

  static getDerivedStateFromError() {
    return { hasCrashed: true }
  }

  componentDidCatch(error: Error) {
    reportError(error)
  }

  render() {
    if (!this.state.hasCrashed) return this.props.children
    return (
      <div className="container-page flex min-h-[80dvh] flex-col items-start justify-center gap-6 pt-32 pb-20">
        <h1 className="max-w-[14ch] type-display">This page stopped working</h1>
        <p className="text-lg text-muted">
          The problem is on our side. Reloading usually fixes it.
        </p>
        <Button size="lg" onClick={() => window.location.reload()}>
          Reload the page
        </Button>
      </div>
    )
  }
}
