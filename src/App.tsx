import { Component, lazy, Suspense, type ReactNode } from 'react'
import { Monogram } from './components/Icons'

const Shell = lazy(() => import('./Shell'))

function Loading() {
  return (
    <div className="loading" role="status" aria-live="polite">
      <div>
        <div className="loading-mark">
          <Monogram size={64} />
        </div>
        <p style={{ fontFamily: 'var(--font-display)', fontSize: 'var(--fs-lg)', margin: 0 }}>Cybersecurity-AIO</p>
        <p style={{ color: 'var(--ink-3)', fontSize: 'var(--fs-sm)' }}>Loading the curriculum</p>
      </div>
    </div>
  )
}

class Boundary extends Component<{ children: ReactNode }, { error: Error | null }> {
  state = { error: null as Error | null }
  static getDerivedStateFromError(error: Error) {
    return { error }
  }
  render() {
    if (!this.state.error) return this.props.children
    return (
      <div className="state-panel" role="alert">
        <div style={{ maxWidth: 520 }}>
          <p className="eyebrow">Something went wrong</p>
          <h1 style={{ fontSize: 'var(--fs-2xl)', margin: '8px 0 16px' }}>The curriculum could not load.</h1>
          <p>This can happen after the site is updated while a tab is open, or when the connection drops. Reloading usually fixes it.</p>
          <button type="button" className="btn" onClick={() => window.location.reload()}>
            Reload the page
          </button>
        </div>
      </div>
    )
  }
}

export default function App() {
  return (
    <Boundary>
      <Suspense fallback={<Loading />}>
        <Shell />
      </Suspense>
    </Boundary>
  )
}
