import { FastForward, Pause, Play, Star } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { ATHLETE_ID, athleteLine, buildAgentMatch, markWatched } from '../../lib/agentMatch'
import { resumeSecondHalf, simulateToEnd, stepMinute, type LiveMatch } from '../../lib/matchEngine'
import { matchRating } from '../../lib/presidentEngine'
import { useAgentStore } from '../../stores/agentStore'
import { notify } from '../../stores/toastStore'
import type { AgentPlayer } from '../../types/agent'
import { ClubCrest, RivalBadge } from '../president/ClubCrest'
import { Modal } from '../shared/Modal'
import { ActionButton } from '../shared/ui'
import { LiveMatchHUD } from '../ui/LiveMatchHUD'

const SPEEDS = [
  { label: '1x', ms: 600 },
  { label: '2x', ms: 280 },
  { label: '4x', ms: 120 },
]

/** Assistir ao jogo do clube do seu atleta, como no Cartola: ele em destaque e nota no apito final. */
export function AgentMatchModal({ player, onClose }: { player: AgentPlayer; onClose: () => void }) {
  const agencyName = useAgentStore((s) => s.profile?.agencyName ?? 'Agência')
  const setup = useMemo(() => buildAgentMatch(player, agencyName), [player.id]) // eslint-disable-line react-hooks/exhaustive-deps
  const [match, setMatch] = useState<LiveMatch>(setup.match)
  const [paused, setPaused] = useState(false)
  const [speed, setSpeed] = useState(1)
  const [result, setResult] = useState<{ rating: number; message: string } | null>(null)

  const running = !paused && (match.status === 'first' || match.status === 'second')
  useEffect(() => {
    if (!running) return
    const id = window.setInterval(() => setMatch((m) => stepMinute(m, setup.squad)), SPEEDS[speed]?.ms ?? 280)
    return () => window.clearInterval(id)
  }, [running, speed, setup.squad])

  // Apito final: nota do atleta e efeito na carreira (uma vez por partida).
  useEffect(() => {
    if (match.status !== 'finished' || result) return
    const line = athleteLine(match)
    const outcome = match.scoreUser > match.scoreOpp ? 'W' : match.scoreUser === match.scoreOpp ? 'D' : 'L'
    const sp = setup.squad.find((p) => p.id === ATHLETE_ID)
    let rating = sp ? matchRating(sp, outcome, line.goals, match.derby) : 6
    rating = Math.max(3, Math.min(10, Math.round((rating + line.assists * 0.5 - (line.sentOff ? 1.5 : 0)) * 10) / 10))
    markWatched(player.id)
    const r = useAgentStore.getState().applyWatchedMatch(player.id, rating, line.goals, line.assists, outcome === 'W')
    setResult({ rating, message: r.message })
    notify(r, 'Jogo do atleta')
  }, [match, result, player.id, setup.squad])

  const name = (id: string) => (id === ATHLETE_ID ? `${player.nickname} ★` : (setup.squad.find((p) => p.id === id)?.nickname ?? '?'))
  const line = athleteLine(match)
  const onField = match.onField.includes(ATHLETE_ID)
  const athleteEvents = match.events.filter((e) => e.text.includes(player.nickname)).slice(-4).reverse()

  const close = () => {
    if (match.status !== 'finished') {
      // Sair no meio: o jogo termina simulado e a nota conta do mesmo jeito.
      setMatch((m) => simulateToEnd(m.status === 'halftime' ? resumeSecondHalf(m) : m, setup.squad))
      return
    }
    onClose()
  }

  return (
    <Modal open size="lg" title={`${player.nickname} em campo`} onClose={close}>
      <div className="p-4">
        <div className="mt-9">
          <LiveMatchHUD
            derbyLabel={match.derby ? 'Clássico' : null}
            match={match}
            userShort={setup.clubShort}
            userBadge={<ClubCrest short={setup.clubShort} colors={setup.clubColors} size={40} />}
            oppBadge={<RivalBadge short={match.opponentShort} color={setup.opponentColor} size={40} />}
            competition={`${setup.competition} · ${setup.clubName} ${match.home ? 'em casa' : 'fora'}`}
            scorerName={name}
          />
        </div>

        <div className="mt-3 flex items-center gap-3 rounded-2xl border border-gold/40 bg-gold/10 p-3">
          <Star size={18} className="shrink-0 text-gold" aria-hidden="true" />
          <div className="min-w-0 flex-1 text-xs">
            <div className="font-semibold text-gold">
              {player.nickname} · {player.position} · {player.overall}
            </div>
            <div className="text-muted">
              {line.sentOff ? 'Expulso' : line.injured ? 'Saiu lesionado' : onField ? 'Em campo' : 'No banco'} · {line.goals} gol(s) ·{' '}
              {line.assists} assist.
            </div>
            {athleteEvents.length ? (
              <ul className="mt-1 space-y-0.5 text-[11px] text-zinc-300">
                {athleteEvents.map((e) => (
                  <li key={e.id}>
                    {e.minute}' {e.text}
                  </li>
                ))}
              </ul>
            ) : null}
          </div>
          {result ? (
            <div className="text-center">
              <div className="text-[10px] tracking-widest text-muted uppercase">Nota</div>
              <div className={`font-display text-3xl ${result.rating >= 7 ? 'text-money' : result.rating >= 6 ? 'text-gold' : 'text-crisis'}`}>
                {result.rating.toFixed(1)}
              </div>
            </div>
          ) : null}
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-1.5">
          {match.status === 'finished' ? (
            <ActionButton accent="gold" size="sm" onClick={onClose}>
              Fechar
            </ActionButton>
          ) : match.status === 'halftime' ? (
            <ActionButton accent="gold" size="sm" onClick={() => setMatch((m) => resumeSecondHalf(m))}>
              <Play size={12} aria-hidden="true" /> Segundo tempo
            </ActionButton>
          ) : (
            <ActionButton size="sm" variant="ghost" onClick={() => setPaused((p) => !p)}>
              {paused ? <Play size={12} aria-hidden="true" /> : <Pause size={12} aria-hidden="true" />}
              {paused ? 'Continuar' : 'Pausar'}
            </ActionButton>
          )}
          {match.status !== 'finished'
            ? SPEEDS.map((sp, i) => (
                <button
                  key={sp.label}
                  type="button"
                  aria-pressed={speed === i}
                  onClick={() => setSpeed(i)}
                  className={`min-h-9 rounded-lg border px-2 text-xs ${speed === i ? 'border-money text-money' : 'border-line text-muted'}`}
                >
                  {sp.label}
                </button>
              ))
            : null}
          {match.status !== 'finished' ? (
            <ActionButton size="sm" variant="ghost" onClick={close}>
              <FastForward size={12} aria-hidden="true" /> Ir para o fim
            </ActionButton>
          ) : null}
        </div>
        <p className="mt-2 text-[10px] text-muted">
          A nota mexe na forma, na moral e no hype do atleta, e o hype pesa nas propostas. Um jogo por atleta a cada 6 minutos.
        </p>
      </div>
    </Modal>
  )
}
