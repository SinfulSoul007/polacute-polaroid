import exifr from 'exifr'

import type { PhotoAsset } from '../types/polaroid'

const MAX_IMAGE_EDGE = 4096

const readFileAsDataUrl = (file: File) =>
  new Promise<string>((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result as string)
    reader.onerror = (error) => reject(error)
    reader.readAsDataURL(file)
  })

export const loadImage = (src: string) =>
  new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image()
    image.onload = () => resolve(image)
    image.onerror = reject
    image.src = src
  })

const orientationNeedsSwap = (orientation: number) => orientation >= 5 && orientation <= 8

const drawWithOrientation = (
  image: HTMLImageElement,
  orientation: number,
) => {
  const canvas = document.createElement('canvas')
  const ctx = canvas.getContext('2d')!
  const width = image.naturalWidth
  const height = image.naturalHeight
  canvas.width = orientationNeedsSwap(orientation) ? height : width
  canvas.height = orientationNeedsSwap(orientation) ? width : height

  switch (orientation) {
    case 2:
      ctx.translate(canvas.width, 0)
      ctx.scale(-1, 1)
      break
    case 3:
      ctx.translate(canvas.width, canvas.height)
      ctx.rotate(Math.PI)
      break
    case 4:
      ctx.translate(0, canvas.height)
      ctx.scale(1, -1)
      break
    case 5:
      ctx.rotate(0.5 * Math.PI)
      ctx.scale(1, -1)
      break
    case 6:
      ctx.rotate(0.5 * Math.PI)
      ctx.translate(0, -canvas.width)
      break
    case 7:
      ctx.rotate(0.5 * Math.PI)
      ctx.translate(canvas.height, -canvas.width)
      ctx.scale(-1, 1)
      break
    case 8:
      ctx.rotate(-0.5 * Math.PI)
      ctx.translate(-canvas.height, 0)
      break
    default:
      break
  }

  ctx.drawImage(image, 0, 0)
  return canvas
}

const scaleDownCanvas = (source: HTMLCanvasElement) => {
  const longest = Math.max(source.width, source.height)
  if (longest <= MAX_IMAGE_EDGE) {
    return source
  }
  const scale = MAX_IMAGE_EDGE / longest
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(source.width * scale)
  canvas.height = Math.round(source.height * scale)
  canvas.getContext('2d')!.drawImage(
    source,
    0,
    0,
    source.width,
    source.height,
    0,
    0,
    canvas.width,
    canvas.height,
  )
  return canvas
}

export const createPhotoAsset = async (file: File): Promise<PhotoAsset> => {
  let orientation = 1
  try {
    const orientationData = await exifr.parse(file, ['Orientation'])
    orientation = Number(orientationData?.Orientation ?? 1)
  } catch {
    orientation = 1
  }
  const dataUrl = await readFileAsDataUrl(file)
  const image = await loadImage(dataUrl)

  let canvas: HTMLCanvasElement
  if (!Number.isNaN(orientation) && orientation !== 1) {
    canvas = drawWithOrientation(image, orientation)
  } else {
    canvas = document.createElement('canvas')
    canvas.width = image.naturalWidth
    canvas.height = image.naturalHeight
    canvas.getContext('2d')!.drawImage(image, 0, 0)
  }

  const normalized = scaleDownCanvas(canvas)
  const normalizedDataUrl = normalized.toDataURL('image/png')

  return {
    id:
      typeof crypto !== 'undefined' && crypto.randomUUID
        ? crypto.randomUUID()
        : `photo-${Math.random().toString(36).slice(2)}`,
    name: file.name || 'photo',
    mimeType: file.type || 'image/png',
    dataUrl: normalizedDataUrl,
    width: normalized.width,
    height: normalized.height,
    createdAt: Date.now(),
  }
}

export const createPhotoAssetFromBlob = async (
  blob: Blob,
  name = 'camera-photo.png',
) => {
  const typedBlob = blob.type ? blob : new Blob([blob], { type: 'image/png' })
  const file =
    typeof File !== 'undefined'
      ? new File([typedBlob], name, { type: typedBlob.type })
      : (typedBlob as File)
  return createPhotoAsset(file)
}
