import { NavLink } from 'react-router-dom'

import { useEditorStore } from '../store/editorStore'

const navItems = [
  { to: '/', label: 'Upload' },
  { to: '/editor', label: 'Editor' },
  { to: '/saved', label: 'Saved' },
]

export const AppHeader = () => {
  const hasPhoto = useEditorStore((state) => Boolean(state.photo))

  return (
    <header className="border-b border-white/60 bg-mist/90 backdrop-blur-lg">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 lg:px-8">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white text-lg font-semibold text-accent shadow-card">
            P
          </div>
          <div>
            <div className="text-xs font-semibold uppercase tracking-[0.35em] text-gray-500">
              Pocket Polaroid
            </div>
            <p className="text-lg font-semibold text-ink">PolaCute</p>
          </div>
        </div>

        <nav className="flex items-center gap-1 rounded-full border border-white/70 bg-white/70 p-1 text-sm shadow-sm">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                [
                  'px-4 py-2 rounded-full transition-colors',
                  isActive
                    ? 'bg-ink text-white'
                    : 'text-slate-600 hover:bg-white',
                  item.to === '/editor' && !hasPhoto
                    ? 'opacity-60 cursor-not-allowed'
                    : '',
                ].join(' ')
              }
              onClick={(event) => {
                if (item.to === '/editor' && !hasPhoto) {
                  event.preventDefault()
                }
              }}
            >
              {item.label}
            </NavLink>
          ))}
        </nav>
      </div>
    </header>
  )
}
