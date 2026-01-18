import { useEffect, useRef, useCallback } from 'react'
import { UrlState, updateBrowserUrl, getInitialUrlState, getShareableUrl } from '../lib/urlState'

interface UseUrlSyncOptions {
  notation: string
  onLoad?: (state: UrlState) => void
}

export function useUrlSync({ notation, onLoad }: UseUrlSyncOptions) {
  const hasLoadedInitial = useRef(false)
  const debounceRef = useRef<number | null>(null)

  useEffect(() => {
    if (!hasLoadedInitial.current) {
      hasLoadedInitial.current = true
      const initialState = getInitialUrlState()
      if (initialState.notation) {
        onLoad?.(initialState)
      }
    }
  }, [onLoad])

  useEffect(() => {
    if (debounceRef.current) {
      clearTimeout(debounceRef.current)
    }

    debounceRef.current = window.setTimeout(() => {
      updateBrowserUrl({ notation })
    }, 300)

    return () => {
      if (debounceRef.current) {
        clearTimeout(debounceRef.current)
      }
    }
  }, [notation])

  const getUrl = useCallback(() => {
    return getShareableUrl({ notation })
  }, [notation])

  return { getShareableUrl: getUrl }
}
