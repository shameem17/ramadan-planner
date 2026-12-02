import { Component, type ReactNode } from 'react'
import { bn } from '../i18n/bn'
import { en } from '../i18n/en'
import { usePreferences } from '../stores/preferences'

export class ErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  override state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  // Errors are not reported anywhere: no telemetry.
  override render() {
    if (!this.state.failed) return this.props.children
    const t = usePreferences.getState().language === 'en' ? en : bn
    return (
      <div role="alert" className="mx-auto max-w-md p-8">
        <h1 className="text-2xl">{t.crash.title}</h1>
        <p className="mt-2 text-muted">{t.crash.body}</p>
        <button type="button" onClick={() => location.reload()} className="mt-5 min-h-11 rounded bg-ink px-5 text-bg">
          {t.crash.retry}
        </button>
      </div>
    )
  }
}
