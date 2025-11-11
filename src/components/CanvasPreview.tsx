import { useEffect, useRef, useState } from 'react'

import { drawPolaroidOnCanvas } from '../lib/canvasRenderer'
import { useEditorStore } from '../store/editorStore'

export const CanvasPreview = () => {
  const photo = useEditorStore((state) => state.photo)
  const frameId = useEditorStore((state) => state.frameId)
  const caption = useEditorStore((state) => state.caption)
  const captionStyle = useEditorStore((state) => state.captionStyle)
  const crop = useEditorStore((state) => state.crop)
  const filter = useEditorStore((state) => state.filter)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [status, setStatus] = useState<'idle' | 'rendering' | 'error'>('idle')

  useEffect(() => {
    let cancelled = false
    const canvas = canvasRef.current
    if (!photo || !canvas) {
      return
    }
    setStatus('rendering')
    drawPolaroidOnCanvas(
      canvas,
      { frameId, photo, caption, captionStyle, crop, filter },
      'medium',
    )
      .then(() => {
        if (!cancelled) setStatus('idle')
      })
      .catch((error) => {
        console.error(error)
        if (!cancelled) setStatus('error')
      })

    return () => {
      cancelled = true
    }
  }, [
    photo,
    frameId,
    caption,
    captionStyle.font,
    captionStyle.align,
    captionStyle.size,
    crop.scale,
    crop.offsetX,
    crop.offsetY,
    filter,
  ])

  if (!photo) {
    return (
      <div className="flex h-full min-h-[380px] w-full items-center justify-center rounded-3xl border border-dashed border-gray-200 bg-gradient-to-b from-white to-gray-50 text-center text-slate-500">
        Drop a photo to start editing
      </div>
    )
  }

  return (
    <div className="relative rounded-3xl bg-gradient-to-br from-white via-slate-50/30 to-slate-100/50 p-6 shadow-card">
      <canvas
        ref={canvasRef}
        className="w-full transition-opacity duration-300"
        style={{ opacity: status === 'rendering' ? 0.6 : 1 }}
        aria-label="Polaroid preview"
      />
      {status === 'rendering' && (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 rounded-3xl bg-white/80 backdrop-blur-sm">
          <div className="flex space-x-1.5">
            <div className="h-2.5 w-2.5 animate-bounce rounded-full bg-accent" style={{ animationDelay: '0ms' }}></div>
            <div className="h-2.5 w-2.5 animate-bounce rounded-full bg-accent" style={{ animationDelay: '150ms' }}></div>
            <div className="h-2.5 w-2.5 animate-bounce rounded-full bg-accent" style={{ animationDelay: '300ms' }}></div>
          </div>
          <p className="text-sm font-medium text-slate-600">Rendering…</p>
        </div>
      )}
      {status === 'error' && (
        <p className="absolute bottom-4 left-1/2 -translate-x-1/2 rounded-2xl bg-red-50 px-4 py-2 text-xs font-medium text-red-600 shadow-sm">
          Unable to update preview
        </p>
      )}
    </div>
  )
}
