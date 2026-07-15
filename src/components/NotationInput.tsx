import { useCallback, KeyboardEvent } from 'react'

const MAX_NOTATION_LENGTH = 500

interface NotationInputProps {
  value: string
  onChange: (value: string) => void
  onClear: () => void
  onRestore?: () => void
  errors?: { message: string; position: number }[]
}

export function NotationInput({
  value,
  onChange,
  onClear,
  onRestore,
  errors = [],
}: NotationInputProps) {
  const handleChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const newValue = e.target.value
      if (newValue.length <= MAX_NOTATION_LENGTH) {
        onChange(newValue)
      }
    },
    [onChange]
  )

  const handleKeyDown = useCallback(
    (e: KeyboardEvent<HTMLInputElement>) => {
      if (e.key === 'Escape') {
        e.preventDefault()
        if (e.currentTarget.value === '') {
          // Second Escape on an empty input restores what was cleared
          onRestore?.()
        } else {
          onClear()
        }
      }
    },
    [onClear, onRestore]
  )

  const hasErrors = errors.length > 0

  return (
    <div className="space-y-3">
      <div className="relative">
        <label htmlFor="notation-input" className="sr-only">
          Enter Tekken notation
        </label>
        <span className="input-prompt" aria-hidden="true">&#10095;</span>
        <input
          id="notation-input"
          type="text"
          value={value}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
          placeholder="df+2 EWGF WS+4..."
          className="input-main"
          spellCheck={false}
          autoComplete="off"
          autoFocus
          maxLength={MAX_NOTATION_LENGTH}
          aria-invalid={hasErrors}
          aria-describedby={hasErrors ? 'notation-errors' : undefined}
        />
        {value && (
          <button
            onClick={onClear}
            className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 text-zinc-500 hover:text-zinc-200 rounded-md hover:bg-white/[0.06] transition-colors"
            aria-label="Clear input (press Escape; Escape again restores)"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        )}
      </div>

      {hasErrors && (
        <div
          id="notation-errors"
          className="pl-1 font-mono text-xs text-rose-400/90 space-y-0.5"
          role="alert"
        >
          {errors.map((err, i) => (
            <div key={i}>
              <span aria-hidden="true">! </span>
              {err.message}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
