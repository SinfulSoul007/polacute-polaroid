import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'

import { DEFAULT_FRAME_ID } from '../data/frames'
import type {
  CaptionStyle,
  CropState,
  ExportFormat,
  ExportSize,
  FilterType,
  PhotoAsset,
} from '../types/polaroid'

interface EditorState {
  photo?: PhotoAsset
  frameId: string
  caption: string
  captionStyle: CaptionStyle
  crop: CropState
  filter: FilterType
  exportFormat: ExportFormat
  exportSize: ExportSize
  isDirty: boolean
  setPhoto: (photo: PhotoAsset | undefined) => void
  setFrame: (frameId: string) => void
  setCaption: (caption: string) => void
  setCaptionStyle: (style: Partial<CaptionStyle>) => void
  setFilter: (filter: FilterType) => void
  setExportFormat: (format: ExportFormat) => void
  setExportSize: (size: ExportSize) => void
  updateCrop: (crop: Partial<CropState>) => void
  resetEditor: () => void
}

const defaultCaptionStyle: CaptionStyle = {
  font: 'handwriting',
  size: 72,
  align: 'center',
}

const defaultCrop: CropState = {
  scale: 1,
  offsetX: 0,
  offsetY: 0,
}

export const useEditorStore = create<EditorState>()(
  persist(
    (set) => ({
      frameId: DEFAULT_FRAME_ID,
      caption: '',
      captionStyle: defaultCaptionStyle,
      crop: defaultCrop,
      filter: 'none',
      exportFormat: 'image/png',
      exportSize: 'medium',
      isDirty: false,
      setPhoto: (photo) =>
        set((state) => ({
          photo,
          isDirty: Boolean(photo) || state.isDirty,
          crop: photo ? defaultCrop : state.crop,
        })),
      setFrame: (frameId) => set({ frameId }),
      setCaption: (caption) => set({ caption }),
      setCaptionStyle: (style) =>
        set((state) => ({
          captionStyle: { ...state.captionStyle, ...style },
        })),
      setFilter: (filter) => set({ filter }),
      setExportFormat: (format) => set({ exportFormat: format }),
      setExportSize: (size) => set({ exportSize: size }),
      updateCrop: (partial) =>
        set((state) => ({
          crop: { ...state.crop, ...partial },
        })),
      resetEditor: () =>
        set({
          photo: undefined,
          caption: '',
          captionStyle: defaultCaptionStyle,
          crop: defaultCrop,
          filter: 'none',
          frameId: DEFAULT_FRAME_ID,
          exportFormat: 'image/png',
          exportSize: 'medium',
          isDirty: false,
        }),
    }),
    {
      name: 'polaroid-editor',
      version: 1,
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        frameId: state.frameId,
        caption: state.caption,
        captionStyle: state.captionStyle,
        crop: state.crop,
        filter: state.filter,
        exportFormat: state.exportFormat,
        exportSize: state.exportSize,
      }),
    },
  ),
)
