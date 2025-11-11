import type { ExportFormat, ExportSize } from '../types/polaroid'
import { useEditorStore } from '../store/editorStore'

interface ExportControlsProps {
  canExport: boolean
  isExporting: boolean
  isSaving: boolean
  onDownload: () => Promise<void>
  onSave: () => Promise<void>
}

const formatLabels: Record<ExportFormat, string> = {
  'image/png': 'PNG',
  'image/jpeg': 'JPG',
  'image/webp': 'WebP',
}

const sizeLabels: Record<ExportSize, string> = {
  small: 'Small (1024px)',
  medium: 'Medium (2048px)',
  large: 'Large (3072px)',
}

export const ExportControls = ({
  canExport,
  isExporting,
  isSaving,
  onDownload,
  onSave,
}: ExportControlsProps) => {
  const exportFormat = useEditorStore((state) => state.exportFormat)
  const exportSize = useEditorStore((state) => state.exportSize)
  const setExportFormat = useEditorStore((state) => state.setExportFormat)
  const setExportSize = useEditorStore((state) => state.setExportSize)

  return (
    <div className="rounded-3xl border border-white/70 bg-white/80 p-5 shadow-sm">
      <h3 className="text-sm font-semibold uppercase tracking-[0.3em] text-slate-500">
        Export
      </h3>
      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        <label className="text-sm text-slate-500">
          Format
          <select
            className="mt-1 w-full rounded-2xl border border-slate-200 bg-white/70 px-4 py-2"
            value={exportFormat}
            onChange={(event) =>
              setExportFormat(event.target.value as ExportFormat)
            }
          >
            {Object.entries(formatLabels).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </label>
        <label className="text-sm text-slate-500">
          Size
          <select
            className="mt-1 w-full rounded-2xl border border-slate-200 bg-white/70 px-4 py-2"
            value={exportSize}
            onChange={(event) =>
              setExportSize(event.target.value as ExportSize)
            }
          >
            {Object.entries(sizeLabels).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </label>
      </div>
      <div className="mt-4 flex flex-col gap-3 sm:flex-row">
        <button
          type="button"
          disabled={!canExport || isExporting}
          onClick={onDownload}
          className="group flex-1 rounded-2xl bg-ink px-4 py-3 text-center text-sm font-semibold text-white shadow-md transition-all hover:bg-slate-800 hover:shadow-lg active:scale-95 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:bg-ink disabled:hover:shadow-md"
        >
          {isExporting ? (
            <span className="flex items-center justify-center gap-2">
              <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none"/>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"/>
              </svg>
              Exporting…
            </span>
          ) : (
            'Download'
          )}
        </button>
        <button
          type="button"
          disabled={!canExport || isSaving}
          onClick={onSave}
          className="flex-1 rounded-2xl border-2 border-ink bg-white px-4 py-3 text-center text-sm font-semibold text-ink shadow-sm transition-all hover:bg-ink hover:text-white active:scale-95 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:bg-white disabled:hover:text-ink"
        >
          {isSaving ? (
            <span className="flex items-center justify-center gap-2">
              <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none"/>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"/>
              </svg>
              Saving…
            </span>
          ) : (
            'Save to gallery'
          )}
        </button>
      </div>
    </div>
  )
}
