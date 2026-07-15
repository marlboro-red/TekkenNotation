import { useCallback } from 'react'
import { canvasToBlob, downloadCanvas, renderForExport } from '../lib/renderer'
import { copyImageToClipboard, copyTextToClipboard } from '../lib/clipboard'
import { Token } from '../data/notation'

interface ExportBarProps {
  tokens: Token[]
  notation: string
  hasErrors: boolean
  getShareableUrl: () => string
  showToast: (type: 'success' | 'error', message: string) => void
}

export function ExportBar({ tokens, notation, hasErrors, getShareableUrl, showToast }: ExportBarProps) {
  // Image actions need a clean parse; copying the raw text or URL does not
  const imageDisabled = hasErrors || tokens.length === 0
  const textDisabled = !notation

  const handleDownload = useCallback(async () => {
    if (tokens.length === 0) return
    try {
      // Render at high resolution for export
      const exportCanvas = await renderForExport(tokens, { exportScale: 4 })
      await downloadCanvas(exportCanvas, `tekken-${Date.now()}.png`)
      showToast('success', 'Downloaded!')
    } catch {
      showToast('error', 'Download failed')
    }
  }, [tokens, showToast])

  const handleCopyImage = useCallback(async () => {
    if (tokens.length === 0) return
    try {
      // Pass the pending blob so the clipboard write starts inside the click
      // gesture (required by Safari), while rendering at high resolution
      const blobPromise = renderForExport(tokens, { exportScale: 3 }).then(canvasToBlob)
      const success = await copyImageToClipboard(blobPromise)
      showToast(success ? 'success' : 'error', success ? 'Image copied!' : 'Copy failed')
    } catch {
      showToast('error', 'Copy failed')
    }
  }, [tokens, showToast])

  const handleCopyUrl = useCallback(async () => {
    if (!notation) return
    const success = await copyTextToClipboard(getShareableUrl())
    showToast(success ? 'success' : 'error', success ? 'URL copied!' : 'Copy failed')
  }, [notation, getShareableUrl, showToast])

  const handleCopyText = useCallback(async () => {
    if (!notation) return
    const success = await copyTextToClipboard(notation)
    showToast(success ? 'success' : 'error', success ? 'Text copied!' : 'Copy failed')
  }, [notation, showToast])

  return (
    <div className="flex items-center justify-between gap-3 pt-1" role="group" aria-label="Export options">
      <button
        onClick={handleDownload}
        disabled={imageDisabled}
        className="btn-primary flex items-center gap-2"
        aria-label="Download as PNG image"
        title="Download as PNG image"
      >
        <DownloadIcon />
        <span>Download PNG</span>
      </button>

      <div className="flex items-center gap-1">
        <button
          onClick={handleCopyImage}
          disabled={imageDisabled}
          className="btn-icon"
          aria-label="Copy image to clipboard"
          title="Copy image to clipboard"
        >
          <ImageIcon />
        </button>

        <button
          onClick={handleCopyUrl}
          disabled={textDisabled}
          className="btn-icon"
          aria-label="Copy shareable URL to clipboard"
          title="Copy shareable URL to clipboard"
        >
          <LinkIcon />
        </button>

        <button
          onClick={handleCopyText}
          disabled={textDisabled}
          className="btn-icon"
          aria-label="Copy notation text to clipboard"
          title="Copy notation text to clipboard"
        >
          <ClipboardIcon />
        </button>
      </div>
    </div>
  )
}

function DownloadIcon() {
  return (
    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
    </svg>
  )
}

function ImageIcon() {
  return (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
    </svg>
  )
}

function LinkIcon() {
  return (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
    </svg>
  )
}

function ClipboardIcon() {
  return (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3m2 4H10m0 0l3-3m-3 3l3 3" />
    </svg>
  )
}
