import { useRef, useState } from 'react'

interface UploadDropzoneProps {
  onSelect: (file: File) => void
  disabled?: boolean
  isProcessing?: boolean
}

export const UploadDropzone = ({
  onSelect,
  disabled = false,
  isProcessing = false,
}: UploadDropzoneProps) => {
  const [isDragging, setIsDragging] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  const handleFiles = (files: FileList | null) => {
    if (!files || !files.length) return
    const file = files[0]
    if (file.type.startsWith('image/')) {
      onSelect(file)
    }
  }

  return (
    <label
      className={[
        'glass-surface relative flex cursor-pointer flex-col items-center justify-center rounded-3xl border-2 border-dashed px-6 py-16 text-center transition-all',
        isDragging
          ? 'border-accent bg-accent/5'
          : 'border-gray-200 hover:border-accent/60',
        disabled || isProcessing ? 'pointer-events-none opacity-60' : '',
      ].join(' ')}
      onDragOver={(event) => {
        event.preventDefault()
        setIsDragging(true)
      }}
      onDragLeave={(event) => {
        event.preventDefault()
        setIsDragging(false)
      }}
      onDrop={(event) => {
        event.preventDefault()
        setIsDragging(false)
        if (disabled) return
        handleFiles(event.dataTransfer?.files ?? null)
      }}
    >
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        capture="environment"
        className="sr-only"
        onChange={(event) => {
          if (disabled) return
          handleFiles(event.currentTarget.files)
          event.currentTarget.value = ''
        }}
      />
      <div className="mb-4 flex h-24 w-24 items-center justify-center rounded-full bg-accent/10 text-4xl text-accent">
        +
      </div>
      <div>
        <p className="text-lg font-semibold text-ink">Upload or drop a photo</p>
        <p className="mt-2 text-sm text-slate-500">
          JPG, PNG or HEIC up to 30 MB. Camera capture supported.
        </p>
      </div>
      <button
        type="button"
        className="mt-6 rounded-full bg-ink px-6 py-2 text-sm font-medium text-white"
        onClick={() => inputRef.current?.click()}
        disabled={disabled}
      >
        {isProcessing ? 'Preparing…' : 'Choose photo'}
      </button>
    </label>
  )
}
