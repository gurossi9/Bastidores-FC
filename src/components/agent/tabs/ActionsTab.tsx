import { Banknote, Clock, Lock, ShieldAlert, Star, Wallet, Zap } from 'lucide-react'
import { useMemo, useState } from 'react'
import { ACTION_CATEGORY_LABELS, AGENT_ACTIONS } from '../../../data/agent/actions'
import { AGENT_RANKS, getAgentRank } from '../../../data/agent/ranks'
import { REGIONS } from '../../../data/agent/regions'
import { useNow } from '../../../hooks/useGameClock'
import { actionSuccessChance, effectiveAttributes, riskReduction } from '../../../lib/agentEngine'
import { formatCompactMoney, formatDuration } from '../../../lib/format'
import { useAgentStore } from '../../../stores/agentStore'
import type { ActionCategory, AgentAction, RegionId } from '../../../types/agent'
import { Modal } from '../../shared/Modal'
import { ActionButton, Pill } from '../../shared/ui'
import { at } from '../../../lib/safe'

const CATEGORY_ACCENT: Record<ActionCategory, 'money' | 'gold' | 'vip' | 'crisis'> = {
  scouting: 'vip',
  imprensa: 'gold',
  politica: 'vip',
  transferencia: 'money',
  esquema: 'crisis',
}

const rewardLabel = (range: [number, number]): string =>
  range[1] > 0 ? `${formatCompactMoney(range[0])}–${formatCompactMoney(range[1])}` : ''

export function ActionsTab() {
  const now = useNow()
  const res = useAgentStore((s) => s.resources)
  const base = useAgentStore((s) => s.attributes)
  const items = useAgentStore((s) => s.items)
  const staff = useAgentStore((s) => s.staff)
  const cooldowns = useAgentStore((s) => s.cooldowns)
  const suspendedUntil = useAgentStore((s) => s.suspendedUntil)
  const rosterSize = useAgentStore((s) => s.roster.length)
  const lastResult = useAgentStore((s) => s.lastResult)
  const performAction = useAgentStore((s) => s.performAction)
  const clearResult = useAgentStore((s) => s.clearResult)

  const rank = getAgentRank(res.prestige)
  const attrs = effectiveAttributes(base, items, staff)
  const unlockedRegions = REGIONS.filter((r) => r.minRank <= rank.index)
  const [region, setRegion] = useState<RegionId | 'all'>('all')
  const [category, setCategory] = useState<ActionCategory | 'all'>('all')

  const actions = useMemo(
    () =>
      AGENT_ACTIONS.filter(
        (a) => (region === 'all' || a.region === region) && (category === 'all' || a.category === category),
      ).sort((a, b) => a.minRank - b.minRank),
    [region, category],
  )

  const blockReason = (a: AgentAction): string | null => {
    if (suspendedUntil) return 'Suspenso'
    if (a.minRank > rank.index) return `Requer ${at(AGENT_RANKS, a.minRank).name}`
    const cd = (cooldowns[a.id] ?? 0) - now
    if (cd > 0) return `Esfriando ${formatDuration(cd / 1000)}`
    if (res.energy < a.energyCost) return 'Sem energia'
    if (res.cleanCash < a.cashCost) return 'Sem caixa'
    if ((a.effect === 'hype-player' || a.effect === 'morale-player') && rosterSize === 0) return 'Precisa de atleta'
    return null
  }

  const chip = (active: boolean) =>
    `shrink-0 rounded-full border px-3 py-1.5 text-xs font-medium transition ${
      active ? 'border-money bg-money/15 text-money' : 'border-line text-muted hover:text-white'
    }`

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <div className="-mx-3 flex gap-1.5 overflow-x-auto px-3 pb-1 sm:mx-0 sm:flex-wrap sm:px-0">
          <button type="button" className={chip(region === 'all')} onClick={() => setRegion('all')}>
            Todas as regiões
          </button>
          {REGIONS.map((r) => {
            const locked = r.minRank > rank.index
            return (
              <button key={r.id} type="button" className={chip(region === r.id)} onClick={() => setRegion(r.id)}>
                {locked ? <Lock size={10} className="mr-1 inline" aria-hidden="true" /> : null}
                {r.short}
              </button>
            )
          })}
        </div>
        <div className="-mx-3 flex gap-1.5 overflow-x-auto px-3 pb-1 sm:mx-0 sm:flex-wrap sm:px-0">
          <button type="button" className={chip(category === 'all')} onClick={() => setCategory('all')}>
            Tudo
          </button>
          {(Object.keys(ACTION_CATEGORY_LABELS) as ActionCategory[]).map((c) => (
            <button key={c} type="button" className={chip(category === c)} onClick={() => setCategory(c)}>
              {ACTION_CATEGORY_LABELS[c]}
            </button>
          ))}
        </div>
        <p className="text-[11px] text-muted">
          Regiões liberadas: {unlockedRegions.map((r) => r.short).join(', ')}. A chance considera atributos, patente,
          equipe e o risco atual.
        </p>
      </div>

      <ul className="grid gap-3 md:grid-cols-2">
        {actions.map((a) => {
          const reason = blockReason(a)
          const locked = a.minRank > rank.index
          const pct = Math.round(actionSuccessChance(a, attrs, staff, res.prestige, res.risk) * 100)
          const riskMult = riskReduction(attrs.frieza)
          const regionName = REGIONS.find((r) => r.id === a.region)?.short ?? ''
          return (
            <li
              key={a.id}
              className={`flex flex-col rounded-3xl border bg-card p-4 ${locked ? 'border-line opacity-55' : 'border-line hover:border-zinc-600'}`}
            >
              <div className="flex flex-wrap items-center gap-1.5">
                <Pill accent={CATEGORY_ACCENT[a.category]}>{ACTION_CATEGORY_LABELS[a.category]}</Pill>
                <Pill>{regionName}</Pill>
                {!locked ? (
                  <span
                    className={`ml-auto text-sm font-bold tabular-nums ${pct >= 70 ? 'text-money' : pct >= 45 ? 'text-gold' : 'text-crisis'}`}
                  >
                    {pct}%
                  </span>
                ) : null}
              </div>
              <h3 className="mt-2 text-base leading-tight font-semibold">{a.name}</h3>
              <p className="mt-1 text-xs text-muted">{a.description}</p>
              <div className="mt-3 flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-zinc-300">
                <span className="flex items-center gap-1">
                  <Zap size={11} className="text-vip" aria-hidden="true" />
                  {a.energyCost}
                </span>
                {a.cashCost > 0 ? (
                  <span className="flex items-center gap-1 text-crisis">
                    <Wallet size={11} aria-hidden="true" />−{formatCompactMoney(a.cashCost)}
                  </span>
                ) : null}
                {a.cleanReward[1] > 0 ? (
                  <span className="flex items-center gap-1 text-money">
                    <Wallet size={11} aria-hidden="true" />
                    {rewardLabel(a.cleanReward)}
                  </span>
                ) : null}
                {a.dirtyReward[1] > 0 ? (
                  <span className="flex items-center gap-1 text-gold">
                    <Banknote size={11} aria-hidden="true" />
                    {rewardLabel(a.dirtyReward)}
                  </span>
                ) : null}
                <span className="flex items-center gap-1 text-gold">
                  <Star size={11} aria-hidden="true" />+{a.prestige}
                </span>
                {a.riskOnSuccess > 0 || a.riskOnFail > 0 ? (
                  <span className="flex items-center gap-1 text-crisis">
                    <ShieldAlert size={11} aria-hidden="true" />+{Math.round(a.riskOnSuccess * riskMult)}/
                    {Math.round(a.riskOnFail * riskMult)}%
                  </span>
                ) : null}
                <span className="flex items-center gap-1 text-muted">
                  <Clock size={11} aria-hidden="true" />
                  {formatDuration(a.cooldown)}
                </span>
              </div>
              <ActionButton
                accent={a.category === 'esquema' ? 'crisis' : 'money'}
                className="mt-3 w-full"
                disabled={reason !== null}
                onClick={() => performAction(a.id)}
              >
                {reason ?? 'Fazer a jogada'}
              </ActionButton>
            </li>
          )
        })}
      </ul>

      <Modal open={lastResult !== null} title="Resultado da jogada" onClose={clearResult}>
        {lastResult ? (
          <div className="p-6">
            <div
              className={`font-display text-4xl tracking-wide ${lastResult.success ? 'text-money' : 'text-crisis'}`}
            >
              {lastResult.success ? 'Deu bom!' : 'Deu ruim.'}
            </div>
            <p className="mt-2 text-sm text-zinc-300">{lastResult.text}</p>
            <div className="mt-4 flex flex-wrap gap-2">
              {lastResult.clean !== 0 ? (
                <Pill accent={lastResult.clean > 0 ? 'money' : 'crisis'}>
                  Limpo {lastResult.clean > 0 ? '+' : '−'}
                  {formatCompactMoney(Math.abs(lastResult.clean))}
                </Pill>
              ) : null}
              {lastResult.dirty !== 0 ? <Pill accent="gold">Caixa 2 +{formatCompactMoney(lastResult.dirty)}</Pill> : null}
              {lastResult.prestige !== 0 ? (
                <Pill accent={lastResult.prestige > 0 ? 'gold' : 'crisis'}>
                  Prestígio {lastResult.prestige > 0 ? '+' : ''}
                  {lastResult.prestige}
                </Pill>
              ) : null}
              {Math.round(lastResult.risk) !== 0 ? (
                <Pill accent={lastResult.risk > 0 ? 'crisis' : 'money'}>
                  Risco {lastResult.risk > 0 ? '+' : ''}
                  {Math.round(lastResult.risk)}%
                </Pill>
              ) : null}
            </div>
            <ActionButton className="mt-6 w-full" accent={lastResult.success ? 'money' : 'crisis'} onClick={clearResult}>
              Continuar
            </ActionButton>
          </div>
        ) : null}
      </Modal>
    </div>
  )
}
