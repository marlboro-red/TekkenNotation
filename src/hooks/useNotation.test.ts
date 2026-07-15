import { describe, it, expect } from 'vitest'
import { renderHook, act } from '@testing-library/react'
import { useNotation } from './useNotation'

describe('useNotation', () => {
  describe('initialization', () => {
    it('should initialize with empty string by default', () => {
      const { result } = renderHook(() => useNotation())
      expect(result.current.notation).toBe('')
      expect(result.current.tokens).toEqual([])
      expect(result.current.errors).toEqual([])
    })

    it('should initialize with provided value', () => {
      const { result } = renderHook(() => useNotation('df+2'))
      expect(result.current.notation).toBe('df+2')
      expect(result.current.tokens.length).toBeGreaterThan(0)
    })
  })

  describe('setNotation', () => {
    it('should update notation value', () => {
      const { result } = renderHook(() => useNotation())

      act(() => {
        result.current.setNotation('f f+2')
      })

      expect(result.current.notation).toBe('f f+2')
    })

    it('should parse tokens when notation changes', () => {
      const { result } = renderHook(() => useNotation())

      act(() => {
        result.current.setNotation('WS+4')
      })

      expect(result.current.tokens.some(t => t.value === 'WS')).toBe(true)
      expect(result.current.tokens.some(t => t.value === '4')).toBe(true)
    })
  })

  describe('appendNotation', () => {
    it('should append to empty notation without separator', () => {
      const { result } = renderHook(() => useNotation())

      act(() => {
        result.current.appendNotation('df')
      })

      expect(result.current.notation).toBe('df')
    })

    it('should append with comma separator', () => {
      const { result } = renderHook(() => useNotation('df'))

      act(() => {
        result.current.appendNotation('2')
      })

      expect(result.current.notation).toBe('df,2')
    })

    it('should not add comma before modifier', () => {
      const { result } = renderHook(() => useNotation('df'))

      act(() => {
        result.current.appendNotation('+')
      })

      expect(result.current.notation).toBe('df+')
    })

    it('should not add comma after modifier', () => {
      const { result } = renderHook(() => useNotation('df+'))

      act(() => {
        result.current.appendNotation('2')
      })

      expect(result.current.notation).toBe('df+2')
    })

    it('should not add comma after existing comma', () => {
      const { result } = renderHook(() => useNotation('d,'))

      act(() => {
        result.current.appendNotation('f')
      })

      expect(result.current.notation).toBe('d,f')
    })

    it('should append space directly when space is the value', () => {
      const { result } = renderHook(() => useNotation('df+2'))

      act(() => {
        result.current.appendNotation(' ')
      })

      expect(result.current.notation).toBe('df+2 ')
    })
  })

  describe('clearNotation', () => {
    it('should clear notation to empty string', () => {
      const { result } = renderHook(() => useNotation('df+2'))

      act(() => {
        result.current.clearNotation()
      })

      expect(result.current.notation).toBe('')
      expect(result.current.tokens).toEqual([])
    })
  })

  describe('backspace', () => {
    it('should remove last character', () => {
      const { result } = renderHook(() => useNotation('df+2'))

      act(() => {
        result.current.backspace()
      })

      expect(result.current.notation).toBe('df+')
    })

    it('should do nothing on empty notation', () => {
      const { result } = renderHook(() => useNotation())

      act(() => {
        result.current.backspace()
      })

      expect(result.current.notation).toBe('')
    })

    it('should remove multi-character patterns', () => {
      const { result } = renderHook(() => useNotation('WS'))

      act(() => {
        result.current.backspace()
      })

      expect(result.current.notation).toBe('')
    })

    it('should remove stance names as a unit', () => {
      const { result } = renderHook(() => useNotation('HEAT'))

      act(() => {
        result.current.backspace()
      })

      expect(result.current.notation).toBe('')
    })

    it('should remove a trailing separator along with the deleted input', () => {
      const { result } = renderHook(() => useNotation('df,SSL'))

      act(() => {
        result.current.backspace()
      })

      expect(result.current.notation).toBe('df')
    })

    it('should remove combo buttons as a unit', () => {
      const { result } = renderHook(() => useNotation('f,1+2'))

      act(() => {
        result.current.backspace()
      })

      expect(result.current.notation).toBe('f')
    })
  })

  describe('restoreNotation', () => {
    it('should restore the last cleared notation', () => {
      const { result } = renderHook(() => useNotation('df+2'))

      act(() => {
        result.current.clearNotation()
      })
      expect(result.current.notation).toBe('')

      act(() => {
        result.current.restoreNotation()
      })
      expect(result.current.notation).toBe('df+2')
    })

    it('should not overwrite existing notation', () => {
      const { result } = renderHook(() => useNotation('df+2'))

      act(() => {
        result.current.clearNotation()
      })
      act(() => {
        result.current.setNotation('WS+4')
      })
      act(() => {
        result.current.restoreNotation()
      })

      expect(result.current.notation).toBe('WS+4')
    })
  })

  describe('error handling', () => {
    it('should report errors for unknown characters', () => {
      const { result } = renderHook(() => useNotation('f@2'))

      expect(result.current.errors.length).toBeGreaterThan(0)
      expect(result.current.errors[0].message).toContain('Unknown character')
    })

    it('should have no errors for valid notation', () => {
      const { result } = renderHook(() => useNotation('df+2 WS+4'))

      expect(result.current.errors).toEqual([])
    })
  })
})
