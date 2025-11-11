import { frames } from '../data/frames'
import { useEditorStore } from '../store/editorStore'

export const FramePicker = () => {
  const activeFrame = useEditorStore((state) => state.frameId)
  const setFrame = useEditorStore((state) => state.setFrame)

  return (
    <div className="rounded-3xl border border-white/70 bg-white/80 p-5 shadow-sm">
      <div className="mb-4 flex items-center justify-between">
        <h3 className="text-sm font-semibold uppercase tracking-[0.3em] text-slate-500">
          Frames
        </h3>
        <span className="text-xs text-slate-400">{frames.length} styles</span>
      </div>
      <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-4 lg:grid-cols-3 xl:grid-cols-4">
        {frames.map((frame) => {
          const isActive = frame.id === activeFrame
          return (
            <button
              key={frame.id}
              type="button"
              onClick={() => setFrame(frame.id)}
              className={[
                'group flex flex-col items-center gap-1.5 rounded-xl border p-2 transition-all',
                isActive
                  ? 'border-accent bg-accent/5 shadow-md ring-2 ring-accent/20'
                  : 'border-gray-200 bg-white/70 hover:border-accent/50 hover:shadow-sm active:scale-95',
              ].join(' ')}
              title={frame.description}
            >
              <img
                src={frame.preview}
                alt={`${frame.name} frame`}
                className="h-24 w-auto transition-transform group-hover:scale-105"
                loading="lazy"
              />
              <span className="text-[11px] font-semibold text-ink">{frame.name}</span>
            </button>
          )
        })}
      </div>
    </div>
  )
}
