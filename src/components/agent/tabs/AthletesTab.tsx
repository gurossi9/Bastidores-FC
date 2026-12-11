import {
  ArrowUpRight,
  Clock,
  Dumbbell,
  FileSignature,
  Flame,
  HandCoins,
  Inbox,
  Radio,
  Search,
  Smile,
  UserMinus,
  Users,
  X,
} from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { PlayerCard } from '../../ui/PlayerCard'
import { NamedClubBadge } from '../../ui/ClubBadge'
import { OWNERSHIP_OPTIONS, playerMarketSalary, playerMarketValue, POSITION_LABELS } from '../../../data/agent/players'
import { getAgentRank } from '../../../data/agent/ranks'
import { getRegion } from '../../../data/agent/regions'
import { useNow } from '../../../hooks/useGameClock'
import { effectiveAttributes, rosterLimit, saleOffer, transferUpInfo, windowStatus } from '../../../lib/agentEngine'
import { formatCompactMoney, formatDuration } from '../../../lib/format'
import { useAgentStore } from '../../../stores/agentStore'
import { notify } from '../../../stores/toastStore'
import type { AgentPlayer } from '../../../types/agent'
import { ConfirmModal } from '../../shared/ConfirmModal'
import { PlayerSheet } from '../../shared/PlayerSheet'
import { formLabel, PERSONALITIES, personalityFromId } from '../../../lib/football'
import { agentSaleSession, agentToClubSession } from '../../../lib/contracts'
import { acceptOwnClubOffer } from '../../../lib/crossMode'
import { useNegotiationStore } from '../../../stores/negotiationStore'
import { ActionButton, EmptyState, MiniBar, Pill, Section } from '../../shared/ui'
import { AgentMatchModal } from '../AgentMatchModal'
import { watchCooldownLeft } from '../../../lib/agentMatch'

/** Quanto menor o Olho Clínico, mais vaga a leitura do potencial. */
const potentialLabel = (player: AgentPlayer, olhoClinico: number): string => {
  const spread = Math.max(0, Math.round(10 - olhoClinico / 2))
  if (spread === 0) return `${player.potential}`
  const offset = ((player.id.charCodeAt(player.id.length - 1) % 3) - 1) * Math.round(spread / 2)
  const center = player.potential + offset
  return `${Math.max(player.overall, center - spread)}–${Math.min(99, center + spread)}`
}

/** Clube atual com escudo (cores reais quando o clube está no banco). */
function ClubTag({ name }: { name: string }) {
  return (
    <span className="flex items-center gap-1">
      <NamedClubBadge name={name} size={14} />
      <span className="text-white/80">{name}</span>
    </span>
  )
}

function PlayerHeader({
  player,
  potential,
  onOpen,
  tag,
  children,
}: {
  player: AgentPlayer
  potential: string
  onOpen: () => void
  tag?: { label: string; value: string }
  children?: ReactNode
}) {
  const region = getRegion(player.region)
  const form = formLabel(player.form)
  return (
    <div className="flex items-start gap-3">
      <PlayerCard
        size="sm"
        player={player}
        tag={tag}
        club={<NamedClubBadge name={player.club} size={16} />}
        onClick={onOpen}
        ariaLabel={`Abrir ficha de ${player.nickname}`}
      />
      <div className="min-w-0 flex-1">
        <button
          type="button"
          onClick={onOpen}
          className="max-w-full truncate text-left font-display text-lg leading-tight font-bold tracking-wide underline decoration-white/10 underline-offset-4 hover:decoration-money"
        >
          {player.nickname}
        </button>
        <div className="truncate text-[11px] text-muted">
          {player.name} · {Math.floor(player.age)} anos
        </div>
        <div className="mt-1 flex flex-wrap gap-1">
          {player.realId ? <Pill accent="money">Elenco real 2026</Pill> : null}
          <Pill accent="vip">{POSITION_LABELS[player.position]}</Pill>
          <Pill>{region.short}</Pill>
          <Pill accent="gold">Pot. {potential}</Pill>
          <Pill>{PERSONALITIES[player.personality].label}</Pill>
          <Pill accent={form.tone}>Forma {player.form.toFixed(1)}</Pill>
        </div>
        {children}
      </div>
    </div>
  )
}

export function AthletesTab({ windowOpen }: { windowOpen: boolean }) {
  const now = useNow()
  const roster = useAgentStore((s) => s.roster)
  const scouted = useAgentStore((s) => s.scouted)
  const res = useAgentStore((s) => s.resources)
  const base = useAgentStore((s) => s.attributes)
  const items = useAgentStore((s) => s.items)
  const staff = useAgentStore((s) => s.staff)
  const anchor = useAgentStore((s) => s.cycleAnchor)
  const suspended = useAgentStore((s) => s.suspendedUntil !== null)
  const store = useAgentStore.getState
  const [releasing, setReleasing] = useState<AgentPlayer | null>(null)
  const [sheet, setSheet] = useState<AgentPlayer | null>(null)
  const [watching, setWatching] = useState<AgentPlayer | null>(null)
  const openNegotiation = useNegotiationStore((s) => s.open)

  const offers = useAgentStore((s) => s.offers)

  /** Venda em duas etapas: passe com o clube comprador, depois o contrato do atleta no clube novo. */
  const negotiateOffer = (offerId: string) => {
    const offer = store().offers.find((o) => o.id === offerId)
    const player = offer ? store().roster.find((p) => p.id === offer.playerId) : undefined
    if (!offer || !player) return
    const started = store().startTalks(player.id)
    if (!started.ok) {
      notify(started)
      return
    }
    const director = personalityFromId(`${offer.club}:diretor`)
    openNegotiation(
      agentSaleSession({
        player,
        buyerClub: offer.club,
        offerFee: offer.fee,
        ownership: player.ownership,
        directorPersonality: director,
        labia: attrs.labia,
      }),
      (sale) => {
        if (sale.status !== 'accepted') {
          if (sale.status !== 'cancelled') {
            store().rejectOffer(offer.id)
            store().negotiationFailed(player.id, sale.status)
          }
          return
        }
        notify({ ok: true, message: 'Passe acertado. Agora o contrato do atleta no clube novo.' }, 'Etapa 1 de 2')
        window.setTimeout(() => {
          const moved = { ...player, region: offer.region }
          openNegotiation(
            agentToClubSession({
              player,
              clubName: offer.club,
              marketSalary: playerMarketSalary(player.overall, offer.region),
              marketValue: playerMarketValue(moved),
              renewal: false,
              directorPersonality: director,
              labia: attrs.labia,
            }),
            (contract) => {
              if (contract.status === 'accepted')
                notify(store().acceptOffer(offer.id, sale.values, contract.values), 'Transferência')
              else if (contract.status !== 'cancelled') {
                store().rejectOffer(offer.id)
                store().negotiationFailed(player.id, contract.status)
                notify({ ok: false, message: `O contrato não saiu e o ${offer.club} desistiu.` })
              }
            },
          )
        }, 350)
      },
    )
  }

  const openRenewal = (p: AgentPlayer) => {
    const started = store().startTalks(p.id)
    if (!started.ok) {
      notify(started)
      return
    }
    const session = agentToClubSession({
      player: p,
      clubName: p.club,
      marketSalary: Math.max(p.salary, playerMarketSalary(p.overall, p.region)),
      marketValue: playerMarketValue(p),
      renewal: true,
      directorPersonality: personalityFromId(`${p.club}:diretor`),
      labia: attrs.labia,
    })
    openNegotiation(session, (result) => {
      if (result.status === 'accepted') notify(store().applyContract(p.id, result.values), 'Renovação assinada')
      else if (result.status !== 'cancelled') store().negotiationFailed(p.id, result.status)
    })
  }

  const attrs = effectiveAttributes(base, items, staff)
  const rank = getAgentRank(res.prestige)
  const limit = rosterLimit(rank.index)
  const ws = windowStatus(now, anchor)
  const canTrade = windowOpen && ws.open && !suspended

  return (
    <div className="space-y-4">
      {offers.length > 0 ? (
        <Section
          title={`Propostas na mesa (${offers.length})`}
          icon={<Inbox size={14} className="text-money" aria-hidden="true" />}
        >
          <ul className="space-y-2">
            {offers.map((o) => {
              const player = roster.find((p) => p.id === o.playerId)
              if (!player) return null
              const share = Math.round((o.fee * player.ownership) / 100)
              return (
                <li
                  key={o.id}
                  className={`rounded-2xl border p-3 ${o.fromUserClub ? 'border-crisis/40 bg-crisis/5' : 'border-money/30 bg-money/5'}`}
                >
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <div className="flex items-center gap-2 text-sm">
                      <NamedClubBadge name={o.club} size={22} />
                      <span>
                      <span className="font-semibold">{o.club}</span> ({getRegion(o.region).short}) quer{' '}
                      <span className="font-semibold">{player.nickname}</span>
                      </span>
                    </div>
                    <div className="font-display text-2xl leading-none text-money tabular-nums">{formatCompactMoney(o.fee)}</div>
                  </div>
                  <div className="mt-1 text-[11px] text-muted">
                    Sua parte ({player.ownership}%): {formatCompactMoney(share)} · multa rescisória{' '}
                    {formatCompactMoney(player.clauses.releaseClause)} · expira em {formatDuration((o.expiresAt - now) / 1000)}
                  </div>
                  {o.fromUserClub ? (
                    <p className="mt-1 text-[11px] text-crisis">
                      É o clube que você preside no Cartola. Fechar sobe o risco e a investigação.
                    </p>
                  ) : null}
                  <div className="mt-2 grid grid-cols-3 gap-1.5">
                    <ActionButton
                      size="sm"
                      disabled={suspended}
                      onClick={() => notify(o.fromUserClub ? acceptOwnClubOffer(o.id) : store().acceptOffer(o.id), 'Venda')}
                    >
                      Aceitar
                    </ActionButton>
                    <ActionButton
                      size="sm"
                      accent="gold"
                      variant="outline"
                      disabled={suspended || o.fromUserClub}
                      onClick={() => negotiateOffer(o.id)}
                    >
                      Negociar
                    </ActionButton>
                    <ActionButton size="sm" variant="ghost" onClick={() => notify(store().rejectOffer(o.id))}>
                      Recusar
                    </ActionButton>
                  </div>
                </li>
              )
            })}
          </ul>
        </Section>
      ) : null}

      <Section
        title={`Na mira (${scouted.length})`}
        icon={<Search size={14} className="text-vip" aria-hidden="true" />}
        action={<span className="text-[11px] text-muted">Jogadas de olheiro nas Séries A–D e na América do Sul trazem promessas reais</span>}
      >
        {scouted.length === 0 ? (
          <EmptyState
            icon={<Search size={22} />}
            title="Nenhum garoto observado"
            text="Vá às Jogadas e observe peneiras para encontrar jovens talentos."
          />
        ) : (
          <ul className="grid gap-3 md:grid-cols-2">
            {scouted.map((sp) => {
              const value = playerMarketValue(sp.player)
              return (
                <li key={sp.player.id} className="rounded-2xl border border-white/5 bg-black/30 p-3">
                  <div className="flex items-start gap-2">
                    <div className="flex-1">
                      <PlayerHeader
                        player={sp.player}
                        potential={potentialLabel(sp.player, attrs.olhoClinico)}
                        onOpen={() => setSheet(sp.player)}
                        tag={{ label: 'Val.', value: formatCompactMoney(value) }}
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => store().dismissScouted(sp.player.id)}
                      aria-label={`Descartar ${sp.player.nickname}`}
                      className="rounded-lg p-1 text-muted hover:text-white"
                    >
                      <X size={14} />
                    </button>
                  </div>
                  <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-muted">
                    <ClubTag name={sp.player.club} />
                    <span>Valor {formatCompactMoney(value)}</span>
                    <span>Luvas {formatCompactMoney(sp.signingFee)}</span>
                    <span className="flex items-center gap-1">
                      <Clock size={10} aria-hidden="true" /> some em {formatDuration((sp.expiresAt - now) / 1000)}
                    </span>
                  </div>
                  <div className="mt-2 grid grid-cols-3 gap-1.5">
                    {OWNERSHIP_OPTIONS.map((share) => {
                      const cost = sp.signingFee + Math.round((value * share) / 100)
                      return (
                        <ActionButton
                          key={share}
                          size="sm"
                          variant={share === 50 ? 'solid' : 'outline'}
                          disabled={res.cleanCash < cost || roster.length >= limit}
                          onClick={() => notify(store().signPlayer(sp.player.id, share))}
                          className="flex-col !gap-0 py-1.5"
                        >
                          <span>{share}% do passe</span>
                          <span className="text-[10px] font-normal opacity-80">{formatCompactMoney(cost)}</span>
                        </ActionButton>
                      )
                    })}
                  </div>
                </li>
              )
            })}
          </ul>
        )}
      </Section>

      <Section
        title={`Carteira (${roster.length}/${limit})`}
        icon={<Users size={14} className="text-money" aria-hidden="true" />}
        action={
          <span className={`text-[11px] font-semibold ${canTrade ? 'text-money' : 'text-muted'}`}>
            {canTrade ? `Janela aberta · ${formatDuration(ws.secondsLeft)}` : `Janela abre em ${formatDuration(ws.secondsLeft)}`}
          </span>
        }
      >
        {roster.length === 0 ? (
          <EmptyState
            icon={<Users size={22} />}
            title="Carteira vazia"
            text="Assine um garoto da lista acima para começar a lucrar com o passe dele."
          />
        ) : (
          <ul className="grid gap-3 md:grid-cols-2">
            {roster.map((p) => {
              const region = getRegion(p.region)
              const value = playerMarketValue(p)
              const offer = Math.round((saleOffer(p, attrs.labia, ws.cycleIndex) * p.ownership) / 100)
              const up = transferUpInfo(p, rank.index, attrs.labia)
              const atCeiling = p.overall >= p.potential
              return (
                <li key={p.id} className="flex flex-col rounded-2xl border border-white/5 bg-black/30 p-3">
                  <PlayerHeader
                    player={p}
                    potential={potentialLabel(p, attrs.olhoClinico)}
                    onOpen={() => setSheet(p)}
                    tag={{ label: 'Passe', value: `${p.ownership}%` }}
                  >
                    <div className="mt-2 space-y-1.5 text-[11px]">
                    <div className="flex items-center gap-2">
                      <Dumbbell size={11} className="text-vip" aria-hidden="true" />
                      <span className="w-11 text-muted">Treino</span>
                      <div className="flex-1">
                        <MiniBar value={atCeiling ? 100 : p.trainingXp} accent="vip" />
                      </div>
                      <span className="w-8 text-right tabular-nums">{atCeiling ? 'teto' : `${Math.floor(p.trainingXp)}%`}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Smile size={11} className="text-money" aria-hidden="true" />
                      <span className="w-11 text-muted">Moral</span>
                      <div className="flex-1">
                        <MiniBar value={p.morale} accent={p.morale < 40 ? 'crisis' : 'money'} />
                      </div>
                      <span className="w-8 text-right tabular-nums">{Math.round(p.morale)}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Flame size={11} className="text-gold" aria-hidden="true" />
                      <span className="w-11 text-muted">Hype</span>
                      <div className="flex-1">
                        <MiniBar value={p.hype} accent="gold" />
                      </div>
                      <span className="w-8 text-right tabular-nums">{Math.round(p.hype)}</span>
                    </div>
                  </div>
                  </PlayerHeader>
                  <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-muted">
                    <ClubTag name={p.club} />
                    <span>{p.ownership}% do passe</span>
                    <span>Valor total {formatCompactMoney(value)}</span>
                    <span className={p.contractYears <= 1 ? 'font-semibold text-crisis' : ''}>
                      Contrato {p.contractYears.toFixed(1)} ano{p.contractYears === 1 ? '' : 's'}
                    </span>
                  </div>

                  <ActionButton
                    size="sm"
                    accent="money"
                    variant="outline"
                    className="mt-3 w-full"
                    disabled={watchCooldownLeft(p.id, now) > 0}
                    onClick={() => setWatching(p)}
                  >
                    <Radio size={12} aria-hidden="true" />{' '}
                    {watchCooldownLeft(p.id, now) > 0
                      ? `Próximo jogo em ${formatDuration(Math.ceil(watchCooldownLeft(p.id, now) / 1000))}`
                      : `Assistir jogo do ${p.club}`}
                  </ActionButton>
                  <div className="mt-1.5 grid grid-cols-2 gap-1.5">
                    <ActionButton
                      size="sm"
                      accent="vip"
                      variant="outline"
                      disabled={atCeiling || res.cleanCash < region.trainingCost || res.energy < 8}
                      onClick={() => notify(store().trainPlayer(p.id))}
                    >
                      <Dumbbell size={12} aria-hidden="true" /> Treinar {formatCompactMoney(region.trainingCost)}
                    </ActionButton>
                    <ActionButton
                      size="sm"
                      accent="gold"
                      variant="outline"
                      disabled={res.energy < 10 || suspended}
                      onClick={() => openRenewal(p)}
                    >
                      <FileSignature size={12} aria-hidden="true" /> Negociar renovação
                    </ActionButton>
                  </div>

                  {canTrade ? (
                    <div className="mt-1.5 grid gap-1.5">
                      <div className="grid grid-cols-2 gap-1.5">
                        <ActionButton size="sm" onClick={() => notify(store().sellPlayer(p.id, false))}>
                          <HandCoins size={12} aria-hidden="true" /> Vender {formatCompactMoney(offer)}
                        </ActionButton>
                        <ActionButton
                          size="sm"
                          accent="crisis"
                          variant="outline"
                          onClick={() => notify(store().sellPlayer(p.id, true))}
                        >
                          Com parte por fora
                        </ActionButton>
                      </div>
                      <ActionButton
                        size="sm"
                        accent="gold"
                        disabled={!up.possible}
                        onClick={() => notify(store().transferUp(p.id))}
                        title={up.reason}
                      >
                        <ArrowUpRight size={12} aria-hidden="true" />
                        {up.possible
                          ? `Levar para ${up.nextRegionName} · comissão ${formatCompactMoney(up.commission)}`
                          : up.nextRegionName
                            ? `${up.nextRegionName}: ${up.reason}`
                            : up.reason}
                      </ActionButton>
                    </div>
                  ) : (
                    <p className="mt-2 text-center text-[11px] text-muted">
                      {suspended ? 'Negociações bloqueadas pela suspensão.' : 'Vendas e transferências só com a janela aberta.'}
                    </p>
                  )}
                  <button
                    type="button"
                    onClick={() => setReleasing(p)}
                    className="mt-2 flex items-center justify-center gap-1 text-[11px] text-muted hover:text-crisis"
                  >
                    <UserMinus size={11} aria-hidden="true" /> Liberar atleta
                  </button>
                </li>
              )
            })}
          </ul>
        )}
      </Section>

      {watching ? <AgentMatchModal player={watching} onClose={() => setWatching(null)} /> : null}

      <PlayerSheet
        player={sheet}
        salaryUnit="/mês"
        value={sheet ? playerMarketValue(sheet) : undefined}
        subtitle={
          sheet
            ? `${sheet.club} · ${getRegion(sheet.region).short} · potencial ${potentialLabel(sheet, attrs.olhoClinico)}`
            : undefined
        }
        onClose={() => setSheet(null)}
      />

      <ConfirmModal
        open={releasing !== null}
        title="Liberar atleta?"
        body={
          releasing
            ? `${releasing.nickname} deixa a agência e você perde os ${releasing.ownership}% do passe sem receber nada.`
            : ''
        }
        confirmLabel="Liberar"
        onConfirm={() => {
          if (releasing) notify(store().releasePlayer(releasing.id))
          setReleasing(null)
        }}
        onClose={() => setReleasing(null)}
      />
    </div>
  )
}
