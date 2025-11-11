import { useCallback, useEffect, useRef, useState } from 'react'

import type { PhotoAsset } from '../types/polaroid'
import { createPhotoAssetFromBlob } from '../utils/image'

interface CameraCaptureModalProps {
  open: boolean
  onClose: () => void
  onCapture: (asset: PhotoAsset) => void
}

export const CameraCaptureModal = ({
  open,
  onClose,
  onCapture,
}: CameraCaptureModalProps) => {
  const videoRef = useRef<HTMLVideoElement>(null)
  const streamRef = useRef<MediaStream | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [initializing, setInitializing] = useState(false)
  const [capturing, setCapturing] = useState(false)

  const stopStream = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop())
      streamRef.current = null
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null
    }
  }, [])

  useEffect(() => {
    if (!open) {
      stopStream()
      setError(null)
      setCapturing(false)
      setInitializing(false)
      return
    }
    if (!navigator.mediaDevices?.getUserMedia) {
      setError('Camera not supported in this browser.')
      return
    }
    let cancelled = false
    const start = async () => {
      setInitializing(true)
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: 'environment' },
        })
        if (cancelled) return
        streamRef.current = stream
        if (videoRef.current) {
          videoRef.current.srcObject = stream
          await videoRef.current.play().catch(() => undefined)
        }
        setError(null)
      } catch (err) {
        console.error(err)
        setError(
          err instanceof Error
            ? err.message
            : 'Unable to start the camera. Please check permissions.',
        )
      } finally {
        if (!cancelled) setInitializing(false)
      }
    }
    start()
    return () => {
      cancelled = true
      stopStream()
    }
  }, [open, stopStream])

  const handleCapture = async () => {
    if (!videoRef.current) return
    setCapturing(true)
    setError(null)
    try {
      const canvas = document.createElement('canvas')
      const video = videoRef.current
      const width = video.videoWidth || 1920
      const height = video.videoHeight || 1080
      canvas.width = width
      canvas.height = height
      canvas.getContext('2d')!.drawImage(video, 0, 0, width, height)
      const blob = await new Promise<Blob>((resolve, reject) => {
        canvas.toBlob((result) => {
          if (result) resolve(result)
          else reject(new Error('Failed to capture frame'))
        }, 'image/png')
      })
      const asset = await createPhotoAssetFromBlob(
        blob,
        `camera-${Date.now()}.png`,
      )
      onCapture(asset)
      onClose()
    } catch (err) {
      console.error(err)
      setError(err instanceof Error ? err.message : 'Capture failed.')
    } finally {
      setCapturing(false)
    }
  }

  if (!open) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 px-4 py-8">
      <div className="glass-surface relative w-full max-w-2xl rounded-3xl p-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-lg font-semibold text-ink">Camera preview</p>
            <p className="text-sm text-slate-500">
              Move the phone until you like the framing, then click the button.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full border border-slate-200 px-3 py-1 text-sm text-slate-600"
          >
            Close
          </button>
        </div>
        <div className="mt-4 overflow-hidden rounded-2xl border border-slate-200 bg-black/90 relative">
          {error ? (
            <div className="flex h-72 items-center justify-center px-6 text-center text-sm text-red-200">
              {error}
            </div>
          ) : (
            <video
              ref={videoRef}
              playsInline
              muted
              autoPlay
              className="max-h-[60vh] w-full bg-black object-cover"
            />
          )}
          {initializing && !error && (
            <div className="absolute inset-0 flex items-center justify-center rounded-2xl bg-black/50 text-sm text-white">
              Starting camera…
            </div>
          )}
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <button
            type="button"
            className="flex-1 rounded-2xl bg-accent px-4 py-3 text-center text-base font-semibold text-white disabled:opacity-50"
            onClick={handleCapture}
            disabled={capturing || initializing || Boolean(error)}
          >
            {capturing ? 'Capturing…' : 'Click picture'}
          </button>
          <button
            type="button"
            className="rounded-2xl border border-slate-200 px-4 py-3 text-sm font-medium text-slate-600"
            onClick={onClose}
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  )
}
