import type { FilterType } from '../types/polaroid'
import { useEditorStore } from '../store/editorStore'

export const AdjustmentControls = () => {
  const crop = useEditorStore((state) => state.crop)
  const updateCrop = useEditorStore((state) => state.updateCrop)
  const filter = useEditorStore((state) => state.filter)
  const setFilter = useEditorStore((state) => state.setFilter)

  return (
    <div className="rounded-3xl border border-white/70 bg-white/80 p-5 shadow-sm">
      <div className="mb-4 flex items-center justify-between">
        <h3 className="text-sm font-semibold uppercase tracking-[0.3em] text-slate-500">
          Adjustments
        </h3>
        <button
          type="button"
          className="text-xs font-semibold text-accent hover:underline"
          onClick={() => updateCrop({ scale: 1, offsetX: 0, offsetY: 0 })}
        >
          Reset
        </button>
      </div>
      <div className="space-y-4 text-sm text-slate-600">
        <label className="flex flex-col gap-2">
          Zoom
          <input
            type="range"
            min={1}
            max={2.5}
            step={0.01}
            value={crop.scale}
            onChange={(event) =>
              updateCrop({ scale: Number(event.target.value) })
            }
          />
        </label>
        <label className="flex flex-col gap-2">
          Horizontal pan
          <input
            type="range"
            min={-1}
            max={1}
            step={0.01}
            value={crop.offsetX}
            onChange={(event) =>
              updateCrop({ offsetX: Number(event.target.value) })
            }
          />
        </label>
        <label className="flex flex-col gap-2">
          Vertical pan
          <input
            type="range"
            min={-1}
            max={1}
            step={0.01}
            value={crop.offsetY}
            onChange={(event) =>
              updateCrop({ offsetY: Number(event.target.value) })
            }
          />
        </label>
        <label className="flex flex-col gap-2">
          Filter
          <select
            className="rounded-2xl border border-slate-200 bg-white/70 px-4 py-2"
            value={filter}
            onChange={(event) =>
              setFilter(event.target.value as FilterType)
            }
          >
            <option value="none">None</option>
            <option value="warm">Warm</option>
            <option value="cool">Cool</option>
            <option value="bw">B&amp;W</option>
          </select>
        </label>
      </div>
    </div>
  )
}
