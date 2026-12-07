import { AlertOctagon, Inbox, Newspaper, Receipt, Scale, Zap } from 'lucide-react'
import { getCrisis } from '../../../data/president/crises'
import { getSponsor } from '../../../data/president/infrastructure'
import { formatCompactMoney, formatMoney } from '../../../lib/format'
import { membershipRevenuePerRound, wagesPerRound } from '../../../lib/presidentEngine'
import { usePresidentStore } from '../../../stores/presidentStore'
import { notify } from '../../../stores/toastStore'
import type { PresidentNews } from '../../../types/president'
import { ActionButton, EmptyState, Pill, Section } from '../../shared/ui'
import { transferValue } from '../../../data/president/squadPool'
import { clubSaleSession } from '../../../lib/contracts'
import { personalityFromId } from '../../../lib/football'
import { useNegotiationStore } from '../../../stores/negotiationStore'
import { PlayRoundButton } from '../PlayRoundButton'

const TONE: Record<PresidentNews['tone'], string> = {
  good: 'border-l-money',
  bad: 'border-l-gold',
  neutral: 'border-l-zinc-600',
  scandal: 'border-l-crisis',
}

export function CabinetTab() {
  const crises = usePresidentStore((s) => s.crises)
  const res = usePresidentStore((s) => s.resources)
  const finances = usePresidentStore((s) => s.finances)
  const news = usePresidentStore((s) => s.news)
  const debt = usePresidentStore((s) => s.debt)
  const squad = usePresidentStore((s) => s.squad)
  const coachId = usePresidentStore((s) => s.coachId)
  const sponsorId = usePresidentStore((s) => s.sponsorId)
  const sponsorRoundsLeft = usePresidentStore((s) => s.sponsorRoundsLeft)
  const fanBase = usePresidentStore((s) => s.fanBase)
  const membershipLevel = usePresidentStore((s) => s.membershipLevel)
  const stats = usePresidentStore((s) => s.stats)
  const resolveCrisis = usePresidentStore((s) => s.resolveCrisis)
  const offers = usePresidentStore((s) => s.offers)
  const totalRounds = usePresidentStore((s) => s.totalRounds)
  const acceptOffer = usePresidentStore((s) => s.acceptOffer)
  const rejectOffer = usePresidentStore((s) => s.rejectOffer)
  const negotiationFailed = usePresidentStore((s) => s.negotiationFailed)
  const openNegotiation = useNegotiationStore((s) => s.open)

  const last = finances[0]
  const sponsor = sponsorId ? getSponsor(sponsorId) : undefined
  const rows: { label: string; value: number }[] = last
    ? [
        { label: 'Bilheteria', value: last.tickets },
        { label: 'Sócio-torcedor', value: last.members },
        { label: 'Cota de TV', value: last.tv },
        { label: 'Patrocínio', value: last.sponsor },
        { label: 'Prêmios', value: last.other },
        { label: 'Folha salarial', value: -last.wages },
        { label: 'Manutenção', value: -last.maintenance },
        { label: 'Juros da dívida', value: -last.interest },
        { label: 'Bicho', value: -last.bonuses },
      ].filter((r) => r.value !== 0)
    : []

  return (
    <div className="space-y-4">
      <PlayRoundButton />

      {offers.length > 0 ? (
        <Section
          title={`Propostas recebidas (${offers.length})`}
          icon={<Inbox size={14} className="text-money" aria-hidden="true" />}
        >
          <ul className="space-y-2">
            {offers.map((o) => {
              const player = squad.find((p) => p.id === o.playerId)
              if (!player) return null
              const value = transferValue(player)
              return (
                <li key={o.id} className="rounded-2xl border border-money/30 bg-money/5 p-3">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <div className="text-sm">
                      <span className="font-semibold">{o.club}</span> quer{' '}
                      <span className="font-semibold">{player.nickname}</span>
                    </div>
                    <div className="font-display text-2xl leading-none text-money tabular-nums">{formatCompactMoney(o.fee)}</div>
                  </div>
                  <div className="mt-1 text-[11px] text-muted">
                    Valor de mercado {formatCompactMoney(value)} · multa rescisória{' '}
                    {formatCompactMoney(player.clauses.releaseClause)} · expira em {Math.max(0, o.expiresAt - totalRounds)}{' '}
                    rodada(s)
                  </div>
                  <div className="mt-2 grid grid-cols-3 gap-1.5">
                    <ActionButton size="sm" onClick={() => notify(acceptOffer(o.id), 'Venda')}>
                      Aceitar
                    </ActionButton>
                    <ActionButton
                      size="sm"
                      accent="gold"
                      variant="outline"
                      onClick={() =>
                        openNegotiation(
                          clubSaleSession({
                            player,
                            buyerClub: o.club,
                            offerFee: o.fee,
                            marketValue: value,
                            directorPersonality: personalityFromId(`${o.club}:diretor`),
                          }),
                          (r) => {
                            if (r.status === 'accepted') notify(acceptOffer(o.id, r.values.fee, r.values.kickback ?? 0), 'Venda')
                            else if (r.status !== 'cancelled') {
                              rejectOffer(o.id)
                              negotiationFailed(player.id, r.status, (r.values.kickback ?? 0) > 0)
                              notify({ ok: false, message: `O ${o.club} desistiu de ${player.nickname}.` })
                            }
                          },
                        )
                      }
                    >
                      Negociar
                    </ActionButton>
                    <ActionButton size="sm" variant="ghost" onClick={() => notify(rejectOffer(o.id))}>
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
        title={`Crises no gabinete (${crises.length})`}
        icon={<AlertOctagon size={14} className="text-crisis" aria-hidden="true" />}
      >
        {crises.length === 0 ? (
          <EmptyState
            icon={<Scale size={22} />}
            title="Gabinete em paz"
            text="Nenhuma crise aberta. Aproveite antes que o telefone toque."
          />
        ) : (
          <ul className="space-y-3">
            {crises.map((c) => {
              const def = getCrisis(c.crisisId)
              if (!def) return null
              return (
                <li key={c.uid} className="rounded-2xl border border-crisis/40 bg-crisis/5 p-4">
                  <div className="font-display text-2xl leading-none tracking-wide text-crisis">{def.title}</div>
                  <p className="mt-1.5 text-sm text-zinc-300">{def.description}</p>
                  <div className="mt-3 grid gap-2 md:grid-cols-3">
                    {def.options.map((o, i) => {
                      const personalNeed = (o.success.personal ?? 0) < 0 ? -(o.success.personal ?? 0) * c.scale : 0
                      const blocked = res.politicalEnergy < o.energyCost || personalNeed > res.personalWealth
                      return (
                        <button
                          key={o.label}
                          type="button"
                          disabled={blocked}
                          onClick={() => notify(resolveCrisis(c.uid, i), def.title)}
                          className="flex flex-col rounded-xl border border-line bg-card p-3 text-left transition hover:border-gold/60 disabled:cursor-not-allowed disabled:opacity-40"
                        >
                          <span className="text-sm font-semibold">{o.label}</span>
                          <span className="mt-0.5 text-xs text-muted">{o.description}</span>
                          <span className="mt-2 flex flex-wrap gap-1">
                            {o.energyCost > 0 ? (
                              <Pill accent="vip">
                                <Zap size={10} aria-hidden="true" />
                                {o.energyCost}
                              </Pill>
                            ) : null}
                            <Pill accent={o.successChance >= 0.8 ? 'money' : o.successChance >= 0.5 ? 'gold' : 'crisis'}>
                              {Math.round(o.successChance * 100)}% de dar certo
                            </Pill>
                            {o.success.vault ? (
                              <Pill accent={o.success.vault > 0 ? 'money' : 'crisis'}>
                                Cofre {o.success.vault > 0 ? '+' : '−'}
                                {formatCompactMoney(Math.abs(o.success.vault * c.scale))}
                              </Pill>
                            ) : null}
                            {o.success.personal ? (
                              <Pill accent={o.success.personal > 0 ? 'gold' : 'crisis'}>
                                Bolso {o.success.personal > 0 ? '+' : '−'}
                                {formatCompactMoney(Math.abs(o.success.personal * c.scale))}
                              </Pill>
                            ) : null}
                            {o.success.sellClub ? <Pill accent="crisis">Encerra a gestão</Pill> : null}
                          </span>
                        </button>
                      )
                    })}
                  </div>
                </li>
              )
            })}
          </ul>
        )}
      </Section>

      <div className="grid gap-4 lg:grid-cols-2">
        <Section title="Resumo financeiro" icon={<Receipt size={14} className="text-money" aria-hidden="true" />}>
          {last ? (
            <>
              <div className="text-[11px] text-muted">Última rodada ({last.round})</div>
              <ul className="mt-2 space-y-1 text-sm">
                {rows.map((r) => (
                  <li key={r.label} className="flex justify-between">
                    <span className="text-muted">{r.label}</span>
                    <span className={`tabular-nums ${r.value >= 0 ? 'text-money' : 'text-crisis'}`}>
                      {r.value >= 0 ? '+' : '−'}
                      {formatMoney(Math.abs(r.value))}
                    </span>
                  </li>
                ))}
                <li className="flex justify-between border-t border-line pt-1 font-semibold">
                  <span>Saldo</span>
                  <span className={`tabular-nums ${last.net >= 0 ? 'text-money' : 'text-crisis'}`}>
                    {last.net >= 0 ? '+' : '−'}
                    {formatMoney(Math.abs(last.net))}
                  </span>
                </li>
              </ul>
            </>
          ) : (
            <p className="text-xs text-muted">Jogue a primeira rodada para ver o fluxo de caixa.</p>
          )}
          <dl className="mt-4 grid grid-cols-2 gap-2 text-xs">
            <div className="rounded-xl border border-line bg-bg/50 p-2">
              <dt className="text-muted">Folha por rodada</dt>
              <dd className="font-semibold text-crisis tabular-nums">{formatCompactMoney(wagesPerRound(squad, coachId))}</dd>
            </div>
            <div className="rounded-xl border border-line bg-bg/50 p-2">
              <dt className="text-muted">Dívida</dt>
              <dd className="font-semibold text-crisis tabular-nums">{formatCompactMoney(debt)}</dd>
            </div>
            <div className="rounded-xl border border-line bg-bg/50 p-2">
              <dt className="text-muted">Sócios (receita)</dt>
              <dd className="font-semibold text-money tabular-nums">
                {formatCompactMoney(membershipRevenuePerRound(fanBase, membershipLevel, res.approval))}
              </dd>
            </div>
            <div className="rounded-xl border border-line bg-bg/50 p-2">
              <dt className="text-muted">Patrocínio</dt>
              <dd className="truncate font-semibold">{sponsor ? `${sponsorRoundsLeft} rodadas` : 'Sem master'}</dd>
            </div>
          </dl>
          {res.clubVault < 0 ? (
            <p className="mt-3 rounded-xl border border-crisis/50 bg-crisis/10 p-2 text-xs text-crisis">
              Cofre negativo: salários atrasados derrubam moral, aprovação e podem causar greve.
            </p>
          ) : null}
        </Section>

        <Section title="Plantão esportivo" icon={<Newspaper size={14} className="text-gold" aria-hidden="true" />}>
          <div className="mb-2 flex flex-wrap gap-1.5 text-[11px]">
            <Pill accent="money">{stats.wins}V</Pill>
            <Pill>{stats.draws}E</Pill>
            <Pill accent="crisis">{stats.losses}D</Pill>
            <Pill accent="gold">{stats.titles} títulos</Pill>
            <Pill accent="vip">{stats.crisesSolved} crises</Pill>
          </div>
          <ul className="max-h-80 space-y-2 overflow-y-auto pr-1">
            {news.map((n) => (
              <li key={n.id} className={`rounded-xl border border-l-4 border-line bg-bg/50 px-3 py-2 ${TONE[n.tone]}`}>
                <div className="text-xs leading-snug">{n.headline}</div>
                <div className="mt-0.5 text-[10px] text-muted">
                  T{n.season} · R{n.round}
                </div>
              </li>
            ))}
          </ul>
        </Section>
      </div>
    </div>
  )
}
