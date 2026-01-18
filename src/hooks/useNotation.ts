import { useState, useCallback, useMemo } from 'react'
import { Token } from '../data/notation'
import { parse, ParseResult } from '../lib/parser'

export interface UseNotationReturn {
  notation: string
  tokens: Token[]
  errors: ParseResult['errors']
  setNotation: (value: string) => void
  appendNotation: (value: string) => void
  clearNotation: () => void
  backspace: () => void
}

export function useNotation(initialValue: string = ''): UseNotationReturn {
  const [notation, setNotationState] = useState(initialValue)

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
    setNotationState('')
  }, [])

  const backspace = useCallback(() => {
    setNotationState((prev) => {
      if (prev.length === 0) return prev

      const multiCharPatterns = [
        'd/f', 'd/b', 'u/f', 'u/b',
        'WS', 'WR', 'FC', 'SS', 'SSL', 'SSR', 'BT', 'CH', 'iWS',
        'qcf', 'qcb', 'hcf', 'hcb',
        '1+2+3+4', '1+2+3', '1+2+4', '1+3+4', '2+3+4',
        '1+2', '1+3', '1+4', '2+3', '2+4', '3+4',
      ]

      for (const pattern of multiCharPatterns) {
        if (prev.toLowerCase().endsWith(pattern.toLowerCase())) {
          const result = prev.slice(0, -pattern.length)
          return result.endsWith(' ') ? result.slice(0, -1) : result
        }
      }

      const result = prev.slice(0, -1)
      return result.endsWith(' ') ? result.slice(0, -1) : result
    })
  }, [])

  return {
    notation,
    tokens: parseResult.tokens,
    errors: parseResult.errors,
    setNotation,
    appendNotation,
    clearNotation,
    backspace,
  }
}
