import { derbyName } from '../../data/realClubs'
import { ArrowRightLeft, FastForward, Pause, Play, Square } from 'lucide-react'
import { useEffect, useState } from 'react'
import { MAX_SUBS, MENTALITIES, statsOf, type Mentality } from '../../lib/matchEngine'
import { getDivision } from '../../data/president/divisions'
import { LiveMatchHUD } from '../ui/LiveMatchHUD'
import { pickLiveDecision, type LiveDecision } from '../../data/president/liveDecisions'
import { LiveDecisionCard } from './LiveDecisionCard'
import { usePresidentStore, userNextMatch } from '../../stores/presidentStore'
import { notify } from '../../stores/toastStore'
import { Modal } from '../shared/Modal'
import { ActionButton } from '../shared/ui'
import { ClubCrest, RivalBadge } from './ClubCrest'

const SPEEDS = [
  { label: '1x', ms: 700 },
  { label: '2x', ms: 330 },
  { label: '4x', ms: 140 },
]

function StatRow({ label, a, b }: { label: string; a: number; b: number }) {
  const total = a + b
  const pa = total === 0 ? 50 : Math.round((a / total) * 100)
  return (
    <div className="grid grid-cols-[2rem_1fr_2rem] items-center gap-2 text-[11px]">
      <span className="text-right font-semibold tabular-nums">{a}</span>
      <div>
        <div className="text-center text-[10px] tracking-widest text-muted uppercase">{label}</div>
        <div className="mt-0.5 flex h-1.5 overflow-hidden rounded-full bg-white/10" role="img" aria-label={`${label}: ${a} a ${b}`}>
          <div className="bg-money" style={{ width: `${pa}%` }} />
          <div className="bg-crisis/70" style={{ width: `${100 - pa}%` }} />
        </div>
      </div>
      <span className="font-semibold tabular-nums">{b}</span>
    </div>
  )
}

function MatchStatsBar({ stats, short, oppShort }: { stats: ReturnType<typeof statsOf>; short: string; oppShort: string }) {
  return (
    <div className="mt-3 space-y-1.5 rounded-xl border border-line bg-black/30 p-2.5">
      <div className="flex justify-between text-[10px] font-semibold tracking-widest text-muted uppercase">
        <span>{short}</span>
        <span>Estatísticas</span>
        <span>{oppShort}</span>
      </div>
      <StatRow label="Finalizações" a={stats.shotsUser} b={stats.shotsOpp} />
      <StatRow label="Escanteios" a={stats.cornersUser} b={stats.cornersOpp} />
      <StatRow label="Pênaltis" a={stats.penaltiesUser} b={stats.penaltiesOpp} />
    </div>
  )
}

export function MatchLiveModal() {
  const match = usePresidentStore((s) => s.liveMatch)
  const squad = usePresidentStore((s) => s.squad)
  const profile = usePresidentStore((s) => s.profile)
  const rivals = usePresidentStore((s) => s.rivals)
  const division = usePresidentStore((s) => s.division)
  const phase = usePresidentStore((s) => s.phase)
  const estadual = usePresidentStore((s) => s.estadual)
  const fixtures = usePresidentStore((s) => s.fixtures)
  const round = usePresidentStore((s) => s.round)
  const advance = usePresidentStore((s) => s.liveAdvance)
  const resume = usePresidentStore((s) => s.liveResume)
  const setMentality = usePresidentStore((s) => s.liveMentality)
  const substitute = usePresidentStore((s) => s.liveSubstitute)
  const simulateToEnd = usePresidentStore((s) => s.liveSimulateToEnd)
  const finish = usePresidentStore((s) => s.finishLiveMatch)
  const [paused, setPaused] = useState(false)
  const [speed, setSpeed] = useState(1)
  const [outId, setOutId] = useState<string | null>(null)
  const liveDecision = usePresidentStore((s) => s.liveDecision)
  const [decision, setDecision] = useState<LiveDecision | null>(null)
  const [used, setUsed] = useState<string[]>([])

  const running = match !== null && !paused && !decision && (match.status === 'first' || match.status === 'second')

  // Decisões rápidas: até duas por jogo, sorteadas minuto a minuto.
  const minute = match?.minute ?? 0
  useEffect(() => {
    if (!match || decision || used.length >= 2 || (match.status !== 'first' && match.status !== 'second')) return
    if (Math.random() > 0.045) return
    const d = pickLiveDecision(match.minute, match.scoreUser, match.scoreOpp, used)
    if (d) {
      setDecision(d)
      setUsed((u) => [...u, d.id])
    }
  }, [minute]) // eslint-disable-line react-hooks/exhaustive-deps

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
  const userCrest = <ClubCrest short={profile.clubShort} colors={profile.colors} size={40} />
  const oppRival = rivals.find((r) => r.id === match.opponentId) ?? estadual?.clubs.find((c) => c.id === match.opponentId)
  const next = userNextMatch({ phase, estadual, fixtures, round, rivals, division })
  const derbyLabel = derbyName(profile.realClubId, oppRival?.realId)
  const oppCrest = <RivalBadge short={match.opponentShort} color={oppRival?.color ?? '#3f3f46'} colors={oppRival?.colors} size={40} />

  const closeMatch = () => {
    const r = finish()
    if (!r.ok) notify(r)
  }

  return (
    <Modal open size="lg" title="Partida ao vivo" onClose={() => setPaused(true)}>
      <div className="p-4">
        <div className="mt-9">
          <LiveMatchHUD
            derbyLabel={derbyLabel}
            match={match}
            userShort={profile.clubShort}
            userBadge={userCrest}
            oppBadge={oppCrest}
            competition={`${next?.competition === 'estadual' ? next.title.replace('Campeonato ', '') : getDivision(division).short} · ${next?.label ?? `Rodada ${match.round}`} · ${match.home ? 'em casa' : 'fora'}`}
            scorerName={name}
          />
        </div>

        {decision && !finished ? (
          <LiveDecisionCard
            decision={decision}
            onChoose={(o) => {
              liveDecision(o.effect)
              setDecision(null)
            }}
          />
        ) : null}

        <MatchStatsBar stats={statsOf(match)} short={profile.clubShort} oppShort={match.opponentShort} />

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
