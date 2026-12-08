import { useMemo, useState } from 'react'
import { Activity, ArrowDownUp, Crown, ShoppingCart, Star, Trophy, UserCog, Wand2 } from 'lucide-react'
import { POSITION_LABELS } from '../../../data/agent/players'
import { CUP_ORDER, CUPS } from '../../../data/president/cups'
import { getDivision, LEAGUE_RULES } from '../../../data/president/divisions'
import { COACHES, getCoach, salaryFor, transferValue } from '../../../data/president/squadPool'
import { clubToPlayerSession, transferFeeSession } from '../../../lib/contracts'
import { agencyAskingPrice, agencyListings, buyFromOwnAgency } from '../../../lib/crossMode'
import { PERSONALITIES, personalityFromId } from '../../../lib/football'
import { useAgentStore } from '../../../stores/agentStore'
import type { AgentPlayer } from '../../../types/agent'
import { ConfirmModal } from '../../shared/ConfirmModal'
import { useNegotiationStore } from '../../../stores/negotiationStore'
import { formatCompactMoney } from '../../../lib/format'
import {
  BONUS_BASE,
  BONUS_LABELS,
  isAvailable,
  isWindowOpen,
  nextWindowRound,
  sortTable,
  teamStrength,
  USER_CLUB_ID,
} from '../../../lib/presidentEngine'
import { usePresidentStore } from '../../../stores/presidentStore'
import { notify } from '../../../stores/toastStore'
import type { Position } from '../../../types/agent'
import type { BonusLevel, SquadPlayer } from '../../../types/president'
import { PlayerSheet } from '../../shared/PlayerSheet'
import { ActionButton, MiniBar, Pill, Section } from '../../shared/ui'
import { PlayRoundButton } from '../PlayRoundButton'
import { ClubCrest, RivalBadge } from '../ClubCrest'
import { PlayerCard, rarityOf, type CardRarity } from '../../ui/PlayerCard'
import { NamedClubBadge } from '../../ui/ClubBadge'
import { ComparePanel, DEFAULT_MARKET_FILTERS, filterMarket, MarketToolbar, type MarketFilters } from './MarketControls'

const RARITY_CHIP: Record<CardRarity, string> = {
  bronze: 'bg-[linear-gradient(160deg,#c08457,#4a2b16)] text-[#fff3e6] border-[#d7a47a]/60',
  prata: 'bg-[linear-gradient(160deg,#f4f4f5,#5d636e)] text-zinc-900 border-white/70',
  ouro: 'bg-[linear-gradient(160deg,#fff1b8,#c98a0b)] text-[#2b1a00] border-[#ffe28a]',
  craque: 'bg-[radial-gradient(circle_at_50%_0%,#0f5c47,#030c09)] text-[#fde68a] border-gold shadow-[0_0_10px_rgb(245_158_11/0.6)]',
}

/** Overall em selo com a cor da raridade da carta. */
function OverallChip({ overall }: { overall: number }) {
  return (
    <span
      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border font-display text-xl font-bold ${RARITY_CHIP[rarityOf(overall)]}`}
      style={{ fontFamily: 'var(--font-display)' }}
    >
      {overall}
    </span>
  )
}

const POSITION_ORDER: Position[] = ['GOL', 'ZAG', 'LAT', 'VOL', 'MEI', 'PNT', 'ATA']

function PlayerRow({
  p,
  onToggle,
  onSell,
  onOpen,
}: {
  p: SquadPlayer
  onToggle: () => void
  onSell: () => void
  onOpen: () => void
}) {
  return (
    <li
      className={`flex items-center gap-2 rounded-xl border px-2.5 py-2 ${
        p.starter ? 'border-money/40 bg-money/5' : 'border-white/5 bg-black/30'
      } ${!isAvailable(p) ? 'opacity-60' : ''}`}
    >
      <button
        type="button"
        onClick={onToggle}
        aria-pressed={p.starter}
        aria-label={p.starter ? `Tirar ${p.nickname} do time titular` : `Escalar ${p.nickname}`}
        className={`flex h-9 w-9 shrink-0 flex-col items-center justify-center rounded-lg border text-[10px] font-bold ${
          p.starter ? 'border-money bg-money text-black' : 'border-line text-muted'
        }`}
      >
        {p.position}
      </button>
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-1 truncate text-sm font-semibold">
          {p.isStar ? <Star size={12} className="shrink-0 text-gold" aria-label="Medalhão" /> : null}
          <button
            type="button"
            onClick={onOpen}
            className="truncate underline decoration-line underline-offset-4 hover:decoration-gold"
          >
            {p.nickname}
          </button>
          {p.injuredRounds > 0 ? <span className="text-[10px] font-normal text-crisis">🚑 {p.injuredRounds}r</span> : null}
          {p.suspendedRounds > 0 ? <span className="text-[10px] font-normal text-crisis">🟥 suspenso</span> : null}
        </div>
        <div className="flex items-center gap-2 text-[10px] text-muted">
          <span>{p.age} anos</span>
          <span className="w-14">
            <MiniBar value={p.morale} accent={p.morale < 40 ? 'crisis' : 'money'} />
          </span>
          <span>Forma {p.form.toFixed(1)}</span>
          <span className={p.contractYears <= 1 ? 'text-crisis' : ''}>Contrato {p.contractYears}a</span>
        </div>
      </div>
      <OverallChip overall={p.overall} />
      <button
        type="button"
        onClick={onSell}
        className="rounded-lg border border-line px-2 py-1 text-[10px] text-muted hover:border-crisis/50 hover:text-crisis"
        title={`Vender por ${formatCompactMoney(Math.round(transferValue(p) * 0.85))}`}
      >
        Vender
      </button>
    </li>
  )
}

export function FootballTab() {
  const profile = usePresidentStore((s) => s.profile)
  const squad = usePresidentStore((s) => s.squad)
  const market = usePresidentStore((s) => s.market)
  const coachId = usePresidentStore((s) => s.coachId)
  const bonusLevel = usePresidentStore((s) => s.bonusLevel)
  const table = usePresidentStore((s) => s.table)
  const rivals = usePresidentStore((s) => s.rivals)
  const division = usePresidentStore((s) => s.division)
  const vault = usePresidentStore((s) => s.resources.clubVault)
  const cups = usePresidentStore((s) => s.cups)
  const st = usePresidentStore.getState
  const [sheet, setSheet] = useState<SquadPlayer | null>(null)
  const openNegotiation = useNegotiationStore((s) => s.open)
  const talksBlocked = usePresidentStore((s) => s.talksBlocked)
  const totalRounds = usePresidentStore((s) => s.totalRounds)
  const round = usePresidentStore((s) => s.round)
  const windowOpen = isWindowOpen(round)
  const windowNext = nextWindowRound(round)
  const agentRoster = useAgentStore((s) => s.roster)
  const agencyPlayers = useMemo(() => agencyListings(), [agentRoster, division])
  const [crossBuy, setCrossBuy] = useState<AgentPlayer | null>(null)
  const [marketFilters, setMarketFilters] = useState<MarketFilters>(DEFAULT_MARKET_FILTERS)
  const [compareIds, setCompareIds] = useState<string[]>([])
  const [squadView, setSquadView] = useState<'lista' | 'cartas'>('lista')

  /** Compra em duas etapas: passe com o clube vendedor, depois contrato com o atleta. */
  const startPurchase = (p: SquadPlayer) => {
    const club = p.fromClub ?? 'clube vendedor'
    openNegotiation(
      transferFeeSession({
        player: p,
        sellerClub: club,
        marketValue: transferValue(p),
        directorPersonality: personalityFromId(`${club}:diretor`),
      }),
      (fee) => {
        if (fee.status !== 'accepted') {
          if (fee.status !== 'cancelled') st().negotiationFailed(p.id, fee.status, (fee.values.bribe ?? 0) > 0)
          return
        }
        notify({ ok: true, message: `Passe acertado com o ${club}. Agora é com o atleta.` }, 'Etapa 1 de 2')
        window.setTimeout(() => {
          openNegotiation(
            clubToPlayerSession({
              player: p,
              baseSalary: Math.max(p.salary, salaryFor(p.overall, p.isStar)),
              marketValue: transferValue(p),
              renewal: false,
              clubName: profile?.clubName ?? 'clube',
            }),
            (contract) => {
              if (contract.status === 'accepted') notify(st().signFromMarket(p.id, fee.values, contract.values), 'Contratação')
              else if (contract.status !== 'cancelled') {
                st().negotiationFailed(
                  p.id,
                  contract.status,
                  (contract.values.underTable ?? 0) + (contract.values.kickback ?? 0) > 0,
                )
                notify({ ok: false, message: `${p.nickname} não fechou o contrato. O acordo com o ${club} caiu.` })
              }
            },
          )
        }, 350)
      },
    )
  }

  if (!profile) return null
  const visibleMarket = filterMarket(market, marketFilters, vault)
  const comparePicked = compareIds.map((id) => market.find((p) => p.id === id)).filter((p): p is SquadPlayer => p !== undefined)
  const toggleCompare = (id: string) =>
    setCompareIds((cur) => (cur.includes(id) ? cur.filter((x) => x !== id) : [...cur.slice(-1), id]))
  const strength = teamStrength(squad, coachId, bonusLevel)
  const coach = getCoach(coachId)
  const rules = LEAGUE_RULES[division]
  const sorted = sortTable(table)
  const starters = squad.filter((p) => p.starter).length
  const bySquadOrder = [...squad].sort(
    (a, b) => POSITION_ORDER.indexOf(a.position) - POSITION_ORDER.indexOf(b.position) || b.overall - a.overall,
  )

  return (
    <div className="space-y-4">
      <div data-tutorial="president-play">
        <PlayRoundButton />
      </div>

      <div className="grid gap-4 lg:grid-cols-[1fr_400px]">
        <div className="space-y-4">
          <Section
            title={`Elenco (${squad.length}) · titulares ${starters}/11`}
            icon={<Activity size={14} className="text-money" aria-hidden="true" />}
            action={
              <div className="flex gap-1.5">
                <ActionButton size="sm" variant="ghost" onClick={() => notify(st().promoteYouth(), 'Base')}>
                  Subir da base
                </ActionButton>
                <ActionButton size="sm" variant="ghost" onClick={() => st().autoPick()}>
                  <Wand2 size={12} aria-hidden="true" /> Autoescalar
                </ActionButton>
              </div>
            }
          >
            <div className="mb-3 grid grid-cols-4 gap-1.5 text-center text-[11px]">
              <div className="rounded-xl border border-gold/40 bg-gold/10 p-1.5">
                <div className="text-muted">Força</div>
                <div className="font-display text-2xl leading-none text-gold">{Math.round(strength.total)}</div>
              </div>
              <div className="rounded-xl border border-line p-1.5">
                <div className="text-muted">Média XI</div>
                <div className="font-semibold">{strength.base.toFixed(1)}</div>
              </div>
              <div className="rounded-xl border border-line p-1.5">
                <div className="text-muted">Técnico</div>
                <div className="font-semibold">+{strength.coach}</div>
              </div>
              <div className="rounded-xl border border-line p-1.5">
                <div className="text-muted">Moral/forma</div>
                <div
                  className={`font-semibold ${strength.morale + strength.effort + strength.form < 0 ? 'text-crisis' : 'text-money'}`}
                >
                  {(strength.morale + strength.effort + strength.form).toFixed(1)}
                </div>
              </div>
            </div>
            <p className="mb-2 text-[11px] text-muted">
              Toque na posição para escalar ou tirar do time. Medalhões vendem ingresso, mas nem sempre correm.
            </p>
            <div className="mb-2 inline-flex rounded-xl border border-white/10 bg-black/30 p-0.5" role="group" aria-label="Visualização do elenco">
              {(['lista', 'cartas'] as const).map((v) => (
                <button
                  key={v}
                  type="button"
                  onClick={() => setSquadView(v)}
                  aria-pressed={squadView === v}
                  className={`rounded-lg px-3 py-1 font-display text-xs font-bold tracking-wider uppercase transition ${
                    squadView === v ? 'bg-gold text-black' : 'text-muted hover:text-white'
                  }`}
                >
                  {v === 'lista' ? 'Lista' : 'Cartas'}
                </button>
              ))}
            </div>
            {squadView === 'lista' ? (
              <ul className="space-y-1.5">
                {bySquadOrder.map((p) => (
                  <PlayerRow
                    key={p.id}
                    p={p}
                    onToggle={() => {
                      const r = st().toggleStarter(p.id)
                      if (!r.ok) notify(r)
                    }}
                    onSell={() => notify(st().sellPlayer(p.id))}
                    onOpen={() => setSheet(p)}
                  />
                ))}
              </ul>
            ) : (
              <ul className="grid grid-cols-[repeat(auto-fill,minmax(104px,1fr))] justify-items-center gap-x-2 gap-y-3">
                {bySquadOrder.map((p) => (
                  <li key={p.id} className="flex flex-col items-center gap-1">
                    <PlayerCard
                      size="sm"
                      player={p}
                      selected={p.starter}
                      dimmed={!isAvailable(p)}
                      tag={{ label: 'Sal.', value: formatCompactMoney(p.salary) }}
                      status={
                        p.injuredRounds > 0 || p.suspendedRounds > 0 ? (
                          <span className="rounded bg-crisis px-1 text-[9px] font-bold text-white">
                            {p.injuredRounds > 0 ? `LESÃO ${p.injuredRounds}R` : 'SUSPENSO'}
                          </span>
                        ) : null
                      }
                      onClick={() => setSheet(p)}
                      ariaLabel={`Abrir ficha de ${p.nickname}`}
                    />
                    <div className="flex w-[104px] gap-1">
                      <button
                        type="button"
                        onClick={() => {
                          const r = st().toggleStarter(p.id)
                          if (!r.ok) notify(r)
                        }}
                        aria-pressed={p.starter}
                        className={`flex-1 rounded-md border py-0.5 font-display text-[11px] font-bold tracking-wide uppercase ${
                          p.starter ? 'border-money bg-money text-black' : 'border-white/10 text-muted hover:text-white'
                        }`}
                      >
                        {p.starter ? 'Titular' : 'Escalar'}
                      </button>
                      <button
                        type="button"
                        onClick={() => notify(st().sellPlayer(p.id))}
                        title={`Vender por ${formatCompactMoney(Math.round(transferValue(p) * 0.85))}`}
                        className="rounded-md border border-white/10 px-1.5 py-0.5 text-[10px] text-muted hover:border-crisis/50 hover:text-crisis"
                      >
                        Vender
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </Section>

          <Section
            title="Mercado da temporada"
            icon={<ShoppingCart size={14} className="text-gold" aria-hidden="true" />}
            action={
              <span className={`text-[11px] font-semibold ${windowOpen ? 'text-money' : 'text-muted'}`}>
                {windowOpen
                  ? 'Janela aberta'
                  : windowNext
                    ? `Janela abre na rodada ${windowNext}`
                    : 'Janela só na próxima temporada'}
              </span>
            }
          >
            {agencyPlayers.length > 0 ? (
              <div className="mb-4 rounded-2xl border border-crisis/30 bg-crisis/5 p-3">
                <div className="text-xs font-semibold text-crisis">Atletas da sua agência · conflito de interesses</div>
                <p className="mt-0.5 text-[11px] text-muted">
                  Você vende para você mesmo: a agência fatura, o clube paga e a investigação sobe nos dois modos.
                </p>
                <ul className="mt-2 space-y-1.5">
                  {agencyPlayers.map((p) => {
                    const price = agencyAskingPrice(p)
                    return (
                      <li key={p.id} className="flex items-center gap-2 rounded-xl border border-line bg-card p-2">
                        <span className="font-display text-2xl leading-none tabular-nums">{p.overall}</span>
                        <div className="min-w-0 flex-1">
                          <div className="truncate text-sm font-semibold">{p.nickname}</div>
                          <div className="text-[10px] text-muted">
                            {POSITION_LABELS[p.position]} · {Math.floor(p.age)} anos · {p.ownership}% do passe é seu
                          </div>
                        </div>
                        <ActionButton
                          size="sm"
                          accent="crisis"
                          variant="outline"
                          disabled={!windowOpen || vault < price}
                          onClick={() => setCrossBuy(p)}
                        >
                          {formatCompactMoney(price)}
                        </ActionButton>
                      </li>
                    )
                  })}
                </ul>
              </div>
            ) : null}
            <MarketToolbar filters={marketFilters} onChange={setMarketFilters} shown={visibleMarket.length} total={market.length} />
            <ComparePanel picked={comparePicked} squad={squad} onRemove={toggleCompare} onClear={() => setCompareIds([])} />
            {visibleMarket.length === 0 ? (
              <p className="rounded-2xl border border-dashed border-line p-4 text-center text-xs text-muted">Nenhum atleta com esses filtros.</p>
            ) : null}
            <ul className="grid gap-2 sm:grid-cols-2">
              {visibleMarket.map((p) => {
                const fee = transferValue(p)
                return (
                  <li
                    key={p.id}
                    className={`rounded-2xl border p-3 ${p.isStar ? 'border-gold/50 bg-gold/5' : 'border-white/5 bg-black/30'}`}
                  >
                    <div className="flex items-start gap-3">
                      <PlayerCard
                        size="sm"
                        player={p}
                        tag={{ label: 'Val.', value: formatCompactMoney(fee) }}
                        club={p.fromClub ? <NamedClubBadge name={p.fromClub} size={16} /> : undefined}
                        onClick={() => setSheet(p)}
                        ariaLabel={`Abrir ficha de ${p.nickname}`}
                      />
                      <div className="min-w-0 flex-1">
                        <button
                          type="button"
                          onClick={() => setSheet(p)}
                          className="flex max-w-full items-center gap-1 truncate text-left font-display text-lg leading-tight font-bold underline decoration-white/10 underline-offset-4 hover:decoration-gold"
                        >
                          {p.isStar ? <Crown size={12} className="text-gold" aria-label="Medalhão" /> : null}
                          {p.nickname}
                        </button>
                        <div className="text-[11px] text-muted">
                          {POSITION_LABELS[p.position]} · {p.age} anos · {PERSONALITIES[p.personality].label}
                        </div>
                        {p.fromClub ? <div className="truncate text-[11px] text-muted">{p.fromClub}</div> : null}
                      </div>
                    </div>
                    <div className="mt-2 flex flex-wrap gap-1">
                      <Pill>Valor {formatCompactMoney(fee)}</Pill>
                      <Pill accent="crisis">Pede ~{formatCompactMoney(p.salary)}/rod.</Pill>
                      {p.isStar ? <Pill accent="gold">Fama {p.fame}</Pill> : null}
                    </div>
                    <ActionButton
                      size="sm"
                      variant="ghost"
                      className="mt-2 w-full"
                      aria-pressed={compareIds.includes(p.id)}
                      onClick={() => toggleCompare(p.id)}
                    >
                      {compareIds.includes(p.id) ? 'Remover da comparação' : 'Comparar'}
                    </ActionButton>
                    <ActionButton
                      size="sm"
                      accent="gold"
                      className="mt-2 w-full"
                      disabled={!windowOpen || vault < fee * 0.5 || (talksBlocked[p.id] ?? 0) > totalRounds}
                      onClick={() => startPurchase(p)}
                    >
                      {!windowOpen
                        ? 'Janela fechada'
                        : (talksBlocked[p.id] ?? 0) > totalRounds
                          ? 'Não quer conversa'
                          : 'Negociar contratação'}
                    </ActionButton>
                  </li>
                )
              })}
            </ul>
          </Section>
        </div>

        <div className="space-y-4">
          <Section
            title={`Tabela · ${getDivision(division).short}`}
            icon={<Trophy size={14} className="text-gold" aria-hidden="true" />}
          >
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead>
                  <tr className="text-[10px] text-muted uppercase">
                    <th className="py-1 text-left">#</th>
                    <th className="py-1 text-left">Clube</th>
                    <th className="px-1.5 py-1 text-right">P</th>
                    <th className="px-1.5 py-1 text-right">J</th>
                    <th className="px-1.5 py-1 text-right">SG</th>
                    <th className="hidden py-1 pl-1.5 text-right sm:table-cell">Forma</th>
                  </tr>
                </thead>
                <tbody>
                  {sorted.map((row, i) => {
                    const pos = i + 1
                    const isUser = row.clubId === USER_CLUB_ID
                    const rival = rivals.find((r) => r.id === row.clubId)
                    const zone =
                      pos <= rules.promote
                        ? 'border-l-money'
                        : pos <= rules.libertadoresSpots
                          ? 'border-l-gold'
                          : rules.relegate > 0 && pos > sorted.length - rules.relegate
                            ? 'border-l-crisis'
                            : 'border-l-transparent'
                    return (
                      <tr key={row.clubId} className={`border-t border-line ${isUser ? 'bg-gold/10 font-semibold' : ''}`}>
                        <td className={`border-l-2 py-1.5 pl-1.5 tabular-nums ${zone}`}>{pos}</td>
                        <td className="py-1.5">
                          <span className="flex items-center gap-1.5">
                            {isUser ? (
                              <ClubCrest short={profile.clubShort} colors={profile.colors} size={22} />
                            ) : rival ? (
                              <RivalBadge short={rival.short} color={rival.color} colors={rival.colors} size={22} />
                            ) : (
                              <NamedClubBadge name={row.clubId} size={19} />
                            )}
                            <span className="truncate">{isUser ? profile.clubName : (rival?.name ?? row.clubId)}</span>
                          </span>
                        </td>
                        <td className="px-1.5 py-1.5 text-right font-semibold tabular-nums">{row.points}</td>
                        <td className="px-1.5 py-1.5 text-right tabular-nums">{row.played}</td>
                        <td className="px-1.5 py-1.5 text-right tabular-nums">{row.goalsFor - row.goalsAgainst}</td>
                        <td className="hidden py-1.5 text-right sm:table-cell">
                          <span className="inline-flex gap-0.5">
                            {row.form.map((r, k) => (
                              <span
                                key={k}
                                className={`h-2 w-2 rounded-full ${r === 'W' ? 'bg-money' : r === 'D' ? 'bg-zinc-500' : 'bg-crisis'}`}
                              />
                            ))}
                          </span>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
            <div className="mt-2 flex flex-wrap gap-2 text-[10px] text-muted">
              {rules.promote > 0 ? (
                <span className="flex items-center gap-1">
                  <span className="h-2 w-2 rounded-full bg-money" /> Acesso
                </span>
              ) : null}
              {rules.libertadoresSpots > 0 ? (
                <span className="flex items-center gap-1">
                  <span className="h-2 w-2 rounded-full bg-gold" /> Libertadores
                </span>
              ) : null}
              {rules.relegate > 0 ? (
                <span className="flex items-center gap-1">
                  <span className="h-2 w-2 rounded-full bg-crisis" /> Rebaixamento
                </span>
              ) : null}
            </div>
          </Section>

          {CUP_ORDER.some((id) => cups[id]) ? (
            <Section title="Copas" icon={<Crown size={14} className="text-gold" aria-hidden="true" />}>
              <div className="space-y-3">
                {CUP_ORDER.map((id) => {
                  const cup = cups[id]
                  if (!cup) return null
                  const def = CUPS[id]
                  const nextRound = def.rounds[cup.stageIndex]
                  return (
                    <div key={id}>
                      <div className="mb-1 flex items-center justify-between text-xs">
                        <span className="font-semibold">{def.name}</span>
                        {cup.champion ? (
                          <Pill accent="gold">Campeão</Pill>
                        ) : cup.eliminated ? (
                          <Pill accent="crisis">Eliminado</Pill>
                        ) : nextRound ? (
                          <span className="text-[10px] text-muted">Próximo jogo: rodada {nextRound}</span>
                        ) : null}
                      </div>
                      <ol
                        className="grid gap-1 text-center text-[10px]"
                        style={{ gridTemplateColumns: `repeat(${def.stages.length}, minmax(0, 1fr))` }}
                      >
                        {def.stages.map((stage, i) => {
                          const result = cup.results.find((r) => r.stageIndex === i)
                          return (
                            <li
                              key={stage}
                              className={`rounded-lg border p-1 ${
                                result
                                  ? result.won
                                    ? 'border-money/50 text-money'
                                    : 'border-crisis/50 text-crisis'
                                  : i === cup.stageIndex && !cup.eliminated && !cup.champion
                                    ? 'border-gold text-gold'
                                    : 'border-line text-muted'
                              }`}
                              title={result ? `${result.opponent}${result.penalties ? ' (pênaltis)' : ''}` : undefined}
                            >
                              <div className="truncate font-semibold">{stage}</div>
                              {result ? (
                                <div className="my-0.5 flex justify-center">
                                  <NamedClubBadge name={result.opponent} size={16} />
                                </div>
                              ) : null}
                              <div className="tabular-nums">
                                {result ? `${result.goalsFor}×${result.goalsAgainst}${result.penalties ? ' (p)' : ''}` : '—'}
                              </div>
                            </li>
                          )
                        })}
                      </ol>
                    </div>
                  )
                })}
              </div>
              <p className="mt-2 text-[11px] text-muted">
                Jogos de copa acontecem no meio da semana, junto com a rodada. Empate vai para os pênaltis. (p) = decidido nos
                pênaltis.
              </p>
            </Section>
          ) : null}

          <Section title="Bicho por vitória" icon={<ArrowDownUp size={14} className="text-money" aria-hidden="true" />}>
            <div className="grid grid-cols-2 gap-1.5">
              {([0, 1, 2, 3] as BonusLevel[]).map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => st().setBonusLevel(lvl)}
                  aria-pressed={bonusLevel === lvl}
                  className={`rounded-xl border px-2 py-2 text-left text-xs ${
                    bonusLevel === lvl ? 'border-money bg-money/10 text-money' : 'border-line text-muted hover:text-white'
                  }`}
                >
                  <div className="font-semibold">{BONUS_LABELS[lvl]}</div>
                  <div className="text-[10px]">
                    {lvl === 0 ? 'Grátis' : `${formatCompactMoney(lvl * BONUS_BASE[division] * 11)} por vitória`}
                  </div>
                </button>
              ))}
            </div>
          </Section>

          <Section title="Comissão técnica" icon={<UserCog size={14} className="text-vip" aria-hidden="true" />}>
            <div className="mb-2 rounded-xl border border-vip/40 bg-vip/5 p-2.5 text-sm">
              <div className="font-semibold">{coach.name}</div>
              <div className="text-[11px] text-muted">
                {coach.style} · qualidade +{coach.quality} · {formatCompactMoney(coach.salary)}/rod.
              </div>
            </div>
            <ul className="space-y-1.5">
              {COACHES.filter((c) => c.id !== coachId).map((c) => (
                <li key={c.id} className="flex items-center gap-2 rounded-xl border border-line bg-bg/40 p-2 text-xs">
                  <div className="min-w-0 flex-1">
                    <div className="font-semibold">{c.name}</div>
                    <div className="text-[10px] text-muted">
                      {c.style} · +{c.quality} · {formatCompactMoney(c.salary)}/rod.
                    </div>
                  </div>
                  <ActionButton
                    size="sm"
                    accent="vip"
                    variant="outline"
                    disabled={vault < c.hireCost}
                    onClick={() => notify(st().hireCoach(c.id))}
                  >
                    {c.hireCost > 0 ? formatCompactMoney(c.hireCost) : 'Grátis'}
                  </ActionButton>
                </li>
              ))}
            </ul>
          </Section>
        </div>
      </div>
      <ConfirmModal
        open={crossBuy !== null}
        title="Comprar da sua agência?"
        danger
        body={
          crossBuy
            ? `${crossBuy.nickname} sai da sua agência por ${formatCompactMoney(agencyAskingPrice(crossBuy))}. O cofre paga, a agência recebe a parte dela e a investigação sobe nos dois modos.`
            : ''
        }
        confirmLabel="Fechar negócio"
        onConfirm={() => {
          if (crossBuy) notify(buyFromOwnAgency(crossBuy.id), 'Conflito de interesses')
          setCrossBuy(null)
        }}
        onClose={() => setCrossBuy(null)}
      />
      <PlayerSheet
        player={sheet}
        salaryUnit="/rod."
        value={sheet ? transferValue(sheet) : undefined}
        onClose={() => setSheet(null)}
        footer={
          sheet && squad.some((p) => p.id === sheet.id) ? (
            <ActionButton
              accent="gold"
              className="w-full"
              disabled={(talksBlocked[sheet.id] ?? 0) > totalRounds}
              onClick={() => {
                const target = sheet
                setSheet(null)
                openNegotiation(
                  clubToPlayerSession({
                    player: target,
                    baseSalary: Math.max(target.salary, salaryFor(target.overall, target.isStar)),
                    marketValue: transferValue(target),
                    renewal: true,
                    clubName: profile.clubName,
                  }),
                  (result) => {
                    if (result.status === 'accepted') notify(st().renewContract(target.id, result.values), 'Renovação assinada')
                    else if (result.status !== 'cancelled')
                      st().negotiationFailed(
                        target.id,
                        result.status,
                        (result.values.underTable ?? 0) + (result.values.kickback ?? 0) > 0,
                      )
                  },
                )
              }}
            >
              {(talksBlocked[sheet.id] ?? 0) > totalRounds
                ? 'Não quer conversar agora'
                : `Negociar renovação (contrato: ${sheet.contractYears} temp.)`}
            </ActionButton>
          ) : null
        }
      />
    </div>
  )
}
