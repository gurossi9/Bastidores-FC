import { Building2, CalendarDays, Handshake, Search } from 'lucide-react'
import { useDeferredValue, useMemo, useState } from 'react'
import { realClubColors } from '../../../data/president/clubs'
import { getDivision } from '../../../data/president/divisions'
import { transferValue } from '../../../data/president/squadPool'
import { GAME_ECONOMY_SCALE, gameBudget, getRealClub, REAL_CLUBS } from '../../../data/realClubs'
import { getPlayersByClub, REAL_PLAYERS } from '../../../data/realPlayers'
import { estadualGroupDay, FINAL_DAY, formatDay, leagueDay, SEMI_DAY } from '../../../lib/calendar'
import { formatCompactMoney } from '../../../lib/format'
import { isWindowOpen, nextWindowRound, USER_CLUB_ID } from '../../../lib/presidentEngine'
import { GAME_POSITION } from '../../../lib/realSquad'
import { usePresidentStore } from '../../../stores/presidentStore'
import { notify } from '../../../stores/toastStore'
import type { Position } from '../../../types/agent'
import type { RealClub, RealPlayer } from '../../../types/clubs'
import { Modal } from '../../shared/Modal'
import { ActionButton, Pill, Section } from '../../shared/ui'
import { RivalBadge } from '../ClubCrest'
import { usePurchase } from '../usePurchase'

const POSITIONS: Position[] = ['GOL', 'ZAG', 'LAT', 'VOL', 'MEI', 'PNT', 'ATA']
const DIVISION_FILTERS = [
  { id: 'all', label: 'Todos' },
  { id: 'serie-a', label: 'Série A' },
  { id: 'serie-b', label: 'Série B' },
  { id: 'serie-c', label: 'Série C' },
  { id: 'serie-d', label: 'Série D' },
  { id: 'sul-americano', label: 'América do Sul' },
] as const

const fold = (s: string) =>
  s
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()

/** Valor de passe no jogo (mesma conta do mercado). */
const gameValue = (p: RealPlayer) => transferValue({ overall: p.overall, age: p.age, isStar: p.overall >= 78 })

export interface ClubFinance {
  club: RealClub
  revenue: number
  payroll: number
  squadValue: number
  balance: number
  avgOverall: number
  players: number
}

/** Finanças estimadas de um clube real, na escala do jogo. */
export const clubFinance = (club: RealClub): ClubFinance => {
  const players = getPlayersByClub(club.id)
  const payroll = Math.round(players.reduce((s, p) => s + p.salary, 0) * 13 * GAME_ECONOMY_SCALE)
  const squadValue = players.reduce((s, p) => s + gameValue(p), 0)
  const revenue = gameBudget(club)
  const top = [...players].sort((a, b) => b.overall - a.overall).slice(0, 14)
  return {
    club,
    revenue,
    payroll,
    squadValue,
    balance: revenue - payroll,
    avgOverall: top.length ? top.reduce((s, p) => s + p.overall, 0) / top.length : 0,
    players: players.length,
  }
}

function PlayerResult({ p, onNegotiate, disabled }: { p: RealPlayer; onNegotiate: () => void; disabled: boolean }) {
  const club = getRealClub(p.clubId)
  return (
    <li className="flex items-center gap-2 rounded-xl border border-white/5 bg-black/30 px-2.5 py-2">
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-line text-[10px] font-bold text-muted">
        {GAME_POSITION[p.position]}
      </span>
      <div className="min-w-0 flex-1">
        <div className="truncate text-sm font-semibold">{p.name}</div>
        <div className="truncate text-[10px] text-muted">
          {club?.name ?? p.clubId} · {p.age} anos · contrato até {p.contractUntil}
        </div>
      </div>
      <div className="text-right">
        <div className="font-display text-lg leading-none text-gold">{p.overall}</div>
        <div className="text-[10px] text-muted">{formatCompactMoney(gameValue(p))}</div>
      </div>
      <ActionButton size="sm" variant="ghost" disabled={disabled} onClick={onNegotiate} aria-label={`Negociar ${p.name}`}>
        <Handshake size={12} aria-hidden="true" /> Negociar
      </ActionButton>
    </li>
  )
}

/** Central de clubes: busca global de jogadores, finanças dos clubes e calendário. */
export function ClubsTab() {
  const profile = usePresidentStore((s) => s.profile)
  const squad = usePresidentStore((s) => s.squad)
  const round = usePresidentStore((s) => s.round)
  const phase = usePresidentStore((s) => s.phase)
  const season = usePresidentStore((s) => s.season)
  const day = usePresidentStore((s) => s.day)
  const estadual = usePresidentStore((s) => s.estadual)
  const fixtures = usePresidentStore((s) => s.fixtures)
  const rivals = usePresidentStore((s) => s.rivals)
  const division = usePresidentStore((s) => s.division)
  const startPurchase = usePurchase()
  const [query, setQuery] = useState('')
  const [pos, setPos] = useState<Position | 'all'>('all')
  const [minOverall, setMinOverall] = useState(60)
  const [maxAge, setMaxAge] = useState(40)
  const [divFilter, setDivFilter] = useState<(typeof DIVISION_FILTERS)[number]['id']>('serie-a')
  const [openClub, setOpenClub] = useState<RealClub | null>(null)
  const deferredQuery = useDeferredValue(query)

  const windowOpen = isWindowOpen(round)
  const ownRealIds = useMemo(() => new Set(squad.map((p) => p.realId).filter(Boolean)), [squad])

  const results = useMemo(() => {
    const q = fold(deferredQuery.trim())
    return REAL_PLAYERS.filter(
      (p) =>
        p.clubId !== profile?.realClubId &&
        !ownRealIds.has(p.id) &&
        p.overall >= minOverall &&
        p.age <= maxAge &&
        (pos === 'all' || GAME_POSITION[p.position] === pos) &&
        (!q || fold(p.name).includes(q) || fold(p.fullName).includes(q) || fold(getRealClub(p.clubId)?.name ?? '').includes(q)),
    )
      .sort((a, b) => b.overall - a.overall)
      .slice(0, 30)
  }, [deferredQuery, pos, minOverall, maxAge, ownRealIds, profile?.realClubId])

  const clubs = useMemo(
    () =>
      REAL_CLUBS.filter((c) => c.id !== profile?.realClubId && (divFilter === 'all' || c.division === divFilter))
        .map(clubFinance)
        .sort((a, b) => b.revenue - a.revenue),
    [divFilter, profile?.realClubId],
  )

  const negotiate = (p: RealPlayer) => {
    if (!windowOpen) {
      notify({ ok: false, message: `Janela fechada. Reabre na rodada ${nextWindowRound(round) ?? '—'}.` })
      return
    }
    const r = usePresidentStore.getState().scoutRealPlayer(p.id)
    if (!r.ok || !r.playerId) {
      notify(r)
      return
    }
    const sp = usePresidentStore.getState().market.find((x) => x.id === r.playerId)
    if (sp) startPurchase(sp)
  }

  // Calendário: próximos jogos do seu clube (Estadual + Brasileiro).
  const calendar = useMemo(() => {
    const rows: { day: number; comp: string; label: string; opponent: string; home: boolean | null }[] = []
    const oppName = (id: string) => rivals.find((r) => r.id === id)?.name ?? estadual?.clubs.find((c) => c.id === id)?.name ?? id
    if (estadual && phase === 'estadual') {
      for (const f of estadual.fixtures) {
        if (f.round < estadual.matchday || (f.home !== USER_CLUB_ID && f.away !== USER_CLUB_ID)) continue
        const home = f.home === USER_CLUB_ID
        rows.push({ day: estadualGroupDay(f.round), comp: 'Estadual', label: `${f.round}ª data`, opponent: oppName(home ? f.away : f.home), home })
      }
      if (estadual.stage === 'grupos' || estadual.stage === 'semi') rows.push({ day: SEMI_DAY, comp: 'Estadual', label: 'Semifinal', opponent: 'G4', home: null })
      if (estadual.stage !== 'encerrado') rows.push({ day: FINAL_DAY, comp: 'Estadual', label: 'Final', opponent: 'A definir', home: null })
    }
    for (const f of fixtures) {
      if (f.round < round || (f.home !== USER_CLUB_ID && f.away !== USER_CLUB_ID)) continue
      const home = f.home === USER_CLUB_ID
      rows.push({ day: leagueDay(f.round), comp: getDivision(division).short, label: `Rodada ${f.round}`, opponent: oppName(home ? f.away : f.home), home })
    }
    return rows.slice(0, 10)
  }, [estadual, phase, fixtures, round, rivals, division])

  if (!profile) return null
  const detail = openClub ? clubFinance(openClub) : null
  const detailPlayers = openClub ? [...getPlayersByClub(openClub.id)].sort((a, b) => b.overall - a.overall) : []

  return (
    <div className="grid gap-4 lg:grid-cols-[1fr_360px]">
      <div className="space-y-4">
        <Section title="Busca global de jogadores" icon={<Search size={14} className="text-gold" aria-hidden="true" />}>
          <p className="mb-2 text-[11px] text-muted">
            Qualquer atleta do jogo, de qualquer clube. O clube dono negocia o passe; depois você acerta com o jogador.{' '}
            {windowOpen ? <span className="text-money">Janela aberta.</span> : <span className="text-crisis">Janela fechada.</span>}
          </p>
          <div className="grid gap-2 sm:grid-cols-[1fr_auto]">
            <label className="block">
              <span className="sr-only">Buscar por nome ou clube</span>
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Nome do jogador ou clube"
                className="min-h-11 w-full rounded-xl border border-line bg-black/40 px-3 text-sm outline-none focus-visible:border-gold"
              />
            </label>
            <label className="flex items-center gap-2 text-xs text-muted">
              Posição
              <select
                value={pos}
                onChange={(e) => setPos(e.target.value as Position | 'all')}
                className="min-h-11 rounded-xl border border-line bg-black/40 px-2 text-sm text-zinc-100"
              >
                <option value="all">Todas</option>
                {POSITIONS.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <div className="mt-2 grid grid-cols-2 gap-3 text-[11px] text-muted">
            <label className="block">
              Overall mínimo: <b className="text-zinc-100">{minOverall}</b>
              <input type="range" min={40} max={90} value={minOverall} onChange={(e) => setMinOverall(Number(e.target.value))} className="w-full accent-[var(--color-gold)]" />
            </label>
            <label className="block">
              Idade máxima: <b className="text-zinc-100">{maxAge}</b>
              <input type="range" min={17} max={40} value={maxAge} onChange={(e) => setMaxAge(Number(e.target.value))} className="w-full accent-[var(--color-gold)]" />
            </label>
          </div>
          <ul className="mt-3 space-y-1.5" aria-live="polite">
            {results.map((p) => (
              <PlayerResult key={p.id} p={p} disabled={!windowOpen} onNegotiate={() => negotiate(p)} />
            ))}
            {results.length === 0 ? <li className="py-4 text-center text-xs text-muted">Ninguém com esses filtros.</li> : null}
          </ul>
        </Section>

        <Section title="Clubes e finanças" icon={<Building2 size={14} className="text-money" aria-hidden="true" />}>
          <div className="mb-2 flex flex-wrap gap-1.5" role="group" aria-label="Filtrar por divisão">
            {DIVISION_FILTERS.map((d) => (
              <button
                key={d.id}
                type="button"
                aria-pressed={divFilter === d.id}
                onClick={() => setDivFilter(d.id)}
                className={`min-h-9 rounded-xl border px-3 text-xs ${divFilter === d.id ? 'border-gold bg-gold/15 text-gold' : 'border-line text-muted hover:text-white'}`}
              >
                {d.label}
              </button>
            ))}
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="text-[10px] text-muted uppercase">
                  <th className="py-1 text-left">Clube</th>
                  <th className="px-1.5 py-1 text-right">Receita</th>
                  <th className="px-1.5 py-1 text-right">Folha</th>
                  <th className="hidden px-1.5 py-1 text-right sm:table-cell">Elenco</th>
                  <th className="px-1.5 py-1 text-right">Saldo</th>
                </tr>
              </thead>
              <tbody>
                {clubs.map((f) => (
                  <tr key={f.club.id} className="border-t border-line">
                    <td className="py-1.5">
                      <button type="button" onClick={() => setOpenClub(f.club)} className="flex min-h-9 items-center gap-1.5 text-left hover:text-gold">
                        <RivalBadge short={f.club.short} color={f.club.primary} colors={realClubColors(f.club)} size={22} />
                        <span className="truncate underline decoration-line underline-offset-4">{f.club.name}</span>
                      </button>
                    </td>
                    <td className="px-1.5 text-right tabular-nums">{formatCompactMoney(f.revenue)}</td>
                    <td className="px-1.5 text-right tabular-nums">{formatCompactMoney(f.payroll)}</td>
                    <td className="hidden px-1.5 text-right tabular-nums sm:table-cell">{formatCompactMoney(f.squadValue)}</td>
                    <td className={`px-1.5 text-right font-semibold tabular-nums ${f.balance >= 0 ? 'text-money' : 'text-crisis'}`}>
                      {formatCompactMoney(f.balance)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-2 text-[10px] text-muted">Valores anuais estimados, na escala do jogo. Toque no clube para ver o elenco.</p>
        </Section>
      </div>

      <div className="space-y-4">
        <Section title="Calendário" icon={<CalendarDays size={14} className="text-gold" aria-hidden="true" />}>
          <p className="mb-2 text-[11px] text-muted">Hoje: {formatDay(season, day)}</p>
          <ol className="space-y-1.5">
            {calendar.map((r, i) => (
              <li key={i} className={`flex items-center gap-2 rounded-xl border px-2.5 py-1.5 text-xs ${i === 0 ? 'border-gold/50 bg-gold/10' : 'border-line'}`}>
                <span className="w-20 shrink-0 text-muted tabular-nums">{formatDay(season, r.day)}</span>
                <span className="min-w-0 flex-1 truncate">
                  {r.home === null ? '' : r.home ? 'vs ' : '@ '}
                  {r.opponent}
                </span>
                <Pill>{r.comp === 'Estadual' ? r.label : r.label.replace('Rodada ', 'R')}</Pill>
              </li>
            ))}
          </ol>
        </Section>
      </div>

      <Modal open={openClub !== null} size="lg" title={openClub?.name ?? 'Clube'} onClose={() => setOpenClub(null)}>
        {openClub && detail ? (
          <div className="p-4">
            <div className="flex items-center gap-3">
              <RivalBadge short={openClub.short} color={openClub.primary} colors={realClubColors(openClub)} size={44} />
              <div className="min-w-0">
                <div className="truncate font-display text-xl text-gold">{openClub.fullName}</div>
                <div className="text-[11px] text-muted">
                  {openClub.city}/{openClub.state} · {openClub.stadium} ({openClub.capacity.toLocaleString('pt-BR')})
                </div>
              </div>
            </div>
            <div className="mt-3 grid grid-cols-2 gap-1.5 text-center text-[11px] sm:grid-cols-4">
              {[
                ['Receita/ano', formatCompactMoney(detail.revenue)],
                ['Folha/ano', formatCompactMoney(detail.payroll)],
                ['Valor do elenco', formatCompactMoney(detail.squadValue)],
                ['Média dos titulares', detail.avgOverall.toFixed(1)],
              ].map(([k, v]) => (
                <div key={k} className="rounded-xl border border-line p-1.5">
                  <div className="text-muted">{k}</div>
                  <div className="font-semibold">{v}</div>
                </div>
              ))}
            </div>
            <ul className="mt-3 space-y-1.5">
              {detailPlayers.map((p) => (
                <PlayerResult key={p.id} p={p} disabled={!windowOpen || ownRealIds.has(p.id)} onNegotiate={() => { setOpenClub(null); negotiate(p) }} />
              ))}
              {detailPlayers.length === 0 ? <li className="py-4 text-center text-xs text-muted">Sem elenco cadastrado.</li> : null}
            </ul>
          </div>
        ) : null}
      </Modal>
    </div>
  )
}
