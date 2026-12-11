import { ArrowLeft, type LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'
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
  /** Topo da sidebar no desktop: escudo/avatar e nome do perfil. */
  brand?: ReactNode
  /** Rodapé da sidebar: indicador de save, atalhos. */
  footer?: ReactNode
  onBack?: () => void
}

const GLOW: Record<AccentColor, string> = {
  money: 'shadow-[0_0_14px_rgb(16_185_129/0.9)]',
  gold: 'shadow-[0_0_14px_rgb(245_158_11/0.9)]',
  vip: 'shadow-[0_0_14px_rgb(59_130_246/0.9)]',
  crisis: 'shadow-[0_0_14px_rgb(239_68_68/0.9)]',
}

/**
 * Navegação do modo: sidebar fixa no desktop largo (lg), abas no topo em tablets
 * e barra inferior estilo app nativo no celular. Quem usa precisa de `lg:pl-64` no contêiner da tela.
 */
export function TabNav<T extends string>({ tabs, active, onChange, accent, brand, footer, onBack }: TabNavProps<T>) {
  const a = ACCENTS[accent]
  const renderBadge = (badge?: number) =>
    badge ? (
      <span className="absolute -top-1.5 -right-2 flex h-4 min-w-4 items-center justify-center rounded-full bg-crisis px-1 font-mono text-[10px] font-bold text-white ring-2 ring-bg">
        {badge}
      </span>
    ) : null

  return (
    <>
      {/* Desktop: sidebar */}
      <aside
        aria-label="Navegação do modo"
        className="glass-bar fixed inset-y-0 left-0 z-40 hidden w-64 flex-col border-r border-white/[0.06] lg:flex"
      >
        <div className={`pointer-events-none absolute -top-24 -left-24 h-64 w-64 rounded-full blur-3xl ${a.softBg}`} />
        <div className="pointer-events-none absolute inset-y-0 right-0 w-px bg-gradient-to-b from-transparent via-white/10 to-transparent" />
        {onBack ? (
          <button
            type="button"
            onClick={onBack}
            className="relative mx-4 mt-4 flex items-center gap-1.5 self-start rounded-lg px-2 py-1 text-xs text-muted transition hover:text-white"
          >
            <ArrowLeft size={14} aria-hidden="true" /> Voltar ao Hub
          </button>
        ) : null}
        {brand ? <div className="relative px-4 pt-3 pb-4">{brand}</div> : null}
        <nav className="relative flex-1 space-y-1 px-3" aria-label="Seções">
          {tabs.map((t) => {
            const isActive = t.id === active
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => onChange(t.id)}
                data-tutorial={`tab-${t.id}`}
                aria-current={isActive ? 'page' : undefined}
                className={`group relative flex min-h-11 w-full items-center gap-3 rounded-xl px-3 py-2.5 font-display text-[17px] font-bold tracking-[0.08em] transition duration-200 ${
                  isActive
                    ? `bg-gradient-to-r from-white/[0.08] to-transparent ${a.text} shadow-[inset_0_1px_0_rgb(255_255_255/0.05)]`
                    : 'text-zinc-400 hover:bg-white/[0.04] hover:text-white'
                }`}
              >
                <span
                  className={`absolute top-2 bottom-2 left-0 w-1 rounded-full transition ${isActive ? `${a.bg} ${GLOW[accent]}` : 'bg-transparent'}`}
                  aria-hidden="true"
                />
                <span className="relative">
                  <t.icon size={18} aria-hidden="true" />
                  {renderBadge(t.badge)}
                </span>
                {t.label}
              </button>
            )
          })}
        </nav>
        {footer ? <div className="relative border-t border-white/5 px-4 py-3">{footer}</div> : null}
      </aside>

      {/* Tablet: abas no topo */}
      <nav aria-label="Seções" className="mx-auto mt-3 hidden max-w-5xl px-4 sm:block lg:hidden">
        <div className="glass flex gap-1 rounded-2xl p-1">
        {tabs.map((t) => {
          const isActive = t.id === active
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => onChange(t.id)}
              data-tutorial={`tab-${t.id}`}
              aria-current={isActive ? 'page' : undefined}
              className={`relative flex min-h-11 flex-1 items-center justify-center gap-2 rounded-xl px-3 py-2 font-display text-[15px] font-bold tracking-[0.08em] transition duration-200 ${
                isActive ? `${a.softBg} ${a.text} ring-1 ring-current/30` : 'text-muted hover:bg-white/5 hover:text-white'
              }`}
            >
              <t.icon size={16} aria-hidden="true" />
              {t.label}
              {renderBadge(t.badge)}
            </button>
          )
        })}
        </div>
      </nav>

      {/* Celular: barra inferior fixa */}
      <nav
        aria-label="Seções"
        className="glass-bar fixed inset-x-0 bottom-0 z-40 overflow-x-hidden border-t border-white/10 pb-[env(safe-area-inset-bottom)] sm:hidden"
      >
        <div className="grid" style={{ gridTemplateColumns: `repeat(${tabs.length}, minmax(0, 1fr))` }}>
          {tabs.map((t) => {
            const isActive = t.id === active
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => onChange(t.id)}
                data-tutorial={`tab-${t.id}`}
                aria-current={isActive ? 'page' : undefined}
                className={`relative flex min-w-0 flex-col items-center gap-1 pt-2.5 pb-2 transition active:scale-95 ${isActive ? a.text : 'text-zinc-500'}`}
              >
                <span
                  className={`absolute top-0 h-0.5 w-8 rounded-full transition ${isActive ? `${a.bg} ${GLOW[accent]}` : 'bg-transparent'}`}
                  aria-hidden="true"
                />
                <span
                  className={`relative flex h-8 w-14 items-center justify-center rounded-full transition duration-300 ease-[var(--ease-out-expo)] ${
                    isActive ? `${a.softBg} scale-100` : 'scale-90'
                  }`}
                >
                  <t.icon size={22} strokeWidth={isActive ? 2.4 : 2} aria-hidden="true" />
                  {renderBadge(t.badge)}
                </span>
                <span className="max-w-full truncate px-0.5 font-display text-[11px] font-bold tracking-wider">{t.label}</span>
              </button>
            )
          })}
        </div>
      </nav>
    </>
  )
}
