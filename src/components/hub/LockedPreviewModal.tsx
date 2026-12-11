import { Lock } from 'lucide-react'
import type { GameModeDefinition } from '../../types/game'
import { ACCENTS } from '../shared/accent'
import { Modal } from '../shared/Modal'
import { ModeIcon } from '../shared/ModeIcon'

interface LockedPreviewModalProps {
  mode: GameModeDefinition | null
  onClose: () => void
}

export function LockedPreviewModal({ mode, onClose }: LockedPreviewModalProps) {
  if (!mode) return null
  const a = ACCENTS[mode.accent]

  return (
    <Modal open title={`Prévia: ${mode.name}`} onClose={onClose}>
      <div className={`relative overflow-hidden border-b border-line p-6 ${a.softBg}`}>
        <div className="pitch-lines pointer-events-none absolute inset-0" />
        <div className="relative flex items-center gap-3">
          <div className={`flex h-14 w-14 items-center justify-center rounded-2xl border ${a.border} bg-bg/60`}>
            <ModeIcon icon={mode.icon} size={28} className={a.text} />
          </div>
          <div>
            <span className={`flex items-center gap-1 text-[11px] font-semibold tracking-wide uppercase ${a.text}`}>
              <Lock size={11} aria-hidden="true" /> {mode.badge}
            </span>
            <h2 className="font-display text-3xl leading-none tracking-wide">{mode.name}</h2>
          </div>
        </div>
        <p className="relative mt-4 text-sm leading-relaxed text-zinc-300">{mode.description}</p>
      </div>

      <div className="p-6">
        <h3 className="text-xs font-semibold tracking-widest text-muted uppercase">Mecânicas planejadas</h3>
        <ul className="mt-3 space-y-3">
          {mode.mechanics.map((m) => (
            <li key={m.title} className="flex gap-3 rounded-2xl border border-line bg-bg/50 p-3">
              <span className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${a.bg}`} aria-hidden="true" />
              <div>
                <div className="text-sm font-semibold">{m.title}</div>
                <div className="text-sm text-muted">{m.description}</div>
              </div>
            </li>
          ))}
        </ul>
        <p className="mt-5 text-center text-xs leading-relaxed text-muted">
          Em breve. Neste lançamento estão liberados Empresário da Bola e Cartola / Presidente. Se você já tinha uma carreira
          neste modo, ela continua salva e volta quando o modo abrir.
        </p>
        <button
          type="button"
          onClick={onClose}
          className="mt-4 w-full rounded-xl border border-line bg-bg py-3 text-sm font-semibold transition hover:bg-card-hover"
        >
          Voltar ao Hub
        </button>
      </div>
    </Modal>
  )
}
