import { describe, it, expect, vi, beforeEach } from 'vitest'
import { renderHook } from '@testing-library/react'
import { useUrlSync } from './useUrlSync'

describe('useUrlSync', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    Object.defineProperty(window, 'location', {
      value: {
        search: '',
        origin: 'https://example.com',
        pathname: '/TekkenNotation/',
      },
      writable: true,
    })
    window.history.replaceState = vi.fn()
  })

  it('should return getShareableUrl function', () => {
    const { result } = renderHook(() => useUrlSync({ notation: 'df+2' }))

    expect(typeof result.current.getShareableUrl).toBe('function')
  })

  it('should generate shareable URL with notation', () => {
    const { result } = renderHook(() => useUrlSync({ notation: 'df+2' }))

    const url = result.current.getShareableUrl()

    expect(url).toContain('n=df%2B2')
  })

  it('should generate URL without params for empty notation', () => {
    const { result } = renderHook(() => useUrlSync({ notation: '' }))

    const url = result.current.getShareableUrl()

    expect(url).toBe('https://example.com/TekkenNotation/')
  })

  it('should call onLoad with initial state from URL', () => {
    Object.defineProperty(window, 'location', {
      value: {
        search: '?n=WS%204',
        origin: 'https://example.com',
        pathname: '/TekkenNotation/',
      },
      writable: true,
    })

    const onLoad = vi.fn()
    renderHook(() => useUrlSync({ notation: '', onLoad }))

    expect(onLoad).toHaveBeenCalledWith({ notation: 'WS 4' })
  })

  it('should not call onLoad if URL has no notation', () => {
    const onLoad = vi.fn()
    renderHook(() => useUrlSync({ notation: '', onLoad }))

    expect(onLoad).not.toHaveBeenCalled()
  })
})
