const NOTATION_PARAM = 'n'

export interface UrlState {
  notation: string
}

export function encodeUrlState(state: UrlState): string {
  const params = new URLSearchParams()

  if (state.notation) {
    params.set(NOTATION_PARAM, state.notation)
  }

  const queryString = params.toString()
  return queryString ? `?${queryString}` : ''
}

export function decodeUrlState(search: string): UrlState {
  const params = new URLSearchParams(search)

  return {
    notation: params.get(NOTATION_PARAM) ?? '',
  }
}

export function getShareableUrl(state: UrlState): string {
  const base = window.location.origin + window.location.pathname
  return base + encodeUrlState(state)
}

export function updateBrowserUrl(state: UrlState): void {
  const newUrl = encodeUrlState(state)
  window.history.replaceState(null, '', newUrl || window.location.pathname)
}

export function getInitialUrlState(): UrlState {
  return decodeUrlState(window.location.search)
}
