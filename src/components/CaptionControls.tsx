import type { CaptionStyle as CaptionStyleType } from '../types/polaroid'
import { useEditorStore } from '../store/editorStore'

const fontOptions = [
  { value: 'handwriting', label: 'Handwritten' },
  { value: 'typewriter', label: 'Typewriter' },
  { value: 'clean', label: 'Clean Sans' },
]

export const CaptionControls = () => {
  const caption = useEditorStore((state) => state.caption)
  const captionStyle = useEditorStore((state) => state.captionStyle)
  const setCaption = useEditorStore((state) => state.setCaption)
  const setCaptionStyle = useEditorStore((state) => state.setCaptionStyle)

  return (
    <div className="rounded-3xl border border-white/70 bg-white/80 p-5 shadow-sm">
      <div className="flex items-center justify-between gap-4">
        <h3 className="text-sm font-semibold uppercase tracking-[0.3em] text-slate-500">
          Caption
        </h3>
        <span className="text-xs text-slate-400">{caption.length}/40</span>
      </div>
      <div className="mt-3 space-y-3">
        <input
          type="text"
          maxLength={40}
          placeholder="Add up to 40 characters"
          className="w-full rounded-2xl border border-slate-200 bg-white/80 px-4 py-3 text-base shadow-inner focus:border-accent focus:outline-none"
          value={caption}
          onChange={(event) => setCaption(event.target.value.slice(0, 40))}
        />
        <div className="flex flex-wrap gap-3">
          <select
            className="flex-1 rounded-2xl border border-slate-200 bg-white/70 px-4 py-2 text-sm"
            value={captionStyle.font}
            onChange={(event) =>
              setCaptionStyle({
                font: event.target.value as CaptionStyleType['font'],
              })
            }
          >
            {fontOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
          <select
            className="rounded-2xl border border-slate-200 bg-white/70 px-4 py-2 text-sm"
            value={captionStyle.align}
            onChange={(event) =>
              setCaptionStyle({
                align: event.target.value as CaptionStyleType['align'],
              })
            }
          >
            <option value="left">Left</option>
            <option value="center">Center</option>
          </select>
        </div>
        <label className="flex flex-col gap-1 text-sm text-slate-500">
          Font size
          <input
            type="range"
            min={48}
            max={120}
            step={2}
            value={captionStyle.size}
            onChange={(event) =>
              setCaptionStyle({ size: Number(event.target.value) })
            }
          />
        </label>
      </div>
    </div>
  )
}
