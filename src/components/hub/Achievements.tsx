import { Lock, Trophy } from 'lucide-react'
import { useState } from 'react'
import { ACHIEVEMENTS as ALL_ACHIEVEMENTS, type AchievementMode } from '../../data/shared/achievements'
import { isModePlayable } from '../../data/shared/modes'
import { useSharedStore } from '../../stores/sharedStore'
import { MiniBar } from '../shared/ui'

const MODE_LABEL: Record<AchievementMode, string> = { agent: 'Empresário', president: 'Cartola', player: 'Da Várzea ao Topo', fans: 'Rei da Arquibancada', cross: 'Cruzadas' }

// Só entram na contagem as conquistas dos modos liberados (e as cruzadas); as dos modos "Em breve" voltam quando eles abrirem.
const ACHIEVEMENTS = ALL_ACHIEVEMENTS.filter((a) => a.mode === 'cross' || isModePlayable(a.mode))
const MODES: AchievementMode[] = (['agent', 'president', 'player', 'fans', 'cross'] as AchievementMode[]).filter((m) => m === 'cross' || isModePlayable(m))

export function Achievements() {
  const unlocked = useSharedStore((s) => s.achievements)
  const [open, setOpen] = useState(false)
  const count = ACHIEVEMENTS.filter((a) => unlocked[a.id]).length

  return (
    <section aria-label="Conquistas" className="glass rounded-3xl p-4">
      <button type="button" onClick={() => setOpen((v) => !v)} aria-expanded={open} className="flex w-full items-center gap-3 text-left">
        <Trophy size={20} className="shrink-0 text-gold" aria-hidden="true" />
        <div className="flex-1">
          <div className="flex items-center justify-between text-sm font-semibold">
            <span>Conquistas</span>
            <span className="text-gold tabular-nums">
              {count}/{ACHIEVEMENTS.length}
            </span>
          </div>
          <div className="mt-1.5">
            <MiniBar value={count} max={ACHIEVEMENTS.length} accent="gold" />
          </div>
        </div>
        <span className="text-xs text-muted">{open ? 'Fechar' : 'Ver'}</span>
      </button>
      {open ? (
        <div className="mt-4 space-y-4">
          {MODES.map((mode) => (
            <div key={mode}>
              <h3 className="mb-2 text-[11px] font-semibold tracking-widest text-muted uppercase">{MODE_LABEL[mode]}</h3>
              <ul className="grid gap-2 sm:grid-cols-2">
                {ACHIEVEMENTS.filter((a) => a.mode === mode).map((a) => {
                  const at = unlocked[a.id]
                  return (
                    <li
                      key={a.id}
                      className={`flex items-start gap-2 rounded-xl border p-2.5 ${at ? 'border-gold/50 bg-gold/10' : 'border-line bg-bg/40 opacity-70'}`}
                    >
                      {at ? (
                        <Trophy size={16} className="mt-0.5 shrink-0 text-gold" aria-hidden="true" />
                      ) : (
                        <Lock size={16} className="mt-0.5 shrink-0 text-muted" aria-hidden="true" />
                      )}
                      <div>
                        <div className={`text-sm font-semibold ${at ? 'text-gold' : ''}`}>{a.name}</div>
                        <div className="text-xs text-muted">{a.description}</div>
                        {at ? <div className="mt-0.5 text-[10px] text-muted">{new Date(at).toLocaleDateString('pt-BR')}</div> : null}
                      </div>
                    </li>
                  )
                })}
              </ul>
            </div>
          ))}
        </div>
      ) : null}
    </section>
  )
}
