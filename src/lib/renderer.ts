import { Token, ICON_PATHS } from '../data/notation'

export interface RenderOptions {
  iconSize: number
  spacing: number
  padding: number
  backgroundColor: 'transparent' | 'dark' | 'light'
  scale: number
  maxWidth?: number
  lineSpacing: number
  exportScale?: number
}

export const DEFAULT_RENDER_OPTIONS: RenderOptions = {
  iconSize: 64,
  spacing: 6,
  padding: 20,
  backgroundColor: 'dark',
  scale: typeof window !== 'undefined' ? Math.max(window.devicePixelRatio || 2, 2) : 2,
  maxWidth: 800,
  lineSpacing: 10,
}

const MAX_CACHE_SIZE = 100
const iconCache = new Map<string, HTMLImageElement>()

function getIconWidth(token: Token, iconSize: number): number {
  if (token.type === 'combo_button') {
    const buttonCount = token.value.split('+').length
    if (buttonCount === 2) return iconSize * 1.3
    if (buttonCount === 3) return iconSize * 1.8
    if (buttonCount === 4) return iconSize * 2.0
  }
  if (token.type === 'state') {
    if (token.value.length > 2) return iconSize * 1.2
  }
  if (token.type === 'modifier' || token.type === 'separator') {
    return iconSize * 0.5
  }
  return iconSize
}

async function loadIcon(path: string): Promise<HTMLImageElement> {
  if (iconCache.has(path)) {
    return iconCache.get(path)!
  }

  return new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => {
      if (iconCache.size >= MAX_CACHE_SIZE) {
        const firstKey = iconCache.keys().next().value
        if (firstKey) iconCache.delete(firstKey)
      }
      iconCache.set(path, img)
      resolve(img)
    }
    img.onerror = () => reject(new Error(`Failed to load icon: ${path}`))
    img.src = path
  })
}

export async function preloadCommonIcons(): Promise<void> {
  const commonPaths = Object.values(ICON_PATHS).slice(0, 20)
  await Promise.all(commonPaths.map(p => loadIcon(p).catch(() => null)))
}

interface Line {
  tokens: Token[]
  width: number
}

function calculateLines(tokens: Token[], options: RenderOptions): Line[] {
  const { iconSize, spacing, padding, maxWidth } = options
  const effectiveMaxWidth = maxWidth ? maxWidth - padding * 2 : Infinity

  const lines: Line[] = []
  let currentLine: Token[] = []
  let currentWidth = 0

  for (let i = 0; i < tokens.length; i++) {
    const token = tokens[i]
    const tokenWidth = getIconWidth(token, iconSize)
    const widthWithSpacing = currentLine.length > 0 ? tokenWidth + spacing : tokenWidth

    if (currentWidth + widthWithSpacing > effectiveMaxWidth && currentLine.length > 0) {
      lines.push({ tokens: currentLine, width: currentWidth })
      currentLine = [token]
      currentWidth = tokenWidth
    } else {
      currentLine.push(token)
      currentWidth += widthWithSpacing
    }
  }

  if (currentLine.length > 0) {
    lines.push({ tokens: currentLine, width: currentWidth })
  }

  return lines
}

export function calculateCanvasWidth(tokens: Token[], options: RenderOptions): number {
  const { padding, scale, maxWidth } = options
  const lines = calculateLines(tokens, options)

  if (lines.length === 0) return padding * 2 * scale

  const maxLineWidth = Math.max(...lines.map(l => l.width))
  const width = Math.min(maxLineWidth + padding * 2, maxWidth || Infinity)

  return width * scale
}

export function calculateCanvasHeight(tokens: Token[], options: RenderOptions): number {
  const { iconSize, padding, scale, lineSpacing } = options
  const lines = calculateLines(tokens, options)

  if (lines.length === 0) return (iconSize + padding * 2) * scale

  const height = padding * 2 + lines.length * iconSize + (lines.length - 1) * lineSpacing
  return height * scale
}

export async function renderToCanvas(
  canvas: HTMLCanvasElement,
  tokens: Token[],
  options: Partial<RenderOptions> = {}
): Promise<void> {
  const opts = { ...DEFAULT_RENDER_OPTIONS, ...options }
  const { iconSize, spacing, padding, backgroundColor, scale, lineSpacing } = opts

  const ctx = canvas.getContext('2d')
  if (!ctx) {
    throw new Error('Failed to get canvas context')
  }

  const lines = calculateLines(tokens, opts)

  const width = calculateCanvasWidth(tokens, opts) / scale
  const height = calculateCanvasHeight(tokens, opts) / scale

  canvas.width = width * scale
  canvas.height = height * scale
  canvas.style.width = `${width}px`
  canvas.style.height = `${height}px`

  ctx.scale(scale, scale)

  // Disable image smoothing for crisp icon rendering
  ctx.imageSmoothingEnabled = false

  if (backgroundColor === 'dark') {
    ctx.fillStyle = '#111113'
    ctx.fillRect(0, 0, width, height)
  } else if (backgroundColor === 'light') {
    ctx.fillStyle = '#fafafa'
    ctx.fillRect(0, 0, width, height)
  }

  let y = padding

  for (const line of lines) {
    let x = padding

    for (const token of line.tokens) {
      const tokenWidth = getIconWidth(token, iconSize)
      const iconPath = token.iconPath

      if (iconPath) {
        try {
          const img = await loadIcon(iconPath)
          const aspectRatio = img.width / img.height
          const drawWidth = tokenWidth
          const drawHeight = iconSize
          const adjustedWidth = Math.min(drawWidth, drawHeight * aspectRatio)
          const adjustedHeight = adjustedWidth / aspectRatio
          const offsetX = (tokenWidth - adjustedWidth) / 2
          const offsetY = (iconSize - adjustedHeight) / 2
          ctx.drawImage(img, x + offsetX, y + offsetY, adjustedWidth, adjustedHeight)
        } catch {
          drawTokenText(ctx, token, x, y, tokenWidth, iconSize, backgroundColor)
        }
      } else {
        drawTokenText(ctx, token, x, y, tokenWidth, iconSize, backgroundColor)
      }

      x += tokenWidth + spacing
    }

    y += iconSize + lineSpacing
  }
}

function drawTokenText(
  ctx: CanvasRenderingContext2D,
  token: Token,
  x: number,
  y: number,
  width: number,
  height: number,
  background: 'transparent' | 'dark' | 'light'
): void {
  const textColor = background === 'light' ? '#18181b' : '#3b82f6'

  ctx.fillStyle = textColor
  ctx.font = 'bold 20px Inter, system-ui, sans-serif'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText(token.display, x + width / 2, y + height / 2)
}

export async function canvasToBlob(canvas: HTMLCanvasElement): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob) {
          resolve(blob)
        } else {
          reject(new Error('Failed to create blob'))
        }
      },
      'image/png',
      1.0
    )
  })
}

export function canvasToDataURL(canvas: HTMLCanvasElement): string {
  return canvas.toDataURL('image/png', 1.0)
}

export async function renderForExport(
  tokens: Token[],
  options: Partial<RenderOptions> = {}
): Promise<HTMLCanvasElement> {
  const exportCanvas = document.createElement('canvas')
  const exportOpts = {
    ...DEFAULT_RENDER_OPTIONS,
    ...options,
    scale: options.exportScale || 3, // Higher scale for exports
  }
  await renderToCanvas(exportCanvas, tokens, exportOpts)
  return exportCanvas
}

export async function downloadCanvas(
  canvas: HTMLCanvasElement,
  filename: string = 'notation.png'
): Promise<void> {
  const blob = await canvasToBlob(canvas)
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}
