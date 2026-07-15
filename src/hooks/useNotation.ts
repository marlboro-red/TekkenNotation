import { useState, useCallback, useMemo, useRef } from 'react'
import { Token, STANCES, STATES, COMBO_BUTTONS } from '../data/notation'
import { parse, ParseResult } from '../lib/parser'

export interface UseNotationReturn {
  notation: string
  tokens: Token[]
  errors: ParseResult['errors']
  setNotation: (value: string) => void
  appendNotation: (value: string) => void
  clearNotation: () => void
  restoreNotation: () => void
  backspace: () => void
}

// Multi-character inputs deleted as a unit by backspace, derived from the same
// tables the tokenizer matches against. Longest-first so 1+2+3+4 wins over 1+2
// and SSL wins over SS.
const MULTI_CHAR_PATTERNS: string[] = [
  ...COMBO_BUTTONS,
  ...STANCES,
  ...STATES,
  'df', 'db', 'uf', 'ub',
  'T!',
].sort((a, b) => b.length - a.length)

export function useNotation(initialValue: string = ''): UseNotationReturn {
  const [notation, setNotationState] = useState(initialValue)
  const lastClearedRef = useRef('')

  const parseResult = useMemo(() => parse(notation), [notation])

  const setNotation = useCallback((value: string) => {
    setNotationState(value)
  }, [])

  const appendNotation = useCallback((value: string) => {
    setNotationState((prev) => {
      if (prev.length === 0) {
        return value
      }

      const lastChar = prev.slice(-1)
      const isLastCharSeparator = lastChar === ' ' || lastChar === ',' || lastChar === '+' || lastChar === '~' || lastChar === ':'

      if (isLastCharSeparator || value === '+' || value === '~' || value === ':' || value === ' ') {
        return prev + value
      }

      return prev + ',' + value
    })
  }, [])

  const clearNotation = useCallback(() => {
    setNotationState((prev) => {
      if (prev) lastClearedRef.current = prev
      return ''
    })
  }, [])

  const restoreNotation = useCallback(() => {
    setNotationState((prev) => (prev === '' ? lastClearedRef.current : prev))
  }, [])

  const backspace = useCallback(() => {
    setNotationState((prev) => {
      if (prev.length === 0) return prev

      const lower = prev.toLowerCase()
      let result: string | null = null

      for (const pattern of MULTI_CHAR_PATTERNS) {
        if (lower.endsWith(pattern.toLowerCase())) {
          result = prev.slice(0, -pattern.length)
          break
        }
      }

      if (result === null) {
        result = prev.slice(0, -1)
      }

      while (result.endsWith(' ') || result.endsWith(',')) {
        result = result.slice(0, -1)
      }

      return result
    })
  }, [])

  return {
    notation,
    tokens: parseResult.tokens,
    errors: parseResult.errors,
    setNotation,
    appendNotation,
    clearNotation,
    restoreNotation,
    backspace,
  }
}
