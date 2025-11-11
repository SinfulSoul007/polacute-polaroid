export type FilterType = 'none' | 'warm' | 'cool' | 'bw'

export type ExportSize = 'small' | 'medium' | 'large'

export type ExportFormat = 'image/png' | 'image/jpeg' | 'image/webp'

export type CaptionFont = 'handwriting' | 'typewriter' | 'clean'

export interface CaptionStyle {
  font: CaptionFont
  size: number
  align: 'left' | 'center'
}

export interface CropState {
  scale: number
  offsetX: number
  offsetY: number
}

export interface FrameRect {
  x: number
  y: number
  w: number
  h: number
}

export interface FrameSpec {
  id: string
  name: string
  description?: string
  preview: string
  overlay?: string
  background: string
  shadow: string
  textColor?: string
  size: { width: number; height: number }
  window: FrameRect
  caption: FrameRect
}

export interface PhotoAsset {
  id: string
  name: string
  mimeType: string
  dataUrl: string
  width: number
  height: number
  createdAt: number
}

export interface Creation {
  id: string
  createdAt: number
  frameId: string
  caption: string
  captionStyle: CaptionStyle
  filter: FilterType
  crop: CropState
  sourceWidth: number
  sourceHeight: number
  sourceMimeType: string
  originalBlobKey: string
  previewBlobKey: string
  exportFormat: ExportFormat
  exportSize: ExportSize
}
