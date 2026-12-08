import { Flag, Goal, HeartPulse, Megaphone, MonitorPlay, Repeat2, ShieldCheck, Target, Timer, type LucideIcon } from 'lucide-react'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import type { LiveEvent, LiveEventKind, LiveMatch } from '../../lib/matchEngine'

const EVENT_ICON: Record<LiveEventKind, LucideIcon> = {
  goal: Goal,
  chance: Target,
  save: ShieldCheck,
  yellow: Flag,
  red: Flag,
  injury: HeartPulse,
  sub: Repeat2,
  whistle: Timer,
  var: MonitorPlay,
  info: Megaphone,
  tactic: Megaphone,
}

const EVENT_ROW: Record<LiveEventKind, string> = {
  goal: 'border-l-money bg-money/10 text-white font-semibold',
  chance: 'border-l-zinc-600 text-zinc-300',
  save: 'border-l-zinc-600 text-zinc-400',
  yellow: 'border-l-gold bg-gold/5 text-gold',
  red: 'border-l-crisis bg-crisis/10 text-crisis font-semibold',
  injury: 'border-l-crisis/60 text-red-300',
  sub: 'border-l-vip text-blue-300',
  whistle: 'border-l-white bg-white/5 text-white font-semibold',
  var: 'border-l-zinc-500 text-zinc-400 italic',
  info: 'border-l-zinc-700 text-zinc-400 italic',
  tactic: 'border-l-vip/60 text-blue-300',
}

/** Peso de cada lance na barra de pressão (quem está no campo de ataque). */
const PRESSURE: Partial<Record<LiveEventKind, number>> = { goal: 4, chance: 2, save: 2 }

/** Pressão dos últimos 12 minutos, de 0 (adversário amassando) a 100 (você amassando). */
const pressureOf = (m: LiveMatch): number => {
  let user = 3
  let opp = 3
  for (const e of m.events) {
    if (m.minute - e.minute > 12) continue
    const w = PRESSURE[e.kind] ?? 0
    // A defesa do seu goleiro é ataque do adversário.
    if (e.kind === 'save') opp += w
    else if (e.side === 'user') user += w
    else if (e.side === 'opp') opp += w
  }
  const mentality = { retranca: -10, defensiva: -5, equilibrada: 0, ofensiva: 6, abafa: 12 }[m.mentality]
  return Math.max(12, Math.min(88, (user / (user + opp)) * 100 + mentality))
}

type Flash = { kind: 'goal' | 'oppgoal' | 'red' | 'yellow' | 'var' | 'penalty'; side: LiveEvent['side']; text: string }

const flashFor = (e: LiveEvent): Flash | null => {
  if (e.kind === 'goal') return e.side === 'user' ? { kind: 'goal', side: e.side, text: 'GOOOOL!' } : { kind: 'oppgoal', side: e.side, text: 'GOL DELES' }
  if (e.kind === 'red') return { kind: 'red', side: e.side, text: 'CARTÃO VERMELHO' }
  if (e.kind === 'yellow') return { kind: 'yellow', side: e.side, text: 'AMARELO' }
  if (/pênalti/i.test(e.text)) return { kind: 'penalty', side: e.side, text: 'PÊNALTI?' }
  if (e.kind === 'var') return { kind: 'var', side: e.side, text: 'CHECAGEM DO VAR' }
  return null
}

const FLASH_STYLE: Record<Flash['kind'], string> = {
  goal: 'from-money/90 via-emerald-600/80 to-money/90 text-white',
  oppgoal: 'from-zinc-800/95 via-red-900/90 to-zinc-800/95 text-white',
  red: 'from-crisis/90 via-red-700/80 to-crisis/90 text-white',
  yellow: 'from-gold/90 via-amber-500/80 to-gold/90 text-black',
  var: 'from-zinc-200/90 via-white/80 to-zinc-200/90 text-black',
  penalty: 'from-white/90 via-zinc-100/80 to-white/90 text-black',
}

export interface LiveMatchHUDProps {
  match: LiveMatch
  userShort: string
  userBadge: ReactNode
  oppBadge: ReactNode
  /** Linha de cima da transmissão ("Série B · Rodada 7"). */
  competition: string
  /** Nome curto de quem marcou, para o gerador de caracteres. */
  scorerName: (playerId: string) => string
  /** Apelido do clássico ("Fla-Flu", "Gre-Nal"), quando houver. */
  derbyLabel?: string | null
}

/** Placar e transmissão da partida ao vivo no estilo TV: placar com escudos, relógio pulsante, pressão e lance a lance. */
export function LiveMatchHUD({ match, userShort, userBadge, oppBadge, competition, scorerName, derbyLabel }: LiveMatchHUDProps) {
  const finished = match.status === 'finished'
  const half = match.status === 'halftime'
  const live = !finished && !half
  const clock = match.minute > 90 ? `90+${match.minute - 90}` : `${String(match.minute).padStart(2, '0')}`
  const homeShort = match.home ? userShort : match.opponentShort
  const awayShort = match.home ? match.opponentShort : userShort
  const homeScore = match.home ? match.scoreUser : match.scoreOpp
  const awayScore = match.home ? match.scoreOpp : match.scoreUser
  const pressureUser = pressureOf(match)
  const pressureHome = match.home ? pressureUser : 100 - pressureUser
  const events = [...match.events].reverse()

  // Animação de lance grande (gol, cartão, VAR) quando chega um evento novo.
  const [flash, setFlash] = useState<(Flash & { key: string }) | null>(null)
  const lastSeen = useRef<string | null>(match.events[match.events.length - 1]?.id ?? null)
  useEffect(() => {
    const last = match.events[match.events.length - 1]
    if (!last || last.id === lastSeen.current) return
    // Procura o lance grande mais recente entre os que chegaram desde a última olhada.
    const fresh: LiveEvent[] = []
    for (let i = match.events.length - 1; i >= 0; i--) {
      const e = match.events[i]
      if (!e || e.id === lastSeen.current) break
      fresh.push(e)
    }
    lastSeen.current = last.id
    const big = fresh.map(flashFor).find((f): f is Flash => f !== null)
    if (!big) return
    setFlash({ ...big, key: last.id })
    const id = window.setTimeout(() => setFlash(null), 2200)
    return () => window.clearTimeout(id)
  }, [match.events])

  const scorers = (side: 'user' | 'opp') =>
    side === 'user'
      ? match.goals.map((g) => `${scorerName(g.playerId)} ${g.minute}'`)
      : match.events.filter((e) => e.kind === 'goal' && e.side === 'opp').map((e) => `${e.minute}'`)
  const homeScorers = scorers(match.home ? 'user' : 'opp')
  const awayScorers = scorers(match.home ? 'opp' : 'user')

  return (
    <div className="relative">
      {/* Barra superior da transmissão */}
      <div className="flex items-center gap-2 text-[10px] font-bold tracking-[0.18em] uppercase">
        {live ? (
          <span className="flex items-center gap-1.5 rounded-sm bg-crisis px-1.5 py-0.5 text-white">
            <span className="animate-live-pulse h-1.5 w-1.5 rounded-full bg-white" aria-hidden="true" /> Ao vivo
          </span>
        ) : (
          <span className="rounded-sm bg-zinc-700 px-1.5 py-0.5 text-white">{finished ? 'Fim de jogo' : 'Intervalo'}</span>
        )}
        <span className="truncate font-display text-xs text-gold">{competition}</span>
        {match.derby ? (
          <span className="truncate rounded-sm bg-gold px-1.5 py-0.5 text-black">{derbyLabel ? `Clássico · ${derbyLabel}` : 'Clássico'}</span>
        ) : null}
      </div>

      {/* Placar */}
      <div className="pitch-stripes relative mt-2 overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-b from-zinc-900 to-black shadow-[inset_0_1px_0_rgb(255_255_255/0.08)]">
        <div className="grid grid-cols-[1fr_auto_1fr] items-stretch">
          <div className="flex min-w-0 items-center gap-2 bg-gradient-to-r from-white/[0.06] to-transparent px-3 py-3">
            {match.home ? userBadge : oppBadge}
            <span className="truncate font-display text-xl font-bold tracking-wider">{homeShort}</span>
          </div>
          <div className="flex flex-col items-center justify-center bg-black/70 px-3 py-1.5">
            <div className="flex items-center gap-1.5 font-display text-5xl leading-none font-bold" style={{ fontFamily: 'var(--font-display)' }}>
              <span key={`h${homeScore}`} className="animate-score-pop inline-block">{homeScore}</span>
              <span className="text-2xl text-zinc-500">×</span>
              <span key={`a${awayScore}`} className="animate-score-pop inline-block">{awayScore}</span>
            </div>
            <div
              className={`mt-1 flex items-center gap-1 rounded-sm px-1.5 font-mono text-xs font-bold ${
                finished ? 'bg-zinc-700 text-zinc-200' : half ? 'bg-gold text-black' : 'bg-money text-black'
              }`}
            >
              {live ? <span className="animate-live-pulse h-1.5 w-1.5 rounded-full bg-black" aria-hidden="true" /> : null}
              {finished ? 'FIM' : half ? 'INT' : `${clock}'`}
            </div>
          </div>
          <div className="flex min-w-0 items-center justify-end gap-2 bg-gradient-to-l from-white/[0.06] to-transparent px-3 py-3">
            <span className="truncate font-display text-xl font-bold tracking-wider">{awayShort}</span>
            {match.home ? oppBadge : userBadge}
          </div>
        </div>
        {homeScorers.length > 0 || awayScorers.length > 0 ? (
          <div className="grid grid-cols-2 gap-2 border-t border-white/5 px-3 py-1 text-[10px] text-zinc-400">
            <div className="truncate">{homeScorers.join(' · ')}</div>
            <div className="truncate text-right">{awayScorers.join(' · ')}</div>
          </div>
        ) : null}

        {/* Lance grande */}
        {flash ? (
          <div key={flash.key} className="animate-goal-flash pointer-events-none absolute inset-0 flex items-center justify-center" role="status">
            <div
              className={`w-full -skew-y-2 bg-gradient-to-r py-2 text-center font-display text-4xl font-bold tracking-[0.12em] shadow-[0_0_40px_rgb(0_0_0/0.6)] ${FLASH_STYLE[flash.kind]}`}
              style={{ fontFamily: 'var(--font-display)' }}
            >
              {flash.text}
            </div>
          </div>
        ) : null}
      </div>

      {/* Tempo de jogo e pressão */}
      <div className="mt-2 space-y-1.5">
        <div className="h-1 overflow-hidden rounded-full bg-white/5" aria-hidden="true">
          <div
            className="h-full bg-gradient-to-r from-money to-gold transition-all duration-300"
            style={{ width: `${Math.min(100, (match.minute / (90 + match.stoppage)) * 100)}%` }}
          />
        </div>
        <div>
          <div className="flex justify-between text-[10px] font-semibold tracking-widest text-muted uppercase">
            <span>Pressão {homeShort}</span>
            <span>{awayShort}</span>
          </div>
          <div className="mt-0.5 flex h-2 overflow-hidden rounded-full bg-white/5" role="meter" aria-label="Pressão no jogo" aria-valuenow={Math.round(pressureHome)} aria-valuemin={0} aria-valuemax={100}>
            <div
              className={`h-full transition-all duration-700 ${match.home ? 'bg-money shadow-[0_0_8px_rgb(16_185_129/0.8)]' : 'bg-zinc-400'}`}
              style={{ width: `${pressureHome}%` }}
            />
            <div className={`h-full flex-1 transition-all duration-700 ${match.home ? 'bg-zinc-500' : 'bg-money shadow-[0_0_8px_rgb(16_185_129/0.8)]'}`} />
          </div>
        </div>
      </div>

      {/* Narração lance a lance */}
      <ul className="mt-3 max-h-56 space-y-1 overflow-y-auto pr-1" aria-live="polite" aria-label="Narração lance a lance">
        {events.map((e) => {
          const Icon = EVENT_ICON[e.kind]
          return (
            <li key={e.id} className={`flex items-start gap-2 rounded-r-lg border-l-2 bg-black/30 px-2 py-1.5 text-xs leading-snug ${e.kind === 'goal' && e.side === 'opp' ? 'border-l-crisis bg-crisis/10 font-semibold text-red-200' : EVENT_ROW[e.kind]}`}>
              <span className="w-9 shrink-0 font-mono text-[11px] font-bold text-zinc-400">{e.minute}'</span>
              <Icon size={13} className={`mt-0.5 shrink-0 ${e.kind === 'yellow' ? 'fill-gold' : e.kind === 'red' ? 'fill-crisis' : ''}`} aria-hidden="true" />
              <span>{e.text}</span>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
