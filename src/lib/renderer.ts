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

export function getDeviceScale(): number {
  return typeof window !== 'undefined' ? Math.max(window.devicePixelRatio || 2, 2) : 2
}

export const DEFAULT_RENDER_OPTIONS: RenderOptions = {
  iconSize: 64,
  spacing: 6,
  padding: 20,
  backgroundColor: 'dark',
  scale: 2,
  maxWidth: 800,
  lineSpacing: 10,
}

export type IconMap = Map<string, HTMLImageElement | null>

// Caches the load promise (not just the element) so concurrent renders share
// a single request per icon.
const iconCache = new Map<string, Promise<HTMLImageElement>>()

function loadIcon(path: string): Promise<HTMLImageElement> {
  const cached = iconCache.get(path)
  if (cached) return cached

  const promise = new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image()
    img.onload = () => resolve(img)
    img.onerror = () => reject(new Error(`Failed to load icon: ${path}`))
    img.src = path
  })
  // Evict failed loads so a transient error can be retried on the next render
  promise.catch(() => iconCache.delete(path))
  iconCache.set(path, promise)
  return promise
}

/**
 * Loads every icon a token list needs, in parallel. Failed loads map to null
 * so drawing can fall back to text.
 */
export async function loadIconsForTokens(tokens: Token[]): Promise<IconMap> {
  const paths = [...new Set(
    tokens.map((t) => t.iconPath).filter((p): p is string => Boolean(p))
  )]
  const icons: IconMap = new Map()
  await Promise.all(
    paths.map(async (path) => {
      icons.set(path, await loadIcon(path).catch(() => null))
    })
  )
  return icons
}

export async function preloadCommonIcons(): Promise<void> {
  const commonPaths = Object.values(ICON_PATHS).slice(0, 20)
  await Promise.all(commonPaths.map((p) => loadIcon(p).catch(() => null)))
}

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

function lineMetrics(lines: Line[], options: RenderOptions): { width: number; height: number } {
  const { iconSize, padding, lineSpacing, maxWidth } = options

  if (lines.length === 0) {
    return { width: padding * 2, height: iconSize + padding * 2 }
  }

  const maxLineWidth = Math.max(...lines.map((l) => l.width))
  const width = Math.min(maxLineWidth + padding * 2, maxWidth || Infinity)
  const height = padding * 2 + lines.length * iconSize + (lines.length - 1) * lineSpacing

  return { width, height }
}

export function calculateCanvasWidth(tokens: Token[], options: RenderOptions): number {
  return lineMetrics(calculateLines(tokens, options), options).width * options.scale
}

export function calculateCanvasHeight(tokens: Token[], options: RenderOptions): number {
  return lineMetrics(calculateLines(tokens, options), options).height * options.scale
}

/**
 * Draws tokens onto a canvas synchronously using pre-loaded icons, so
 * overlapping renders can never interleave mid-draw. Use loadIconsForTokens()
 * to obtain the icon map (or renderToCanvas() for the combined async version).
 */
export function drawNotation(
  canvas: HTMLCanvasElement,
  tokens: Token[],
  icons: IconMap,
  options: Partial<RenderOptions> = {}
): void {
  // devicePixelRatio is read per-draw (not at module load) so browser zoom or
  // moving between monitors doesn't leave a stale scale.
  const opts: RenderOptions = { ...DEFAULT_RENDER_OPTIONS, scale: getDeviceScale(), ...options }
  const { iconSize, spacing, padding, backgroundColor, scale, lineSpacing } = opts

  const ctx = canvas.getContext('2d')
  if (!ctx) {
    throw new Error('Failed to get canvas context')
  }

  const lines = calculateLines(tokens, opts)
  const { width, height } = lineMetrics(lines, opts)

  canvas.width = width * scale
  canvas.height = height * scale
  canvas.style.width = `${width}px`
  canvas.style.height = `${height}px`

  ctx.scale(scale, scale)

  // Icons are downscaled from larger sources; smoothing keeps edges clean
  ctx.imageSmoothingEnabled = true
  ctx.imageSmoothingQuality = 'high'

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
      const img = token.iconPath ? icons.get(token.iconPath) : null

      if (img) {
        const aspectRatio = img.width / img.height
        const drawWidth = tokenWidth
        const drawHeight = iconSize
        const adjustedWidth = Math.min(drawWidth, drawHeight * aspectRatio)
        const adjustedHeight = adjustedWidth / aspectRatio
        const offsetX = (tokenWidth - adjustedWidth) / 2
        const offsetY = (iconSize - adjustedHeight) / 2
        ctx.drawImage(img, x + offsetX, y + offsetY, adjustedWidth, adjustedHeight)
      } else {
        drawTokenText(ctx, token, x, y, tokenWidth, iconSize, backgroundColor)
      }

      x += tokenWidth + spacing
    }

    y += iconSize + lineSpacing
  }
}

export async function renderToCanvas(
  canvas: HTMLCanvasElement,
  tokens: Token[],
  options: Partial<RenderOptions> = {}
): Promise<void> {
  const icons = await loadIconsForTokens(tokens)
  drawNotation(canvas, tokens, icons, options)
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
  ctx.font = `bold ${Math.round(height * 0.3)}px Inter, system-ui, sans-serif`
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
