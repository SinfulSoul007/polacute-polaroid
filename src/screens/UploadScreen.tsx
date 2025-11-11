import { useCallback, useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'

import { createPhotoAsset, createPhotoAssetFromBlob } from '../utils/image'
import { useEditorStore } from '../store/editorStore'
import type { PhotoAsset } from '../types/polaroid'

export const UploadScreen = () => {
  const [error, setError] = useState<string | null>(null)
  const [isProcessing, setIsProcessing] = useState(false)
  const [cameraInitializing, setCameraInitializing] = useState(true)
  const [cameraError, setCameraError] = useState<string | null>(null)
  const [capturing, setCapturing] = useState(false)
  const videoRef = useRef<HTMLVideoElement>(null)
  const streamRef = useRef<MediaStream | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const setPhoto = useEditorStore((state) => state.setPhoto)
  const navigate = useNavigate()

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
    if (!navigator.mediaDevices?.getUserMedia) {
      setCameraError('Camera not supported in this browser')
      setCameraInitializing(false)
      return
    }

    let cancelled = false
    const startCamera = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: 'environment', width: { ideal: 1920 }, height: { ideal: 1080 } },
        })
        if (cancelled) {
          stream.getTracks().forEach(track => track.stop())
          return
        }
        streamRef.current = stream
        if (videoRef.current) {
          videoRef.current.srcObject = stream
          await videoRef.current.play().catch(() => undefined)
        }
        setCameraError(null)
      } catch (err) {
        console.error(err)
        setCameraError('Camera access denied or unavailable')
      } finally {
        if (!cancelled) setCameraInitializing(false)
      }
    }

    startCamera()

    return () => {
      cancelled = true
      stopStream()
    }
  }, [stopStream])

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
      const asset = await createPhotoAssetFromBlob(blob, `camera-${Date.now()}.png`)
      setPhoto(asset)
      navigate('/editor')
    } catch (err) {
      console.error(err)
      setError(err instanceof Error ? err.message : 'Capture failed')
    } finally {
      setCapturing(false)
    }
  }

  const handleFileSelect = async (file: File) => {
    setIsProcessing(true)
    setError(null)
    try {
      const asset = await createPhotoAsset(file)
      setPhoto(asset)
      navigate('/editor')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not read that file')
    } finally {
      setIsProcessing(false)
    }
  }

  const handleFileInput = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (file) {
      handleFileSelect(file)
      event.target.value = ''
    }
  }

  return (
    <section className="flex min-h-[calc(100vh-200px)] flex-col items-center justify-center space-y-6 px-4">
      <div className="w-full max-w-2xl space-y-6">
        {/* Camera Feed */}
        <div className="relative overflow-hidden rounded-3xl bg-black shadow-2xl">
          {cameraError ? (
            <div className="flex h-96 flex-col items-center justify-center space-y-4 px-8 text-center">
              <div className="flex h-20 w-20 items-center justify-center rounded-full bg-red-500/10">
                <svg className="h-10 w-10 text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
              </div>
              <div>
                <p className="text-lg font-semibold text-white">Camera unavailable</p>
                <p className="mt-1 text-sm text-slate-400">{cameraError}</p>
              </div>
            </div>
          ) : (
            <>
              <video
                ref={videoRef}
                playsInline
                muted
                autoPlay
                className="w-full aspect-video object-cover"
              />
              {cameraInitializing && (
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-black/80 backdrop-blur-sm">
                  <div className="flex space-x-1.5">
                    <div className="h-3 w-3 animate-bounce rounded-full bg-white" style={{ animationDelay: '0ms' }}></div>
                    <div className="h-3 w-3 animate-bounce rounded-full bg-white" style={{ animationDelay: '150ms' }}></div>
                    <div className="h-3 w-3 animate-bounce rounded-full bg-white" style={{ animationDelay: '300ms' }}></div>
                  </div>
                  <p className="text-sm font-medium text-white">Starting camera…</p>
                </div>
              )}
            </>
          )}
        </div>

        {/* Capture Button */}
        {!cameraError && (
          <button
            type="button"
            onClick={handleCapture}
            disabled={cameraInitializing || capturing}
            className="group relative mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-accent shadow-2xl transition-all hover:scale-110 hover:shadow-accent/50 active:scale-95 disabled:opacity-50 disabled:hover:scale-100"
          >
            <span className="absolute inset-0 animate-ping rounded-full bg-accent opacity-20 group-hover:opacity-30"></span>
            <svg className="relative h-10 w-10 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
          </button>
        )}

        {/* Divider */}
        <div className="flex items-center gap-4">
          <div className="h-px flex-1 bg-gradient-to-r from-transparent via-slate-300 to-transparent"></div>
          <span className="text-sm font-medium text-slate-400">or</span>
          <div className="h-px flex-1 bg-gradient-to-r from-transparent via-slate-300 to-transparent"></div>
        </div>

        {/* Upload Button */}
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          disabled={isProcessing}
          className="group w-full rounded-2xl border-2 border-dashed border-slate-300 bg-white/50 px-6 py-8 transition-all hover:border-accent hover:bg-accent/5 active:scale-98 disabled:opacity-50"
        >
          <div className="flex flex-col items-center gap-3">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-slate-100 transition-colors group-hover:bg-accent/10">
              <svg className="h-8 w-8 text-slate-600 transition-colors group-hover:text-accent" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
              </svg>
            </div>
            <div>
              <p className="text-lg font-semibold text-ink">
                {isProcessing ? 'Processing…' : 'Upload from device'}
              </p>
              <p className="mt-1 text-sm text-slate-500">
                Click to choose or drag and drop
              </p>
            </div>
          </div>
        </button>

        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          className="sr-only"
          onChange={handleFileInput}
        />

        {/* Error Message */}
        {error && (
          <div className="rounded-2xl bg-red-50 px-4 py-3 text-center">
            <p className="text-sm font-medium text-red-700">{error}</p>
          </div>
        )}
      </div>
    </section>
  )
}
