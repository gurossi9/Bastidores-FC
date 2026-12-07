import { ChevronRight, Eye, Lock } from 'lucide-react'
import type { GameModeDefinition } from '../../types/game'
import { ACCENTS } from '../shared/accent'
import { ModeIcon } from '../shared/ModeIcon'

interface ModeCardProps {
  mode: GameModeDefinition
  status: string | null
  index: number
  onSelect: () => void
}

export function ModeCard({ mode, status, index, onSelect }: ModeCardProps) {
  const a = ACCENTS[mode.accent]
  const locked = mode.availability === 'locked'

  return (
    <button
      type="button"
      onClick={onSelect}
      style={{ animationDelay: `${index * 80}ms` }}
      className={`animate-fade-up group relative flex h-full flex-col overflow-hidden rounded-3xl border bg-card p-5 text-left transition duration-300 hover:-translate-y-0.5 hover:bg-card-hover focus-visible:ring-2 focus-visible:outline-none ${a.ring} ${
        locked ? 'border-line' : `${a.border} hover:shadow-[0_0_40px_-12px] hover:shadow-current`
      }`}
    >
      <div className="pitch-lines pointer-events-none absolute inset-0 opacity-60" />
      <div className={`pointer-events-none absolute -top-16 -right-16 h-40 w-40 rounded-full blur-3xl ${a.softBg}`} />

      <div className="relative flex items-start justify-between gap-3">
        <div
          className={`flex h-12 w-12 items-center justify-center rounded-2xl border ${a.border} ${a.softBg} ${
            locked ? 'opacity-60 grayscale' : ''
          }`}
        >
          <ModeIcon icon={mode.icon} size={24} className={a.text} />
        </div>
        <span
          className={`flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-semibold tracking-wide uppercase ${
            locked ? 'border-line text-muted' : `${a.border} ${a.text}`
          }`}
        >
          {locked ? <Lock size={11} aria-hidden="true" /> : null}
          {mode.badge}
        </span>
      </div>

      <div className={`relative mt-4 ${locked ? 'opacity-70' : ''}`}>
        <h2 className="font-display text-3xl leading-none tracking-wide text-white">{mode.name}</h2>
        <p className={`mt-1.5 text-sm font-medium ${a.text}`}>{mode.tagline}</p>
        <p className="mt-3 text-sm leading-relaxed text-muted">{mode.description}</p>
      </div>

      <ul className={`relative mt-4 flex flex-wrap gap-1.5 ${locked ? 'opacity-60' : ''}`}>
        {mode.highlights.map((h) => (
          <li key={h} className="rounded-lg border border-line bg-bg/60 px-2 py-1 text-[11px] text-zinc-300">
            {h}
          </li>
        ))}
      </ul>

      <div className="relative mt-auto flex items-center justify-between pt-5">
        <span className="text-xs text-muted">{status ?? (locked ? 'Toque para ver a prévia' : 'Nenhuma carreira salva')}</span>
        <span
          className={`flex items-center gap-1 rounded-xl px-3 py-2 text-sm font-semibold transition ${
            locked ? 'border border-line text-zinc-300' : a.button
          }`}
        >
          {locked ? (
            <>
              <Eye size={15} aria-hidden="true" /> Prévia
            </>
          ) : (
            <>
              {status ? 'Continuar' : 'Jogar'} <ChevronRight size={16} aria-hidden="true" />
            </>
          )}
        </span>
      </div>
    </button>
  )
}
