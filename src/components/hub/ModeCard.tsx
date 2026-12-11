import { ArrowUpRight, Eye, HardDrive, Lock } from 'lucide-react'
import type { GameModeDefinition } from '../../types/game'
import type { AccentColor } from '../../types/game'
import { trackSpotlight } from '../../lib/motion'
import { ACCENTS } from '../shared/accent'
import { ModeIcon } from '../shared/ModeIcon'

interface ModeCardProps {
  mode: GameModeDefinition
  status: string | null
  index: number
  onSelect: () => void
}

const HEX: Record<AccentColor, string> = {
  money: '#10b981',
  gold: '#f5a524',
  vip: '#4f8cff',
  crisis: '#f04848',
}

/** Ilustração do card: refletores sobre o gramado à noite, na cor do modo. */
function ModeArt({ accent, locked }: { accent: AccentColor; locked: boolean }) {
  const c = HEX[accent]
  const id = `art-${accent}`
  return (
    <svg
      viewBox="0 0 400 160"
      preserveAspectRatio="xMidYMid slice"
      className={`absolute inset-0 h-full w-full transition duration-700 ease-[var(--ease-out-expo)] group-hover:scale-[1.04] ${locked ? 'opacity-40 grayscale' : ''}`}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={`${id}-beam`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={c} stopOpacity="0.4" />
          <stop offset="1" stopColor={c} stopOpacity="0" />
        </linearGradient>
        <linearGradient id={`${id}-pitch`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#0b3b2e" stopOpacity="0" />
          <stop offset="1" stopColor="#0b3b2e" stopOpacity="0.9" />
        </linearGradient>
        <radialGradient id={`${id}-glow`} cx="0.5" cy="0.75" r="0.5">
          <stop offset="0" stopColor={c} stopOpacity="0.28" />
          <stop offset="1" stopColor={c} stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="400" height="160" fill={`url(#${id}-glow)`} />
      {/* Feixes dos refletores */}
      <polygon points="40,10 70,10 190,160 -40,160" fill={`url(#${id}-beam)`} />
      <polygon points="330,10 360,10 440,160 210,160" fill={`url(#${id}-beam)`} />
      {/* Torres */}
      <g fill="#fafafa" opacity="0.92">
        <rect x="44" y="4" width="22" height="10" rx="2" />
        <rect x="334" y="4" width="22" height="10" rx="2" />
      </g>
      {/* Arquibancada */}
      <path d="M0 98 Q200 60 400 98 L400 112 Q200 76 0 112 Z" fill="#ffffff" opacity="0.06" />
      {/* Gramado em perspectiva */}
      <path d="M0 112 Q200 78 400 112 L400 160 L0 160 Z" fill={`url(#${id}-pitch)`} />
      <g stroke="#ffffff" strokeOpacity="0.14" fill="none">
        <path d="M0 140 Q200 104 400 140" />
        <ellipse cx="200" cy="128" rx="46" ry="10" />
        <line x1="200" y1="95" x2="200" y2="160" />
      </g>
    </svg>
  )
}

export function ModeCard({ mode, status, index, onSelect }: ModeCardProps) {
  const a = ACCENTS[mode.accent]
  const locked = mode.availability === 'locked'
  const number = String(index + 1).padStart(2, '0')

  return (
    <button
      type="button"
      onClick={onSelect}
      onPointerMove={trackSpotlight}
      aria-label={`${mode.name}: ${locked ? 'ver prévia' : status ? 'continuar carreira' : 'jogar'}`}
      className={`mode-card glass spotlight group relative flex h-full flex-col overflow-hidden rounded-[var(--radius-card)] text-left transition duration-300 ease-[var(--ease-out-expo)] focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-bg focus-visible:outline-none active:scale-[0.99] ${a.ring} ${
        locked ? 'text-zinc-400' : `${a.text} hover:-translate-y-1 hover:border-current/30 hover:shadow-[0_28px_60px_-28px_currentColor]`
      }`}
    >
      {/* Capa ilustrada */}
      <div className="relative h-36 overflow-hidden border-b border-white/[0.06] bg-gradient-to-b from-black/70 to-transparent sm:h-40">
        <ModeArt accent={mode.accent} locked={locked} />
        <div className="absolute inset-0 bg-gradient-to-t from-surface-1/90 via-transparent to-transparent" aria-hidden="true" />

        <span className="absolute top-3 left-4 font-display text-xs font-bold tracking-[0.3em] text-white/50" aria-hidden="true">
          MODO {number}
        </span>
        <span
          className={`absolute top-3 right-3 flex items-center gap-1 rounded-full border bg-black/60 px-2.5 py-1 font-display text-[11px] font-bold tracking-[0.18em] uppercase backdrop-blur-sm ${
            locked ? 'border-white/10 text-muted' : `${a.border} ${a.text}`
          }`}
        >
          {locked ? <Lock size={11} aria-hidden="true" /> : null}
          {mode.badge}
        </span>

        <div
          className={`absolute bottom-3 left-4 flex h-14 w-14 items-center justify-center rounded-2xl border ${a.border} bg-black/70 backdrop-blur-sm transition duration-500 ease-[var(--ease-out-expo)] group-hover:-translate-y-0.5 group-hover:rotate-[-4deg] ${
            locked ? 'opacity-60 grayscale' : 'shadow-[0_0_34px_-6px_currentColor]'
          }`}
        >
          <ModeIcon icon={mode.icon} size={28} className={a.text} />
        </div>
      </div>

      <div className="relative flex flex-1 flex-col gap-5 p-5 pt-4 text-white">
        <div className={locked ? 'opacity-75' : ''}>
          <h2 className="font-display text-[2rem] leading-[0.95] font-extrabold tracking-wide text-white">{mode.name}</h2>
          <p className={`mt-1.5 text-sm font-semibold ${a.text}`}>{mode.tagline}</p>
          <p className="mt-3 text-sm leading-relaxed text-muted">{mode.description}</p>
        </div>

        <ul className={`-mt-1 flex flex-wrap gap-1.5 ${locked ? 'opacity-60' : ''}`}>
          {mode.highlights.map((h) => (
            <li key={h} className="rounded-md border border-white/[0.07] bg-white/[0.03] px-2 py-1 text-[11px] font-medium text-zinc-300">
              {h}
            </li>
          ))}
        </ul>

        <div className="mt-auto flex items-center justify-between gap-3 border-t border-white/[0.06] pt-4">
          <span className="flex min-w-0 items-center gap-1.5 text-xs text-muted">
            {status ? (
              <>
                <span className="relative flex h-2 w-2 shrink-0" aria-hidden="true">
                  <span className="absolute inset-0 animate-ping rounded-full bg-money/60 motion-reduce:hidden" />
                  <span className="relative h-2 w-2 rounded-full bg-money" />
                </span>
                <HardDrive size={12} className="shrink-0" aria-hidden="true" />
                <span className="truncate">{status}</span>
              </>
            ) : locked ? (
              'Toque para ver a prévia'
            ) : (
              'Nenhuma carreira salva'
            )}
          </span>
          <span
            className={`flex min-h-10 shrink-0 items-center gap-1 rounded-xl px-3.5 py-2 font-display text-[15px] font-bold tracking-[0.1em] uppercase transition duration-300 ${
              locked ? 'border border-white/10 text-zinc-300' : `${a.button} shadow-[inset_0_1px_0_rgb(255_255_255/0.25)]`
            }`}
          >
            {locked ? (
              <>
                <Eye size={15} aria-hidden="true" /> Prévia
              </>
            ) : (
              <>
                {status ? 'Continuar' : 'Jogar'}
                <ArrowUpRight size={16} className="transition duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />
              </>
            )}
          </span>
        </div>
      </div>
    </button>
  )
}
