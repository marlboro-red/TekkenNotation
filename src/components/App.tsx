import { useState, useCallback, useEffect, useRef } from 'react'
import { NotationInput } from './NotationInput'
import { NotationDisplay } from './NotationDisplay'
import { QuickInput } from './QuickInput'
import { ExportBar } from './ExportBar'
import { useNotation } from '../hooks/useNotation'
import { useUrlSync } from '../hooks/useUrlSync'
import { preloadCommonIcons } from '../lib/renderer'
import { UrlState } from '../lib/urlState'

interface Toast {
  id: number
  type: 'success' | 'error'
  message: string
}

const EXAMPLES: { label: string; value: string }[] = [
  { label: 'EWGF', value: 'f n d df+2' },
  { label: 'Heat Burst', value: 'HEAT 2+3' },
  { label: 'Backlash', value: 'RFF 3~4' },
  { label: 'Just Frame', value: 'd+3:4' },
]

export default function App() {
  const [toast, setToast] = useState<Toast | null>(null)
  const toastIdRef = useRef(0)
  const toastTimerRef = useRef<number | null>(null)

  const {
    notation,
    tokens,
    errors,
    setNotation,
    appendNotation,
    clearNotation,
    restoreNotation,
    backspace,
  } = useNotation('')

  const { getShareableUrl } = useUrlSync({
    notation,
    onLoad: useCallback((state: UrlState) => {
      if (state.notation) setNotation(state.notation)
    }, [setNotation]),
  })

  useEffect(() => {
    preloadCommonIcons().catch(() => {})
  }, [])

  const showToast = useCallback((type: 'success' | 'error', message: string) => {
    if (toastTimerRef.current) {
      clearTimeout(toastTimerRef.current)
    }
    setToast({ id: ++toastIdRef.current, type, message })
    toastTimerRef.current = window.setTimeout(() => setToast(null), 2000)
  }, [])

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) {
        clearTimeout(toastTimerRef.current)
      }
    }
  }, [])

  return (
    <div className="min-h-screen flex flex-col">
      <header className="relative pt-16 pb-12 px-6">
        <div className="header-slash left-[8%] inset-y-0 hidden sm:block" aria-hidden="true" />
        <div className="header-slash left-[12%] inset-y-4 hidden sm:block" aria-hidden="true" />
        <div className="header-slash right-[10%] inset-y-0 hidden sm:block" aria-hidden="true" />
        <div className="header-slash right-[14%] inset-y-6 hidden sm:block" aria-hidden="true" />

        <div className="relative max-w-xl mx-auto text-center">
          <h1 className="wordmark text-4xl sm:text-5xl">
            <span className="wordmark-solid">Tekken</span>{' '}
            <span className="wordmark-outline">Notation</span>
          </h1>
          <p className="mt-4 font-mono text-[0.65rem] uppercase tracking-[0.35em] text-zinc-500">
            Visualize · Export · Share
          </p>
        </div>
      </header>

      <main className="flex-1 px-6 pb-20">
        <div className="max-w-xl mx-auto space-y-10">
          <section className="space-y-3" aria-label="Command input">
            <span className="hud-label">01 · Command</span>

            <NotationInput
              value={notation}
              onChange={setNotation}
              onClear={clearNotation}
              onRestore={restoreNotation}
              errors={errors}
            />

            <div className="flex flex-wrap items-center gap-2 pl-1">
              <span className="font-mono text-[0.6rem] uppercase tracking-[0.25em] text-zinc-600">
                Try
              </span>
              {EXAMPLES.map((example) => (
                <button
                  key={example.label}
                  className="chip"
                  onClick={() => setNotation(example.value)}
                  aria-label={`Load example: ${example.label} (${example.value})`}
                >
                  {example.value}
                </button>
              ))}
            </div>
          </section>

          <section className="space-y-3" aria-label="Preview and export">
            <span className="hud-label">02 · Preview</span>

            <NotationDisplay tokens={tokens} />

            <ExportBar
              tokens={tokens}
              notation={notation}
              hasErrors={errors.length > 0}
              getShareableUrl={getShareableUrl}
              showToast={showToast}
            />
          </section>

          <section className="space-y-3" aria-label="Input pad">
            <span className="hud-label">03 · Input pad</span>

            <QuickInput onAppend={appendNotation} onBackspace={backspace} />
          </section>
        </div>
      </main>

      <footer className="pb-10 px-6 text-center">
        <p className="font-mono text-[0.6rem] uppercase tracking-[0.3em] text-zinc-700">
          Esc clears · Esc restores · Combos travel by URL
        </p>
      </footer>

      {toast && (
        <div
          key={toast.id}
          role="status"
          aria-live="polite"
          aria-atomic="true"
          className={toast.type === 'success' ? 'toast-success' : 'toast-error'}
        >
          {toast.type === 'success' ? (
            <svg className="toast-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
            </svg>
          ) : (
            <svg className="toast-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" />
            </svg>
          )}
          <span>{toast.message}</span>
          <div className="toast-progress" aria-hidden="true">
            <div className="toast-progress-bar" />
          </div>
        </div>
      )}
    </div>
  )
}
