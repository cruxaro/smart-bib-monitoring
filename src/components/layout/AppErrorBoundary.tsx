import { Component, type ReactNode } from 'react'
import { Button, ButtonLink } from '../ui/Button'

export class AppErrorBoundary extends Component<{ children: ReactNode }, { hasError: boolean }> {
  state = { hasError: false }

  static getDerivedStateFromError() {
    return { hasError: true }
  }

  render() {
    if (!this.state.hasError) return this.props.children

    return (
      <main className="mx-auto max-w-lg space-y-4 p-6">
        <h1 className="text-xl font-bold text-text-primary">The monitor couldn’t load</h1>
        <p className="text-sm text-text-secondary">Reload the page or return to the location list.</p>
        <div className="flex flex-wrap gap-2">
          <Button onClick={() => window.location.reload()}>Reload page</Button>
          <ButtonLink to="/" onClick={() => this.setState({ hasError: false })}>
            Return to locations
          </ButtonLink>
        </div>
      </main>
    )
  }
}
