import { useState, useCallback, useEffect } from 'react'
import { NotationInput } from './NotationInput'
import { NotationDisplay } from './NotationDisplay'
import { QuickInput } from './QuickInput'
import { ExportBar } from './ExportBar'
import { useNotation } from '../hooks/useNotation'
import { useUrlSync } from '../hooks/useUrlSync'
import { preloadCommonIcons } from '../lib/renderer'
import { UrlState } from '../lib/urlState'

export default function App() {
  const [canvas, setCanvas] = useState<HTMLCanvasElement | null>(null)
  const [toast, setToast] = useState<{ type: 'success' | 'error'; message: string } | null>(null)

  const {
    notation,
    tokens,
    errors,
    setNotation,
    appendNotation,
    clearNotation,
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

  const handleCanvasReady = useCallback((c: HTMLCanvasElement) => {
    setCanvas(c)
  }, [])

  const showToast = useCallback((type: 'success' | 'error', message: string) => {
    setToast({ type, message })
    setTimeout(() => setToast(null), 2000)
  }, [])

  return (
    <div className="min-h-screen flex flex-col">
      <header className="pt-16 pb-10 px-6">
        <div className="max-w-xl mx-auto text-center">
          <h1 className="text-3xl font-semibold text-white tracking-tight">
            Tekken Notation
          </h1>
          <p className="mt-2 text-zinc-500">
            Visualize and share move commands
          </p>
        </div>
      </header>

      <main className="flex-1 px-6 pb-32">
        <div className="max-w-xl mx-auto space-y-8">
          <NotationInput
            value={notation}
            onChange={setNotation}
            onClear={clearNotation}
            errors={errors}
          />

          <NotationDisplay
            tokens={tokens}
            onCanvasReady={handleCanvasReady}
          />

          <QuickInput onAppend={appendNotation} />

          <ExportBar
            canvas={canvas}
            notation={notation}
            hasErrors={errors.length > 0}
            getShareableUrl={getShareableUrl}
            showToast={showToast}
          />
        </div>
      </main>

      {toast && (
        <div
          role="alert"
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
