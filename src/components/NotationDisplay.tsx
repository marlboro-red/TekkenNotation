import { useEffect, useRef, useState } from 'react'
import { Token } from '../data/notation'
import { drawNotation, loadIconsForTokens } from '../lib/renderer'
import { tokensToString } from '../lib/parser'

interface NotationDisplayProps {
  tokens: Token[]
}

export function NotationDisplay({ tokens }: NotationDisplayProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  const [containerWidth, setContainerWidth] = useState(600)

  useEffect(() => {
    const container = containerRef.current
    if (!container) return

    const updateWidth = () => {
      const styles = window.getComputedStyle(container)
      const horizontalPadding =
        (parseFloat(styles.paddingLeft) || 0) + (parseFloat(styles.paddingRight) || 0)
      setContainerWidth(Math.max(container.clientWidth - horizontalPadding, 200))
    }

    updateWidth()

    const resizeObserver = new ResizeObserver(updateWidth)
    resizeObserver.observe(container)

    return () => resizeObserver.disconnect()
  }, [])

  useEffect(() => {
    if (tokens.length === 0) return

    // Icons load asynchronously; the cancelled flag plus the synchronous draw
    // ensure a stale render can never paint over a newer one.
    let cancelled = false

    ;(async () => {
      try {
        const icons = await loadIconsForTokens(tokens)
        const canvas = canvasRef.current
        if (cancelled || !canvas) return
        drawNotation(canvas, tokens, icons, {
          backgroundColor: 'dark',
          maxWidth: containerWidth,
        })
      } catch {
        // Render failure - canvas will remain blank
      }
    })()

    return () => {
      cancelled = true
    }
  }, [tokens, containerWidth])

  const notationText = tokens.length > 0 ? tokensToString(tokens) : ''

  return (
    <div
      ref={containerRef}
      className="card p-6 flex items-center justify-center min-h-[120px]"
    >
      {tokens.length === 0 ? (
        <span className="text-zinc-600 text-sm">Your notation appears here</span>
      ) : (
        <canvas
          ref={canvasRef}
          className="max-w-full"
          role="img"
          aria-label={`Visual notation: ${notationText}`}
        />
      )}
    </div>
  )
}
