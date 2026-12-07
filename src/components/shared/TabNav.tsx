import type { LucideIcon } from 'lucide-react'
import type { AccentColor } from '../../types/game'
import { ACCENTS } from './accent'

export interface TabDef<T extends string> {
  id: T
  label: string
  icon: LucideIcon
  badge?: number
}

interface TabNavProps<T extends string> {
  tabs: TabDef<T>[]
  active: T
  onChange: (id: T) => void
  accent: AccentColor
}

/** Abas no topo (desktop) e barra inferior fixa (mobile). */
export function TabNav<T extends string>({ tabs, active, onChange, accent }: TabNavProps<T>) {
  const a = ACCENTS[accent]
  const renderBadge = (badge?: number) =>
    badge ? (
      <span className="absolute -top-1 -right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-crisis px-1 text-[10px] font-bold text-white">
        {badge}
      </span>
    ) : null

  return (
    <>
      <nav aria-label="Seções" className="mx-auto hidden max-w-5xl gap-1 px-4 pt-3 sm:flex">
        {tabs.map((t) => {
          const isActive = t.id === active
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => onChange(t.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`relative flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium transition ${
                isActive ? `${a.softBg} ${a.text}` : 'text-muted hover:bg-card hover:text-white'
              }`}
            >
              <t.icon size={16} aria-hidden="true" />
              {t.label}
              {renderBadge(t.badge)}
            </button>
          )
        })}
      </nav>
      <nav
        aria-label="Seções"
        className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-bg/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md sm:hidden"
      >
        <div className="grid" style={{ gridTemplateColumns: `repeat(${tabs.length}, minmax(0, 1fr))` }}>
          {tabs.map((t) => {
            const isActive = t.id === active
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => onChange(t.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`flex flex-col items-center gap-0.5 py-2 text-[10px] font-medium ${isActive ? a.text : 'text-muted'}`}
              >
                <span className="relative">
                  <t.icon size={20} aria-hidden="true" />
                  {renderBadge(t.badge)}
                </span>
                {t.label}
              </button>
            )
          })}
        </div>
      </nav>
    </>
  )
}
