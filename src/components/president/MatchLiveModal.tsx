import { ArrowRightLeft, FastForward, Pause, Play, Square } from 'lucide-react'
import { useEffect, useState } from 'react'
import { MAX_SUBS, MENTALITIES, type LiveEventKind, type Mentality } from '../../lib/matchEngine'
import { usePresidentStore } from '../../stores/presidentStore'
import { notify } from '../../stores/toastStore'
import { Modal } from '../shared/Modal'
import { ActionButton } from '../shared/ui'
import { ClubCrest, RivalBadge } from './ClubCrest'

const EVENT_STYLE: Record<LiveEventKind, string> = {
  goal: 'border-money/50 bg-money/10 text-money font-semibold',
  chance: 'border-line text-zinc-300',
  save: 'border-line text-zinc-400',
  yellow: 'border-gold/40 bg-gold/5 text-gold',
  red: 'border-crisis/50 bg-crisis/10 text-crisis font-semibold',
  injury: 'border-crisis/30 text-crisis',
  sub: 'border-vip/40 text-vip',
  whistle: 'border-line bg-bg text-white font-semibold',
  var: 'border-line text-zinc-400 italic',
  info: 'border-line text-zinc-400 italic',
  tactic: 'border-vip/30 text-vip',
}

const SPEEDS = [
  { label: '1x', ms: 700 },
  { label: '2x', ms: 330 },
  { label: '4x', ms: 140 },
]

export function MatchLiveModal() {
  const match = usePresidentStore((s) => s.liveMatch)
  const squad = usePresidentStore((s) => s.squad)
  const profile = usePresidentStore((s) => s.profile)
  const rivals = usePresidentStore((s) => s.rivals)
  const advance = usePresidentStore((s) => s.liveAdvance)
  const resume = usePresidentStore((s) => s.liveResume)
  const setMentality = usePresidentStore((s) => s.liveMentality)
  const substitute = usePresidentStore((s) => s.liveSubstitute)
  const simulateToEnd = usePresidentStore((s) => s.liveSimulateToEnd)
  const finish = usePresidentStore((s) => s.finishLiveMatch)
  const [paused, setPaused] = useState(false)
  const [speed, setSpeed] = useState(1)
  const [outId, setOutId] = useState<string | null>(null)

  const running = match !== null && !paused && (match.status === 'first' || match.status === 'second')

  useEffect(() => {
    if (!running) return
    const id = window.setInterval(() => advance(1), SPEEDS[speed]?.ms ?? 330)
    return () => window.clearInterval(id)
  }, [running, speed, advance])

  if (!match || !profile) return null
  const name = (id: string) => squad.find((p) => p.id === id)?.nickname ?? '?'
  const byId = (id: string) => squad.find((p) => p.id === id)
  const finished = match.status === 'finished'
  const half = match.status === 'halftime'
  const clock = match.minute > 90 ? `90+${match.minute - 90}'` : `${match.minute}'`
  const events = [...match.events].reverse()
  const userCrest = <ClubCrest short={profile.clubShort} colors={profile.colors} size={36} />
  const oppRival = rivals.find((r) => r.id === match.opponentId)
  const oppCrest = <RivalBadge short={match.opponentShort} color={oppRival?.color ?? '#3f3f46'} colors={oppRival?.colors} size={36} />

  const closeMatch = () => {
    const r = finish()
    if (!r.ok) notify(r)
  }

  return (
    <Modal open title="Partida ao vivo" onClose={() => setPaused(true)}>
      <div className="p-4">
        <div className="pr-10 text-[11px] font-semibold tracking-widest text-gold uppercase">
          Rodada {match.round} · {match.home ? 'em casa' : 'fora'} {match.derby ? '· CLÁSSICO' : ''}
        </div>

        <div className="mt-2 grid grid-cols-[1fr_auto_1fr] items-center gap-2 rounded-2xl border border-line bg-bg/70 p-3">
          <div className="flex min-w-0 items-center gap-2">
            {match.home ? userCrest : oppCrest}
            <span className="truncate text-sm font-semibold">{match.home ? profile.clubShort : match.opponentShort}</span>
          </div>
          <div className="text-center">
            <div className="font-display text-4xl leading-none tabular-nums">
              {match.home ? match.scoreUser : match.scoreOpp} × {match.home ? match.scoreOpp : match.scoreUser}
            </div>
            <div className={`text-xs font-semibold tabular-nums ${finished ? 'text-muted' : half ? 'text-gold' : 'text-money'}`}>
              {finished ? 'Encerrado' : half ? 'Intervalo' : clock}
            </div>
          </div>
          <div className="flex min-w-0 items-center justify-end gap-2">
            <span className="truncate text-sm font-semibold">{match.home ? match.opponentShort : profile.clubShort}</span>
            {match.home ? oppCrest : userCrest}
          </div>
        </div>

        <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-line" aria-hidden="true">
          <div
            className="h-full bg-money transition-all"
            style={{ width: `${Math.min(100, (match.minute / (90 + match.stoppage)) * 100)}%` }}
          />
        </div>

        {!finished ? (
          <div className="mt-3 flex flex-wrap items-center gap-1.5">
            {half ? (
              <ActionButton accent="gold" size="sm" onClick={resume}>
                <Play size={12} aria-hidden="true" /> Segundo tempo
              </ActionButton>
            ) : (
              <ActionButton size="sm" variant="ghost" onClick={() => setPaused((p) => !p)}>
                {paused ? <Play size={12} aria-hidden="true" /> : <Pause size={12} aria-hidden="true" />}
                {paused ? 'Continuar' : 'Pausar'}
              </ActionButton>
            )}
            {SPEEDS.map((sp, i) => (
              <button
                key={sp.label}
                type="button"
                onClick={() => setSpeed(i)}
                aria-pressed={speed === i}
                className={`rounded-lg border px-2 py-1 text-xs ${speed === i ? 'border-money text-money' : 'border-line text-muted'}`}
              >
                {sp.label}
              </button>
            ))}
            <ActionButton size="sm" variant="ghost" className="ml-auto" onClick={simulateToEnd}>
              <FastForward size={12} aria-hidden="true" /> Pular para o fim
            </ActionButton>
          </div>
        ) : null}

        {!finished ? (
          <div className="mt-3">
            <div className="text-[11px] font-semibold tracking-widest text-muted uppercase">Mentalidade</div>
            <div className="mt-1 grid grid-cols-5 gap-1">
              {(Object.keys(MENTALITIES) as Mentality[]).map((key) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setMentality(key)}
                  aria-pressed={match.mentality === key}
                  title={MENTALITIES[key].description}
                  className={`rounded-lg border px-1 py-1.5 text-[10px] font-semibold ${
                    match.mentality === key ? 'border-gold bg-gold/15 text-gold' : 'border-line text-muted'
                  }`}
                >
                  {MENTALITIES[key].label}
                </button>
              ))}
            </div>
            <p className="mt-1 text-[11px] text-muted">{MENTALITIES[match.mentality].description}</p>
          </div>
        ) : null}

        {!finished ? (
          <div className="mt-3">
            <div className="flex items-center justify-between text-[11px] font-semibold tracking-widest text-muted uppercase">
              <span className="flex items-center gap-1">
                <ArrowRightLeft size={12} aria-hidden="true" /> Substituições
              </span>
              <span>
                {match.subsLeft}/{MAX_SUBS} restantes
              </span>
            </div>
            {outId ? (
              <div className="mt-1">
                <p className="text-xs text-zinc-300">Quem entra no lugar de {name(outId)}?</p>
                <div className="mt-1 flex flex-wrap gap-1">
                  {match.bench.map((id) => {
                    const p = byId(id)
                    return (
                      <button
                        key={id}
                        type="button"
                        onClick={() => {
                          substitute(outId, id)
                          setOutId(null)
                        }}
                        className="rounded-lg border border-vip/40 px-2 py-1 text-xs text-vip"
                      >
                        {p?.position} {p?.nickname} ({p?.overall})
                      </button>
                    )
                  })}
                  <button
                    type="button"
                    onClick={() => setOutId(null)}
                    className="rounded-lg border border-line px-2 py-1 text-xs text-muted"
                  >
                    Cancelar
                  </button>
                </div>
              </div>
            ) : (
              <div className="mt-1 flex flex-wrap gap-1">
                {match.onField.map((id) => {
                  const p = byId(id)
                  const booked = match.yellow.includes(id)
                  const hurt = match.injured.includes(id)
                  return (
                    <button
                      key={id}
                      type="button"
                      disabled={match.subsLeft <= 0 || match.bench.length === 0}
                      onClick={() => setOutId(id)}
                      className={`rounded-lg border px-2 py-1 text-[11px] disabled:opacity-40 ${
                        hurt ? 'border-crisis text-crisis' : booked ? 'border-gold/60 text-gold' : 'border-line text-zinc-300'
                      }`}
                      title="Tirar do jogo"
                    >
                      {p?.position} {p?.nickname}
                      {booked ? ' 🟨' : ''}
                      {hurt ? ' 🚑' : ''}
                    </button>
                  )
                })}
              </div>
            )}
          </div>
        ) : null}

        <ul className="mt-3 max-h-64 space-y-1.5 overflow-y-auto pr-1" aria-live="polite">
          {events.map((e) => (
            <li key={e.id} className={`flex gap-2 rounded-xl border px-2.5 py-1.5 text-xs leading-snug ${EVENT_STYLE[e.kind]}`}>
              <span className="w-8 shrink-0 text-right tabular-nums opacity-70">{e.minute}'</span>
              <span>{e.text}</span>
            </li>
          ))}
        </ul>

        <div className="mt-3">
          {finished ? (
            <ActionButton accent="gold" className="w-full" onClick={closeMatch}>
              Ver relatório da rodada
            </ActionButton>
          ) : (
            <ActionButton variant="ghost" className="w-full" onClick={closeMatch}>
              <Square size={12} aria-hidden="true" /> Encerrar e simular o resto
            </ActionButton>
          )}
        </div>
      </div>
    </Modal>
  )
}
