import { ChevronRight, Eye, HardDrive, Lock } from 'lucide-react'
import type { GameModeDefinition } from '../../types/game'
import type { AccentColor } from '../../types/game'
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
  gold: '#f59e0b',
  vip: '#3b82f6',
  crisis: '#ef4444',
}

/** Ilustração do card: refletores sobre o gramado à noite, na cor do modo. */
function ModeArt({ accent, locked }: { accent: AccentColor; locked: boolean }) {
  const c = HEX[accent]
  const id = `art-${accent}`
  return (
    <svg viewBox="0 0 400 160" preserveAspectRatio="xMidYMid slice" className={`absolute inset-0 h-full w-full ${locked ? 'opacity-40 grayscale' : ''}`} aria-hidden="true">
      <defs>
        <linearGradient id={`${id}-beam`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={c} stopOpacity="0.35" />
          <stop offset="1" stopColor={c} stopOpacity="0" />
        </linearGradient>
        <linearGradient id={`${id}-pitch`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#0b3b2e" stopOpacity="0" />
          <stop offset="1" stopColor="#0b3b2e" stopOpacity="0.85" />
        </linearGradient>
      </defs>
      {/* Feixes dos refletores */}
      <polygon points="40,10 70,10 190,160 -40,160" fill={`url(#${id}-beam)`} />
      <polygon points="330,10 360,10 440,160 210,160" fill={`url(#${id}-beam)`} />
      {/* Torres */}
      <rect x="44" y="4" width="22" height="10" rx="2" fill="#fafafa" opacity="0.9" />
      <rect x="334" y="4" width="22" height="10" rx="2" fill="#fafafa" opacity="0.9" />
      {/* Arquibancada */}
      <path d="M0 98 Q200 60 400 98 L400 112 Q200 76 0 112 Z" fill="#ffffff" opacity="0.05" />
      {/* Gramado em perspectiva */}
      <path d="M0 112 Q200 78 400 112 L400 160 L0 160 Z" fill={`url(#${id}-pitch)`} />
      <g stroke="#ffffff" strokeOpacity="0.12" fill="none">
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

  return (
    <button
      type="button"
      onClick={onSelect}
      style={{ animationDelay: `${index * 80}ms` }}
      className={`glass animate-fade-up group relative flex h-full flex-col overflow-hidden rounded-3xl text-left transition duration-300 hover:-translate-y-1 focus-visible:ring-2 focus-visible:outline-none active:scale-[0.99] ${a.ring} ${
        locked ? '' : 'hover:shadow-[0_24px_60px_-20px_currentColor]'
      } ${locked ? '' : a.text}`}
    >
      {/* Capa ilustrada */}
      <div className="relative h-32 overflow-hidden border-b border-white/5 bg-gradient-to-b from-black/60 to-transparent sm:h-36">
        <ModeArt accent={mode.accent} locked={locked} />
        <div className="absolute inset-0 flex items-center justify-center">
          <div
            className={`flex h-16 w-16 items-center justify-center rounded-2xl border ${a.border} bg-black/60 backdrop-blur-sm transition duration-300 group-hover:scale-110 ${
              locked ? 'opacity-60 grayscale' : 'shadow-[0_0_30px_-4px_currentColor]'
            }`}
          >
            <ModeIcon icon={mode.icon} size={32} className={a.text} />
          </div>
        </div>
        <span
          className={`absolute top-3 right-3 flex items-center gap-1 rounded-full border bg-black/60 px-2.5 py-1 font-display text-[11px] font-bold tracking-widest uppercase backdrop-blur-sm ${
            locked ? 'border-white/10 text-muted' : `${a.border} ${a.text}`
          }`}
        >
          {locked ? <Lock size={11} aria-hidden="true" /> : null}
          {mode.badge}
        </span>
      </div>

      <div className="relative flex flex-1 flex-col p-5 pt-4 text-white">
        <div className={locked ? 'opacity-70' : ''}>
          <h2 className="font-display text-3xl leading-none font-bold tracking-wide text-white">{mode.name}</h2>
          <p className={`mt-1.5 text-sm font-medium ${a.text}`}>{mode.tagline}</p>
          <p className="mt-3 text-sm leading-relaxed text-muted">{mode.description}</p>
        </div>

        <ul className={`mt-4 flex flex-wrap gap-1.5 ${locked ? 'opacity-60' : ''}`}>
          {mode.highlights.map((h) => (
            <li key={h} className="rounded-lg border border-white/5 bg-black/40 px-2 py-1 text-[11px] text-zinc-300">
              {h}
            </li>
          ))}
        </ul>

        <div className="mt-auto flex items-center justify-between gap-2 pt-5">
          <span className="flex min-w-0 items-center gap-1.5 text-xs text-muted">
            {status ? (
              <>
                <span className="h-2 w-2 shrink-0 rounded-full bg-money shadow-[0_0_8px_rgb(16_185_129/0.9)]" aria-hidden="true" />
                <HardDrive size={12} className="shrink-0" aria-hidden="true" />
                <span className="truncate">Save local · {status}</span>
              </>
            ) : locked ? (
              'Toque para ver a prévia'
            ) : (
              'Nenhuma carreira salva'
            )}
          </span>
          <span
            className={`flex shrink-0 items-center gap-1 rounded-xl px-3 py-2 font-display text-sm font-bold tracking-wider uppercase transition ${
              locked ? 'border border-white/10 text-zinc-300' : a.button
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
      </div>
    </button>
  )
}
