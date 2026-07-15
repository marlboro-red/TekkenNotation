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
          backgroundColor: 'transparent',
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
      className="stage p-7 flex items-center justify-center min-h-[168px]"
    >
      {tokens.length === 0 ? (
        <span className="font-mono text-[0.65rem] uppercase tracking-[0.35em] text-zinc-600 animate-ghost select-none">
          Awaiting input
        </span>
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
