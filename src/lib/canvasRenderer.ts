import { getFrameById } from '../data/frames'
import type {
  CaptionStyle,
  CropState,
  ExportFormat,
  ExportSize,
  FilterType,
  FrameRect,
  FrameSpec,
  PhotoAsset,
} from '../types/polaroid'
import { loadImage } from '../utils/image'
import { clamp } from '../utils/math'

const EXPORT_LONG_EDGE: Record<ExportSize, number> = {
  small: 1024,
  medium: 2048,
  large: 3072,
}

const captionFonts: Record<CaptionStyle['font'], string> = {
  handwriting: '"Caveat", "Inter", system-ui',
  typewriter: '"Special Elite", "Courier New", monospace',
  clean: '"Inter", system-ui, sans-serif',
}

const overlayCache = new Map<string, HTMLImageElement>()

const getOverlayImage = async (frame: FrameSpec) => {
  if (!frame.overlay) {
    return undefined
  }
  if (overlayCache.has(frame.overlay)) {
    return overlayCache.get(frame.overlay)
  }
  const image = await loadImage(frame.overlay)
  overlayCache.set(frame.overlay, image)
  return image
}

const resolveDimensions = (frame: FrameSpec, size: ExportSize) => {
  const targetLongEdge = EXPORT_LONG_EDGE[size]
  const scale = targetLongEdge / frame.size.height
  return {
    width: Math.round(frame.size.width * scale),
    height: Math.round(frame.size.height * scale),
    scale,
  }
}

const scaleRect = (rect: FrameRect, factor: number) => ({
  x: rect.x * factor,
  y: rect.y * factor,
  w: rect.w * factor,
  h: rect.h * factor,
})

const clampOffset = (value: number) => clamp(value, -1, 1)

const drawRoundedRectPath = (
  ctx: CanvasRenderingContext2D,
  rect: FrameRect,
  radius: number,
) => {
  const r = Math.min(radius, rect.w / 2, rect.h / 2)
  ctx.beginPath()
  ctx.moveTo(rect.x + r, rect.y)
  ctx.lineTo(rect.x + rect.w - r, rect.y)
  ctx.quadraticCurveTo(
    rect.x + rect.w,
    rect.y,
    rect.x + rect.w,
    rect.y + r,
  )
  ctx.lineTo(rect.x + rect.w, rect.y + rect.h - r)
  ctx.quadraticCurveTo(
    rect.x + rect.w,
    rect.y + rect.h,
    rect.x + rect.w - r,
    rect.y + rect.h,
  )
  ctx.lineTo(rect.x + r, rect.y + rect.h)
  ctx.quadraticCurveTo(rect.x, rect.y + rect.h, rect.x, rect.y + rect.h - r)
  ctx.lineTo(rect.x, rect.y + r)
  ctx.quadraticCurveTo(rect.x, rect.y, rect.x + r, rect.y)
  ctx.closePath()
}

const drawPhoto = (
  ctx: CanvasRenderingContext2D,
  image: HTMLImageElement,
  windowRect: FrameRect,
  crop: CropState,
  filter: FilterType,
) => {
  const baseScale = Math.max(windowRect.w / image.width, windowRect.h / image.height)
  const finalScale = baseScale * crop.scale
  const drawWidth = image.width * finalScale
  const drawHeight = image.height * finalScale

  const extraX = Math.max(0, drawWidth - windowRect.w)
  const extraY = Math.max(0, drawHeight - windowRect.h)

  const panX = clampOffset(crop.offsetX) * (extraX / 2)
  const panY = clampOffset(crop.offsetY) * (extraY / 2)

  const drawX = windowRect.x + (windowRect.w - drawWidth) / 2 + panX
  const drawY = windowRect.y + (windowRect.h - drawHeight) / 2 + panY

  ctx.save()
  const radius = Math.min(windowRect.w, windowRect.h) * 0.035
  drawRoundedRectPath(ctx, windowRect, radius)
  ctx.clip()
  ctx.filter = resolveFilter(filter)
  ctx.drawImage(image, drawX, drawY, drawWidth, drawHeight)
  ctx.restore()
}

const resolveFilter = (filter: FilterType) => {
  switch (filter) {
    case 'warm':
      return 'contrast(1.05) saturate(1.18) sepia(0.15)'
    case 'cool':
      return 'contrast(1.05) saturate(1.08) hue-rotate(-12deg)'
    case 'bw':
      return 'grayscale(1) contrast(1.1)'
    default:
      return 'none'
  }
}

const wrapCaption = (
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
) => {
  const words = text.trim().split(/\s+/)
  if (!text.trim()) return []
  const lines: string[] = []
  let current = ''
  for (const word of words) {
    const attempt = current ? `${current} ${word}` : word
    if (ctx.measureText(attempt).width <= maxWidth) {
      current = attempt
    } else {
      if (current) lines.push(current)
      current = word
    }
  }
  if (current) lines.push(current)
  return lines.slice(0, 3) // guard against overflow
}

const drawCaption = (
  ctx: CanvasRenderingContext2D,
  caption: string,
  rect: FrameRect,
  style: CaptionStyle,
  scale: number,
  textColor: string = '#1f1f1f',
) => {
  if (!caption.trim()) return
  ctx.save()
  const fontSize = style.size * scale
  const fontWeight = style.font === 'clean' ? '600' : '400'
  ctx.font = `${fontWeight} ${fontSize}px ${captionFonts[style.font]}`
  ctx.textBaseline = 'middle'
  ctx.textAlign = style.align === 'center' ? 'center' : 'left'
  const usableWidth = rect.w - 40 * scale
  const lines = wrapCaption(ctx, caption, usableWidth)
  const lineHeight = fontSize * 1.15
  const totalHeight = lines.length * lineHeight
  let yStart = rect.y + rect.h / 2 - totalHeight / 2 + lineHeight / 2
  const baseX =
    style.align === 'center'
      ? rect.x + rect.w / 2
      : rect.x + 20 * scale

  // Draw subtle text shadow for depth (stronger shadow for light text)
  const isLightText = textColor.startsWith('#f') || textColor.startsWith('#e') || textColor.startsWith('#d') || textColor.startsWith('#w')
  ctx.shadowColor = isLightText ? 'rgba(0, 0, 0, 0.4)' : 'rgba(0, 0, 0, 0.15)'
  ctx.shadowBlur = isLightText ? 3 * scale : 2 * scale
  ctx.shadowOffsetX = 0
  ctx.shadowOffsetY = 1 * scale

  // Main text color from frame
  ctx.fillStyle = textColor

  for (const line of lines) {
    ctx.fillText(line, baseX, yStart)
    yStart += lineHeight
  }
  ctx.restore()
}

const drawOverlay = async (
  ctx: CanvasRenderingContext2D,
  frame: FrameSpec,
  width: number,
  height: number,
) => {
  const overlay = await getOverlayImage(frame)
  if (overlay) {
    ctx.drawImage(overlay, 0, 0, width, height)
  } else {
    ctx.save()
    ctx.fillStyle = frame.background
    ctx.fillRect(0, 0, width, height)
    ctx.restore()
  }
}

interface BaseRenderOptions {
  frameId: string
  photo: PhotoAsset
  caption: string
  captionStyle: CaptionStyle
  crop: CropState
  filter: FilterType
}

interface RenderOptions extends BaseRenderOptions {
  exportSize: ExportSize
  format: ExportFormat
}

const composeOnCanvas = async (
  canvas: HTMLCanvasElement,
  frame: FrameSpec,
  photoImage: HTMLImageElement,
  options: BaseRenderOptions,
  size: ExportSize,
) => {
  const { width, height, scale } = resolveDimensions(frame, size)
  const padding = Math.max(60, Math.round(Math.min(width, height) * 0.04))
  const totalWidth = width + padding * 2
  const totalHeight = height + padding * 2
  if (canvas.width !== totalWidth) canvas.width = totalWidth
  if (canvas.height !== totalHeight) canvas.height = totalHeight
  const ctx = canvas.getContext('2d')!
  ctx.clearRect(0, 0, totalWidth, totalHeight)

  const gradient = ctx.createLinearGradient(0, 0, totalWidth, totalHeight)
  gradient.addColorStop(0, '#f8f7f2')
  gradient.addColorStop(1, '#f1efe9')
  ctx.fillStyle = gradient
  ctx.fillRect(0, 0, totalWidth, totalHeight)

  const cardRect: FrameRect = { x: padding, y: padding, w: width, h: height }
  const cardRadius = 160 * scale

  ctx.save()
  ctx.shadowColor = 'rgba(15, 23, 42, 0.18)'
  ctx.shadowBlur = padding * 0.65
  ctx.shadowOffsetY = padding * 0.35
  drawRoundedRectPath(ctx, cardRect, cardRadius)
  ctx.fillStyle = frame.background
  ctx.fill()
  ctx.restore()

  ctx.save()
  drawRoundedRectPath(ctx, cardRect, cardRadius)
  ctx.clip()
  ctx.translate(cardRect.x, cardRect.y)
  ctx.fillStyle = frame.background
  ctx.fillRect(0, 0, width, height)

  const scaledWindow = scaleRect(frame.window, scale)
  const scaledCaption = scaleRect(frame.caption, scale)

  drawPhoto(ctx, photoImage, scaledWindow, options.crop, options.filter)
  await drawOverlay(ctx, frame, width, height)
  drawCaption(ctx, options.caption, scaledCaption, options.captionStyle, scale, frame.textColor || '#1f1f1f')
  ctx.restore()

  return { width: totalWidth, height: totalHeight }
}

export const drawPolaroidOnCanvas = async (
  canvas: HTMLCanvasElement,
  options: BaseRenderOptions,
  size: ExportSize,
) => {
  const frame = getFrameById(options.frameId)
  const photoImage = await loadImage(options.photo.dataUrl)
  return composeOnCanvas(canvas, frame, photoImage, options, size)
}

export const renderPolaroid = async (options: RenderOptions) => {
  const canvas = document.createElement('canvas')
  await drawPolaroidOnCanvas(canvas, options, options.exportSize)

  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          reject(new Error('Failed to export image'))
          return
        }
        resolve(blob)
      },
      options.format,
      options.format === 'image/jpeg' ? 0.92 : 0.98,
    )
  })
}

export const renderPreviewDataUrl = async (options: BaseRenderOptions) => {
  const canvas = document.createElement('canvas')
  await drawPolaroidOnCanvas(canvas, options, 'small')
  return canvas.toDataURL('image/png')
}

export type PreviewOptions = BaseRenderOptions
