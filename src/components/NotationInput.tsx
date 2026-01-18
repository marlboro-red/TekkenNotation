import { useCallback, KeyboardEvent } from 'react'

interface NotationInputProps {
  value: string
  onChange: (value: string) => void
  onClear: () => void
  errors?: { message: string; position: number }[]
}

export function NotationInput({
  value,
  onChange,
  onClear,
  errors = [],
}: NotationInputProps) {
  const handleChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      onChange(e.target.value)
    },
    [onChange]
  )

  const handleKeyDown = useCallback(
    (e: KeyboardEvent<HTMLInputElement>) => {
      if (e.key === 'Escape') {
        e.preventDefault()
        onClear()
      }
    },
    [onClear]
  )

  return (
    <div className="space-y-3">
      <div className="relative">
        <input
          type="text"
          value={value}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
          placeholder="df+2, EWGF, WS 4..."
          className="input-main"
          spellCheck={false}
          autoComplete="off"
          autoFocus
        />
        {value && (
          <button
            onClick={onClear}
            className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 text-zinc-500 hover:text-zinc-300 rounded-md hover:bg-zinc-800 transition-colors"
            title="Clear (Esc)"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        )}
      </div>

      {errors.length > 0 && (
        <div className="text-sm text-red-400/90 pl-1">
          {errors.map((err, i) => (
            <div key={i}>{err.message}</div>
          ))}
        </div>
      )}
    </div>
  )
}
