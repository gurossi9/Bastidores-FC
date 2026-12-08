import { CalendarDays, ClipboardList, Flag, Megaphone, Play, Route, Trophy } from 'lucide-react'
import { useMemo, useState } from 'react'
import {
  ULTRAS_FESTAS,
  actionsAvailable,
  getTransport,
  getUltrasAction,
  getUltrasFesta,
  getUltrasMaterial,
  getUltrasRank,
  getUltrasWing,
  planCaravan as planCaravanData,
  rankAtLeast,
  transportsFor,
} from '../../../data/ultras'
import { getRealClub } from '../../../data/realClubs'
import { formatMoney } from '../../../lib/format'
import { CARAVAN_SUBSIDY, seasonYear } from '../../../lib/ultrasEngine'
import { nextFixtureOf, useUltrasStore } from '../../../stores/ultrasStore'
import type { UltrasFestaDef, UltrasState } from '../../../types/ultras'
import { ActionButton, Pill, Section } from '../../shared/ui'
import { RealClubBadge, RealClubTag, effectChips, formatMembers, runUltras } from '../shared'

const CATEGORY_LABEL: Record<string, string> = {
  festa: 'Festa',
  politica: 'Política',
  social: 'Social',
  financas: 'Finanças',
  recrutamento: 'Recrutamento',
  regularizacao: 'Regularização',
  imprensa: 'Imprensa',
}

/** Por que a festa não pode ser planejada agora (ou `null` se pode). */
const festaBlock = (s: UltrasState, f: UltrasFestaDef): string | null => {
  if (!rankAtLeast(s.rank, f.minRank)) return `Patamar: ${getUltrasRank(f.minRank).name}`
  if (s.members < f.minMembers) return `${formatMembers(f.minMembers)} membros`
  if (f.requiresWing && !s.wings.some((w) => w.id === f.requiresWing)) return `Ala ${getUltrasWing(f.requiresWing).name}`
  if (f.needsPermit && s.status.relacaoAutoridades < f.minAuthorities) return `Autoridades ${f.minAuthorities}`
  for (const [id, qty] of Object.entries(f.materials)) {
    const have = s.materials.find((m) => m.materialId === id)?.quantity ?? 0
    if (have < qty) return `Falta ${qty - have}x ${getUltrasMaterial(id)?.name ?? id}`
  }
  if (s.cash < f.cost) return 'Caixa'
  return null
}

function FestaPlanner() {
  const s = useUltrasStore()
  const planned = s.plannedFestaId ? getUltrasFesta(s.plannedFestaId) : null
  const festas = ULTRAS_FESTAS.filter((f) => rankAtLeast(s.rank, f.minRank) || f.minRank === 'bonde')
  return (
    <div className="space-y-2">
      {planned ? (
        <div className="flex items-center justify-between gap-2 rounded-2xl border border-money/40 bg-money/10 p-3 text-sm">
          <div>
            <div className="font-semibold text-money">{planned.name}</div>
            <div className="text-[11px] text-muted">Preparada para este jogo em casa.</div>
          </div>
          <ActionButton accent="crisis" variant="outline" size="sm" onClick={() => runUltras((x) => x.planFesta(null))}>
            Cancelar
          </ActionButton>
        </div>
      ) : (
        festas.map((f) => {
          const block = festaBlock(s, f)
          return (
            <div key={f.id} className="flex items-center justify-between gap-2 rounded-2xl border border-white/5 bg-black/30 p-3">
              <div className="min-w-0 text-sm">
                <div className="font-semibold">{f.name}</div>
                <div className="text-[11px] text-muted">{f.description}</div>
                <div className="mt-1 text-[11px] text-zinc-400">
                  {formatMoney(f.cost)} · +{f.festaGain} festa · +{f.respectGain} respeito · falha {Math.round(f.failChance * 100)}%
                  {f.bigMatchOnly ? ' · brilha em clássico' : ''}
                  {f.needsPermit ? ' · exige autorização' : ''}
                </div>
                {Object.keys(f.materials).length > 0 ? (
                  <div className="text-[11px] text-zinc-500">
                    Material: {Object.entries(f.materials).map(([id, q]) => `${q}x ${getUltrasMaterial(id)?.name ?? id}`).join(', ')}
                  </div>
                ) : null}
              </div>
              <div className="shrink-0 text-right">
                <ActionButton accent="crisis" size="sm" disabled={block !== null} onClick={() => runUltras((x) => x.planFesta(f.id), f.name)}>
                  Planejar
                </ActionButton>
                {block ? <div className="mt-1 text-[10px] text-muted">{block}</div> : null}
              </div>
            </div>
          )
        })
      )}
    </div>
  )
}

function CaravanPlanner({ destinationClubId }: { destinationClubId: string }) {
  const s = useUltrasStore()
  const group = s.group
  const planned = s.plannedCaravan
  const [transportId, setTransportId] = useState<string>('')
  const [travelers, setTravelers] = useState(40)
  const dest = getRealClub(destinationClubId)
  const options = useMemo(() => {
    if (!group) return []
    const probe = planCaravanData({ fromClubId: group.clubId, toClubId: destinationClubId, transportId: 'onibus-fretado', travelers: 1, organization: 0, authorities: 0 })
    const km = probe?.distanceKm ?? 0
    return transportsFor(km, s.rank)
  }, [group, destinationClubId, s.rank])
  if (!group || !dest) return null

  if (planned) {
    return (
      <div className="space-y-2 rounded-2xl border border-money/40 bg-money/10 p-3 text-sm">
        <div className="font-semibold text-money">
          Caravana para {planned.destinationCity}: {getTransport(planned.transportId).name.toLowerCase()}, {planned.travelers} pessoas
        </div>
        <div className="text-[11px] text-muted">
          {planned.distanceKm.toLocaleString('pt-BR')} km · {planned.hours} h de viagem · custo total {formatMoney(planned.cost)} (a organizada banca {formatMoney(Math.round(planned.cost * CARAVAN_SUBSIDY))}, {formatMoney(planned.pricePerTraveler)} por viajante) · risco de imprevisto {Math.round(planned.incidentChance * 100)}%
          {planned.isDerby ? ' · clássico em dobro de respeito' : ''}
        </div>
        <ActionButton accent="crisis" variant="outline" size="sm" onClick={() => runUltras((x) => x.cancelCaravan())}>
          Cancelar caravana
        </ActionButton>
      </div>
    )
  }

  const chosen = options.find((t) => t.id === transportId) ?? options[0]
  const max = Math.max(1, Math.min(s.members, 5000))
  const people = Math.min(travelers, max)
  const preview = chosen
    ? planCaravanData({ fromClubId: group.clubId, toClubId: destinationClubId, transportId: chosen.id, travelers: people, organization: s.status.organizacao, authorities: s.status.relacaoAutoridades })
    : null
  return (
    <div className="space-y-3">
      {options.length === 0 ? (
        <p className="text-sm text-muted">Nenhum transporte serve para essa distância no seu patamar.</p>
      ) : (
        <>
          <label className="block text-sm font-medium">
            Transporte
            <select
              className="mt-1.5 w-full rounded-xl border border-white/10 bg-black/40 px-3 py-2.5 text-sm outline-none focus:border-crisis"
              value={chosen?.id ?? ''}
              onChange={(e) => setTransportId(e.target.value)}
            >
              {options.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name} ({t.seatsPerUnit} lugares)
                </option>
              ))}
            </select>
          </label>
          <label className="block text-sm font-medium">
            Viajantes: {people}
            <input type="range" min={1} max={max} value={people} onChange={(e) => setTravelers(Number(e.target.value))} className="mt-2 w-full accent-red-500" />
          </label>
          {preview ? (
            <div className="rounded-2xl border border-white/5 bg-black/30 p-3 text-[12px] text-zinc-300">
              <div>
                {preview.distanceKm.toLocaleString('pt-BR')} km · {preview.hours} h · {preview.units} veículo(s)
              </div>
              <div>
                Custo total {formatMoney(preview.cost)} · você banca {formatMoney(Math.round(preview.cost * CARAVAN_SUBSIDY))} · {formatMoney(preview.pricePerTraveler)} por pessoa
              </div>
              <div>
                Respeito +{preview.respectGain} · imprevisto {Math.round(preview.incidentChance * 100)}%{preview.isDerby ? ` · ${preview.derbyName ?? 'clássico'}` : ''}
              </div>
            </div>
          ) : null}
          <ActionButton accent="crisis" disabled={!chosen} onClick={() => chosen && runUltras((x) => x.planCaravan(chosen.id, people), 'Caravana')}>
            <Route size={14} aria-hidden="true" /> Fechar caravana
          </ActionButton>
        </>
      )}
    </div>
  )
}

export function WeekTab() {
  const s = useUltrasStore()
  if (!s.group || !s.leader) return null
  const rank = getUltrasRank(s.rank)
  const fixture = nextFixtureOf(s)
  const opp = fixture ? getRealClub(fixture.opponentClubId) : undefined
  const available = actionsAvailable(s.rank, s.wings.map((w) => w.id))
  const done = s.weekDone.filter((w) => w.startsWith('acao:')).length
  const m = s.lastMatch
  const mOpp = m ? getRealClub(m.opponentClubId) : undefined
  const upcoming = s.fixtures.filter((f) => f.season === s.season && f.week >= s.week).slice(0, 6)

  return (
    <div className="space-y-4">
      <Section
        title="Próximo jogo"
        icon={<CalendarDays size={14} aria-hidden="true" />}
        action={fixture ? <Pill accent={fixture.week === s.week ? 'crisis' : undefined}>{fixture.week === s.week ? 'Esta semana' : `Em ${fixture.week - s.week} semana(s)`}</Pill> : undefined}
      >
        {s.retired ? (
          <p className="text-sm text-muted">Você passou a faixa. Veja o resumo no Histórico ou funde uma nova organizada.</p>
        ) : fixture && opp ? (
          <div className="flex flex-wrap items-center gap-3">
            <RealClubBadge clubId={s.group.clubId} size={40} highlight />
            <div className="font-display text-lg font-bold">{fixture.home ? 'x' : '@'}</div>
            <RealClubBadge clubId={opp.id} size={40} />
            <div className="min-w-0 flex-1 text-sm">
              <div className="font-semibold">
                {fixture.home ? 'Em casa' : 'Fora'}: {opp.name}
              </div>
              <div className="text-[11px] text-muted">
                {fixture.competition} · {fixture.home ? 'Estádio da casa' : `${opp.stadium}, ${opp.city}`} · semana {fixture.week}
              </div>
            </div>
            {fixture.isDerby ? <Pill accent="gold">{fixture.derbyName ?? 'Clássico'}</Pill> : null}
          </div>
        ) : (
          <p className="text-sm text-muted">Sem jogo até o fim da temporada: aproveite a pré-temporada para arrumar a sede.</p>
        )}
        {fixture && !s.retired ? (
          <div className="mt-4">
            <div className="mb-2 flex items-center gap-1.5 font-display text-xs font-bold tracking-widest text-zinc-400 uppercase">
              {fixture.home ? <Megaphone size={12} aria-hidden="true" /> : <Route size={12} aria-hidden="true" />}
              {fixture.home ? 'Festa para o jogo em casa' : 'Caravana para o jogo fora'}
            </div>
            {fixture.home ? <FestaPlanner /> : <CaravanPlanner destinationClubId={fixture.opponentClubId} />}
          </div>
        ) : null}
        {!s.retired ? (
          <button
            type="button"
            disabled={s.pendingEvent !== null}
            onClick={() => runUltras((x) => x.playWeek(), 'Semana')}
            className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-crisis py-3 font-semibold text-white transition hover:bg-red-400 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Play size={16} aria-hidden="true" /> Rolar a semana {s.week} de {seasonYear(s.season)}
          </button>
        ) : null}
      </Section>

      {m && mOpp ? (
        <Section title="Último jogo" icon={<Trophy size={14} aria-hidden="true" />}>
          <div className="flex flex-wrap items-center gap-3">
            <RealClubBadge clubId={s.group.clubId} size={34} highlight />
            <div className="font-display text-3xl font-bold tabular-nums">
              {m.goalsFor} <span className="text-muted">x</span> {m.goalsAgainst}
            </div>
            <RealClubBadge clubId={mOpp.id} size={34} />
            <div className="min-w-0 flex-1 text-[12px] text-muted">
              {m.competition} · {m.home ? 'em casa' : 'fora'} · público {m.attendance.toLocaleString('pt-BR')} · sua torcida: {m.ourMembers.toLocaleString('pt-BR')}
            </div>
            {m.festaId ? <Pill accent={m.festaSuccess ? 'money' : 'crisis'}>{m.festaSuccess ? `Festa nota ${m.festaScore.toFixed(1)}` : 'Festa deu errado'}</Pill> : null}
          </div>
          <p className="mt-2 text-sm text-zinc-300">{m.highlight}</p>
        </Section>
      ) : null}

      <Section
        title="Agenda da semana"
        icon={<ClipboardList size={14} aria-hidden="true" />}
        action={<Pill>{done}/{rank.actionsPerWeek} ações</Pill>}
      >
        {s.retired ? (
          <p className="text-sm text-muted">A agenda fica parada depois que a liderança é passada.</p>
        ) : (
          <div className="grid gap-2 sm:grid-cols-2">
            {available.map((a) => {
              const def = getUltrasAction(a.id)
              if (!def) return null
              const until = s.actionCooldowns[a.id]
              const cooling = until !== undefined && s.totalWeeks < until
              const doneThis = s.weekDone.includes(`acao:${a.id}`)
              const full = done >= rank.actionsPerWeek
              const noEnergy = def.energyCost > 0 && s.status.energia < def.energyCost
              const noCash = def.cashCost > 0 && s.cash < def.cashCost
              const reason = doneThis ? 'Feita nesta semana' : cooling ? `Descansa mais ${until - s.totalWeeks} sem.` : full ? 'Agenda cheia' : noEnergy ? 'Sem energia' : noCash ? 'Sem caixa' : null
              const chips = effectChips(def.effects)
              return (
                <div key={a.id} className="flex flex-col justify-between rounded-2xl border border-white/5 bg-black/30 p-3">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <div className="text-sm font-semibold">{def.name}</div>
                      <Pill>{CATEGORY_LABEL[def.category] ?? def.category}</Pill>
                    </div>
                    <div className="mt-0.5 text-[11px] text-muted">{def.description}</div>
                    <div className="mt-1 text-[11px] text-zinc-400">
                      {def.energyCost > 0 ? `−${def.energyCost} energia` : `+${-def.energyCost} energia`}
                      {def.cashCost ? ` · custa ${formatMoney(def.cashCost)}` : ''}
                      {def.cashGain ? ` · rende ${formatMoney(def.cashGain)}` : ''}
                      {chips.length ? ` · ${chips.join(' · ')}` : ''}
                      {def.risk ? ` · risco ${Math.round(def.risk.chance * 100)}%` : ''}
                    </div>
                  </div>
                  <div className="mt-2 flex items-center justify-between gap-2">
                    <span className="text-[10px] text-muted">{reason ?? ''}</span>
                    <ActionButton accent="crisis" size="sm" disabled={reason !== null || s.pendingEvent !== null} onClick={() => runUltras((x) => x.doAction(a.id), def.name)}>
                      <Flag size={12} aria-hidden="true" /> Fazer
                    </ActionButton>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </Section>

      {upcoming.length > 0 ? (
        <Section title="Calendário" icon={<CalendarDays size={14} aria-hidden="true" />}>
          <ul className="space-y-1.5 text-sm">
            {upcoming.map((f) => (
              <li key={f.id} className="flex items-center justify-between gap-2 rounded-xl border border-white/5 bg-black/20 px-3 py-1.5">
                <span className="flex min-w-0 items-center gap-2">
                  <span className="w-14 shrink-0 text-[11px] text-muted">Sem. {f.week}</span>
                  <RealClubTag clubId={f.opponentClubId} size={20} />
                </span>
                <span className="flex shrink-0 items-center gap-1.5">
                  {f.isDerby ? <Pill accent="gold">{f.derbyName ?? 'Clássico'}</Pill> : null}
                  <Pill>{f.home ? 'Casa' : 'Fora'}</Pill>
                </span>
              </li>
            ))}
          </ul>
        </Section>
      ) : null}
    </div>
  )
}
