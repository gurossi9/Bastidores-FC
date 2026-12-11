import { CalendarDays, FastForward, Play, Radio } from 'lucide-react'
import { useState } from 'react'
import { derbyName } from '../../data/realClubs'
import { formatDay } from '../../lib/calendar'
import { usePresidentStore, userNextMatch, type SimTarget } from '../../stores/presidentStore'
import { notify } from '../../stores/toastStore'
import { ActionButton } from '../shared/ui'
import { RivalBadge } from './ClubCrest'

const SIM_OPTIONS: { target: SimTarget | 'days7' | 'days30'; label: string; estadualOnly?: boolean; ligaOnly?: boolean }[] = [
  { target: 'days7', label: '+7 dias' },
  { target: 'days30', label: '+30 dias' },
  { target: 'estadual', label: 'Fim do Estadual', estadualOnly: true },
  { target: 'window', label: 'Próxima janela', ligaOnly: true },
  { target: 'turno', label: 'Fim do 1º turno', ligaOnly: true },
  { target: 'season', label: 'Fim da temporada' },
]

/** Card do próximo jogo: data, competição, jogar ao vivo, simular e avançar o calendário. */
export function PlayRoundButton() {
  const phase = usePresidentStore((s) => s.phase)
  const estadual = usePresidentStore((s) => s.estadual)
  const round = usePresidentStore((s) => s.round)
  const fixtures = usePresidentStore((s) => s.fixtures)
  const rivals = usePresidentStore((s) => s.rivals)
  const division = usePresidentStore((s) => s.division)
  const season = usePresidentStore((s) => s.season)
  const day = usePresidentStore((s) => s.day)
  const crises = usePresidentStore((s) => s.crises.length)
  const gameOver = usePresidentStore((s) => s.gameOver)
  const realClubId = usePresidentStore((s) => s.profile?.realClubId)
  const refereeRounds = usePresidentStore((s) => s.refereeRounds)
  const playRound = usePresidentStore((s) => s.playRound)
  const startLiveMatch = usePresidentStore((s) => s.startLiveMatch)
  const simulateUntil = usePresidentStore((s) => s.simulateUntil)
  const simulateDays = usePresidentStore((s) => s.simulateDays)
  const [menu, setMenu] = useState(false)

  const next = userNextMatch({ phase, estadual, fixtures, round, rivals, division })
  const opponent = next?.opponent
  const derbyLabel = next?.derby ? derbyName(realClubId, opponent?.realId) : null
  const blocked = crises > 0 || gameOver !== null

  const runSim = (target: (typeof SIM_OPTIONS)[number]['target']) => {
    setMenu(false)
    const r = target === 'days7' ? simulateDays(7) : target === 'days30' ? simulateDays(30) : simulateUntil(target)
    notify({ ok: r.ok, message: r.message })
  }

  return (
    <section className="rounded-3xl border border-gold/40 bg-gradient-to-br from-gold/10 to-card p-4">
      <div className="mb-2 flex items-center gap-1.5 text-[11px] text-muted">
        <CalendarDays size={12} aria-hidden="true" />
        <span>Hoje: {formatDay(season, day)}</span>
        {next ? <span className="ml-auto">Jogo: {formatDay(season, next.day)}</span> : null}
      </div>
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <div className="text-[11px] font-semibold tracking-widest text-gold uppercase">
            {next ? `${next.title} · ${next.label} · ${next.home ? 'em casa' : 'fora'}` : 'Sem jogo marcado'}
            {next?.derby ? ` · CLÁSSICO${derbyLabel ? ` · ${derbyLabel.toUpperCase()}` : ''}` : ''}
          </div>
          <div className="mt-1 flex items-center gap-2">
            {opponent ? <RivalBadge short={opponent.short} color={opponent.color} colors={opponent.colors} /> : null}
            <span className="truncate text-lg font-semibold">{opponent ? `vs ${opponent.name}` : 'Sem jogo'}</span>
          </div>
          <div className="mt-0.5 text-[11px] text-muted">
            Força do rival: {next?.strength ?? '—'}
            {refereeRounds > 0 ? ` · arbitragem "amiga" por ${refereeRounds} rodada(s)` : ''}
          </div>
        </div>
        <div className="flex shrink-0 flex-col gap-1.5">
          <ActionButton
            accent="gold"
            className="px-4 py-2.5"
            disabled={blocked}
            onClick={() => {
              const result = startLiveMatch()
              if (!result.ok) notify(result)
            }}
          >
            <Radio size={15} aria-hidden="true" /> Ao vivo
          </ActionButton>
          <div className="flex gap-1">
            <ActionButton
              size="sm"
              variant="ghost"
              disabled={blocked}
              onClick={() => {
                const result = playRound()
                if (!result.ok) notify(result)
              }}
            >
              <Play size={12} aria-hidden="true" /> Simular
            </ActionButton>
            <ActionButton
              size="sm"
              variant="ghost"
              disabled={blocked}
              aria-expanded={menu}
              aria-label="Simular até…"
              onClick={() => setMenu((m) => !m)}
            >
              <FastForward size={12} aria-hidden="true" />
            </ActionButton>
          </div>
        </div>
      </div>
      {menu && !blocked ? (
        <div className="mt-3 flex flex-wrap gap-1.5 rounded-2xl border border-line bg-black/30 p-2" role="menu" aria-label="Simular até">
          <span className="w-full text-[10px] font-semibold tracking-widest text-muted uppercase">Simular até…</span>
          {SIM_OPTIONS.filter((o) => (!o.estadualOnly || phase === 'estadual') && (!o.ligaOnly || phase === 'liga')).map((o) => (
            <button
              key={o.target}
              type="button"
              role="menuitem"
              onClick={() => runSim(o.target)}
              className="min-h-9 rounded-xl border border-line px-3 py-1.5 text-xs text-zinc-200 transition hover:border-gold/60 hover:text-gold"
            >
              {o.label}
            </button>
          ))}
          <p className="w-full text-[10px] text-muted">A simulação para se surgir uma crise ou ao fim da temporada.</p>
        </div>
      ) : null}
      {crises > 0 ? (
        <p className="mt-2 text-xs font-semibold text-crisis">Resolva as crises no Gabinete antes de entrar em campo.</p>
      ) : null}
    </section>
  )
}
