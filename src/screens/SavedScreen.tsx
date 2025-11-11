import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'

import { useCreations } from '../hooks/useCreations'
import { getCreationBlob } from '../services/storage'
import { useEditorStore } from '../store/editorStore'
import type { Creation } from '../types/polaroid'
import { blobToDataUrl } from '../utils/blob'

export const SavedScreen = () => {
  const { creations, loading, usage, limit, error, refresh, remove } =
    useCreations()
  const navigate = useNavigate()
  const setPhoto = useEditorStore((state) => state.setPhoto)
  const setFrame = useEditorStore((state) => state.setFrame)
  const setCaption = useEditorStore((state) => state.setCaption)
  const setCaptionStyle = useEditorStore((state) => state.setCaptionStyle)
  const updateCrop = useEditorStore((state) => state.updateCrop)
  const setFilter = useEditorStore((state) => state.setFilter)
  const setExportFormat = useEditorStore((state) => state.setExportFormat)
  const setExportSize = useEditorStore((state) => state.setExportSize)
  const [status, setStatus] = useState<string | null>(null)
  const [openError, setOpenError] = useState<string | null>(null)

  const handleOpen = async (creation: Creation) => {
    setOpenError(null)
    try {
      const blob = await getCreationBlob(creation.originalBlobKey)
      if (!blob) {
        throw new Error('Source image missing')
      }
      const dataUrl = await blobToDataUrl(blob)
      setPhoto({
        id: creation.id,
        name: `${creation.caption || 'saved'}`
          .replace(/\s+/g, '-')
          .toLowerCase(),
        mimeType: creation.sourceMimeType,
        dataUrl,
        width: creation.sourceWidth,
        height: creation.sourceHeight,
        createdAt: creation.createdAt,
      })
      setFrame(creation.frameId)
      setCaption(creation.caption)
      setCaptionStyle(creation.captionStyle)
      updateCrop(creation.crop)
      setFilter(creation.filter)
      setExportFormat(creation.exportFormat)
      setExportSize(creation.exportSize)
      setStatus('Loaded into editor')
      navigate('/editor')
    } catch (err) {
      setOpenError(err instanceof Error ? err.message : 'Unable to open item')
    }
  }

  const handleDelete = async (creation: Creation) => {
    await remove(creation)
    setStatus('Removed from storage')
  }

  const usagePercent = Math.min(100, Math.round((usage / limit) * 100))

  const rotations = useMemo(
    () => [-3.5, 2.8, -1.6, 2.2, -2.4, 1.5, -3.0, 2.5, -1.8, 3.2, -2.8, 1.2],
    [],
  )
  const tapeColors = [
    'bg-amber-200/90',
    'bg-rose-200/90',
    'bg-sky-200/90',
    'bg-lime-200/90',
    'bg-purple-200/90',
    'bg-orange-200/90',
  ]
  const tapeRotations = useMemo(
    () => [-12, 8, -15, 10, -8, 12, -10, 15, -18, 6, -14, 9],
    [],
  )

  return (
    <section className="space-y-4">
      <div className="rounded-3xl border border-white/70 bg-white/80 p-5 shadow-sm">
        <div className="flex flex-col gap-2 text-sm text-slate-600 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="font-semibold text-ink">Offline gallery</p>
            <p>{creations.length} creations saved on this device.</p>
          </div>
          <div className="w-full sm:w-72">
            <div className="flex items-center justify-between text-xs uppercase tracking-[0.3em] text-slate-400">
              <span>Storage</span>
              <span>{usagePercent}%</span>
            </div>
            <div className="mt-1 h-2 rounded-full bg-slate-100">
              <div
                className="h-2 rounded-full bg-accent"
                style={{ width: `${usagePercent}%` }}
              />
            </div>
            <p className="mt-1 text-xs text-slate-400">
              {(usage / 1024 / 1024).toFixed(1)} MB /{' '}
              {(limit / 1024 / 1024).toFixed(0)} MB
            </p>
          </div>
        </div>
        {error && (
          <p className="mt-3 rounded-2xl bg-red-50 px-4 py-2 text-sm text-red-600">
            {error}
          </p>
        )}
        <div className="mt-4 flex gap-3 text-xs text-slate-400">
          <button type="button" className="underline" onClick={refresh}>
            Refresh
          </button>
          {status && <span className="text-emerald-600">{status}</span>}
          {openError && <span className="text-red-600">{openError}</span>}
        </div>
      </div>
      {loading ? (
        <p className="text-center text-sm text-slate-500">Loading…</p>
      ) : creations.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-slate-200 bg-white/70 p-10 text-center text-sm text-slate-500">
          Nothing saved yet. Export something from the editor and tap “Save to
          gallery”.
        </div>
      ) : (
        <div className="polaroid-wall rounded-[2.5rem] border border-white/70 p-6 sm:p-8">
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3 xl:gap-10">
            {creations.map((creation, index) => {
              const rotation = rotations[index % rotations.length]
              const tape = tapeColors[index % tapeColors.length]
              const tapeRotation = tapeRotations[index % tapeRotations.length]
              return (
                <article
                  key={creation.id}
                  className="polaroid-card group relative flex flex-col transition-all duration-300 hover:z-10 hover:scale-105"
                  style={{ transform: `rotate(${rotation}deg)` }}
                >
                  <span
                    className={`absolute left-1/2 top-3 h-7 w-20 -translate-x-1/2 rounded-sm shadow-md ${tape}`}
                    style={{ transform: `rotate(${tapeRotation}deg)` }}
                  />
                  <div className="relative flex h-48 w-full items-center justify-center rounded-[22px] bg-gradient-to-b from-slate-50 to-slate-100 shadow-inner">
                    <div className="absolute inset-x-6 top-5 h-8 rounded-full bg-white/60 blur-xl" />
                    <img
                      src={creation.previewUrl}
                      alt={creation.caption || 'Saved polaroid'}
                      className="relative max-h-[92%] max-w-[90%] object-contain drop-shadow-2xl transition-transform duration-300 group-hover:scale-[1.02]"
                      loading="lazy"
                    />
                  </div>
                  <div className="mt-4 text-center">
                    <p className="line-clamp-2 px-2 text-base font-semibold text-ink">
                      {creation.caption || 'Untitled'}
                    </p>
                    <p className="mt-1 text-[11px] uppercase tracking-[0.35em] text-slate-400">
                      {new Date(creation.createdAt).toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                      })}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      {creation.exportSize.toUpperCase()} ·{' '}
                      {creation.exportFormat.replace('image/', '').toUpperCase()}
                    </p>
                  </div>
                  <div className="mt-4 flex gap-2 text-sm">
                    <button
                      type="button"
                      className="flex-1 rounded-2xl bg-ink px-3 py-2.5 font-medium text-white shadow-inner transition-all hover:bg-slate-800 active:scale-95"
                      onClick={() => handleOpen(creation)}
                    >
                      Re-open
                    </button>
                    <button
                      type="button"
                      className="rounded-2xl border border-slate-200 px-3 py-2.5 text-slate-600 transition-all hover:border-red-300 hover:bg-red-50 hover:text-red-600 active:scale-95"
                      onClick={() => handleDelete(creation)}
                    >
                      Delete
                    </button>
                  </div>
                </article>
              )
            })}
          </div>
        </div>
      )}
    </section>
  )
}
