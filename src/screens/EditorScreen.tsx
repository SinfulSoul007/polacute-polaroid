import { useState } from 'react'
import { Link } from 'react-router-dom'

import { AdjustmentControls } from '../components/AdjustmentControls'
import { CanvasPreview } from '../components/CanvasPreview'
import { CaptionControls } from '../components/CaptionControls'
import { ExportControls } from '../components/ExportControls'
import { FramePicker } from '../components/FramePicker'
import { renderPolaroid, renderPreviewDataUrl } from '../lib/canvasRenderer'
import { saveCreationRecord } from '../services/storage'
import { useEditorStore } from '../store/editorStore'
import type { Creation } from '../types/polaroid'
import { downloadBlob } from '../utils/download'
import { dataUrlToBlob } from '../utils/blob'

const slugify = (value: string) =>
  value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '') || 'polacutie'

export const EditorScreen = () => {
  const photo = useEditorStore((state) => state.photo)
  const frameId = useEditorStore((state) => state.frameId)
  const caption = useEditorStore((state) => state.caption)
  const captionStyle = useEditorStore((state) => state.captionStyle)
  const crop = useEditorStore((state) => state.crop)
  const filter = useEditorStore((state) => state.filter)
  const exportFormat = useEditorStore((state) => state.exportFormat)
  const exportSize = useEditorStore((state) => state.exportSize)
  const resetEditor = useEditorStore((state) => state.resetEditor)
  const [isExporting, setIsExporting] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [statusMessage, setStatusMessage] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  const canExport = Boolean(photo)

  const baseOptions = photo
    ? { frameId, photo, caption, captionStyle, crop, filter }
    : null

  const handleDownload = async () => {
    if (!baseOptions) return
    setIsExporting(true)
    setError(null)
    try {
      const blob = await renderPolaroid({
        ...baseOptions,
        exportSize,
        format: exportFormat,
      })
      const filename = `${slugify(caption || baseOptions.photo.name)}.${exportFormat
        .split('/')
        .pop()}`.replace(/\.+/g, '.')
      downloadBlob(blob, filename)
      setStatusMessage('Export ready!')
      setTimeout(() => setStatusMessage(null), 4000)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Export failed.')
    } finally {
      setIsExporting(false)
    }
  }

  const handleSave = async () => {
    if (!baseOptions) return
    setIsSaving(true)
    setError(null)
    try {
      const previewDataUrl = await renderPreviewDataUrl(baseOptions)
      const previewBlob = await dataUrlToBlob(previewDataUrl)
      const originalBlob = await dataUrlToBlob(baseOptions.photo.dataUrl)
      const id =
        typeof crypto !== 'undefined' && crypto.randomUUID
          ? crypto.randomUUID()
          : `creation-${Date.now()}`
      const creation: Creation = {
        id,
        createdAt: Date.now(),
        frameId,
        caption,
        captionStyle,
        filter,
        crop,
        sourceWidth: baseOptions.photo.width,
        sourceHeight: baseOptions.photo.height,
        sourceMimeType: baseOptions.photo.mimeType,
        originalBlobKey: `${id}-original`,
        previewBlobKey: `${id}-preview`,
        exportFormat,
        exportSize,
      }
      await saveCreationRecord(creation, {
        original: originalBlob,
        preview: previewBlob,
      })
      setStatusMessage('Saved to gallery')
      setTimeout(() => setStatusMessage(null), 4000)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save creation.')
    } finally {
      setIsSaving(false)
    }
  }

  if (!photo) {
    return (
      <div className="rounded-3xl border border-dashed border-slate-200 bg-white/70 p-10 text-center">
        <p className="text-lg font-semibold text-slate-700">
          Upload a photo to start editing
        </p>
        <p className="mt-2 text-sm text-slate-500">
          Jump back to the{' '}
          <Link to="/" className="text-accent underline">
            upload screen
          </Link>{' '}
          and drop a file.
        </p>
      </div>
    )
  }

  return (
    <section className="space-y-6">
      <div className="grid gap-6 lg:grid-cols-2">
        <CanvasPreview />
        <div className="space-y-5">
          <FramePicker />
          <CaptionControls />
          <AdjustmentControls />
          <ExportControls
            canExport={canExport}
            isExporting={isExporting}
            isSaving={isSaving}
            onDownload={handleDownload}
            onSave={handleSave}
          />
          <div className="flex items-center justify-between text-xs text-slate-400">
            <button
              type="button"
              className="text-accent underline"
              onClick={() => resetEditor()}
            >
              Reset everything
            </button>
            {statusMessage && <span className="text-emerald-600">{statusMessage}</span>}
            {error && <span className="text-red-600">{error}</span>}
          </div>
        </div>
      </div>
    </section>
  )
}
