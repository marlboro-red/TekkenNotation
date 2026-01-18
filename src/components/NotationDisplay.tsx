import { useEffect, useRef, useCallback, useState } from 'react'
import { Token } from '../data/notation'
import { renderToCanvas, RenderOptions } from '../lib/renderer'
import { tokensToString } from '../lib/parser'

interface NotationDisplayProps {
  tokens: Token[]
  onCanvasReady?: (canvas: HTMLCanvasElement) => void
}

export function NotationDisplay({ tokens, onCanvasReady }: NotationDisplayProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  const [containerWidth, setContainerWidth] = useState(600)

  useEffect(() => {
    const container = containerRef.current
    if (!container) return

    const updateWidth = () => {
      const width = container.clientWidth - 48
      setContainerWidth(Math.max(width, 200))
    }

    updateWidth()

    const resizeObserver = new ResizeObserver(updateWidth)
    resizeObserver.observe(container)

    return () => resizeObserver.disconnect()
  }, [])

  const renderNotation = useCallback(async () => {
    const canvas = canvasRef.current
    if (!canvas || tokens.length === 0) return

    const options: Partial<RenderOptions> = {
      backgroundColor: 'dark',
      maxWidth: containerWidth,
    }

    try {
      await renderToCanvas(canvas, tokens, options)
      onCanvasReady?.(canvas)
    } catch (err) {
      console.error('Failed to render notation:', err)
    }
  }, [tokens, onCanvasReady, containerWidth])

  useEffect(() => {
    renderNotation()
  }, [renderNotation])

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
