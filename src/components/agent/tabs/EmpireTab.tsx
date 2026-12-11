import { Banknote, Building2, Lock, Megaphone, Newspaper, School, Shield, Stethoscope, type LucideIcon } from 'lucide-react'
import { BUSINESSES, businessUpgradeCost } from '../../../data/agent/businesses'
import { AGENT_RANKS, getAgentRank } from '../../../data/agent/ranks'
import { businessPerMinute, effectiveAttributes, MANUAL_LAUNDER_FEE, MANUAL_LAUNDER_RISK, riskReduction, staffTotals } from '../../../lib/agentEngine'
import { formatCompactMoney, formatMoney } from '../../../lib/format'
import { useAgentStore } from '../../../stores/agentStore'
import { notify } from '../../../stores/toastStore'
import type { BusinessIcon } from '../../../types/agent'
import { ActionButton, Pill, Section } from '../../shared/ui'
import { at } from '../../../lib/safe'
import { LaunderBoard } from '../LaunderBoard'

const ICONS: Record<BusinessIcon, LucideIcon> = {
  school: School,
  newspaper: Newspaper,
  stethoscope: Stethoscope,
  megaphone: Megaphone,
  shield: Shield,
}

export function EmpireTab() {
  const res = useAgentStore((s) => s.resources)
  const businesses = useAgentStore((s) => s.businesses)
  const staff = useAgentStore((s) => s.staff)
  const base = useAgentStore((s) => s.attributes)
  const items = useAgentStore((s) => s.items)
  const suspended = useAgentStore((s) => s.suspendedUntil !== null)
  const upgradeBusiness = useAgentStore((s) => s.upgradeBusiness)
  const launderManually = useAgentStore((s) => s.launderManually)

  const rank = getAgentRank(res.prestige)
  const totals = staffTotals(staff)
  const biz = businessPerMinute(businesses, totals.launderBonus)
  const attrs = effectiveAttributes(base, items, staff)
  const minutesToClean = biz.launder > 0 ? res.dirtyCash / biz.launder : Infinity

  return (
    <div className="space-y-4">
      <section className="rounded-3xl border border-gold/30 bg-card p-5">
        <div className="flex items-center gap-2 text-xs font-semibold tracking-widest text-gold uppercase">
          <Banknote size={14} aria-hidden="true" /> Caixa 2 a esquentar
        </div>
        <div className="mt-1 font-display text-4xl leading-none tracking-wide text-gold tabular-nums">
          {formatMoney(res.dirtyCash)}
        </div>
        <p className="mt-2 text-xs text-muted">
          Suas empresas processam {formatCompactMoney(biz.launder)}/min com perda média de {Math.round(biz.fee * 100)}%.
          {biz.launder > 0 && res.dirtyCash > 0
            ? ` Tudo limpo em cerca de ${Math.ceil(minutesToClean)} min.`
            : biz.launder === 0
              ? ' Sem empresas, o Caixa 2 fica parado e exposto.'
              : ''}
        </p>
        <ActionButton
          accent="crisis"
          variant="outline"
          className="mt-3 w-full sm:w-auto"
          disabled={res.dirtyCash < 100 || suspended}
          onClick={() => notify(launderManually())}
        >
          Esquentar tudo com o doleiro (−{Math.round(MANUAL_LAUNDER_FEE * 100)}%, +
          {Math.round(MANUAL_LAUNDER_RISK * riskReduction(attrs.frieza))}% risco)
        </ActionButton>
        <LaunderBoard />
      </section>

      <Section title="Império de fachada" icon={<Building2 size={14} className="text-money" aria-hidden="true" />}>
        <ul className="grid gap-3 md:grid-cols-2">
          {BUSINESSES.map((def) => {
            const level = businesses[def.id] ?? 0
            const Icon = ICONS[def.icon]
            const locked = rank.index < def.minRank
            const maxed = level >= def.maxLevel
            const cost = businessUpgradeCost(def, level)
            const shownLevel = Math.max(1, level)
            return (
              <li
                key={def.id}
                className={`flex flex-col rounded-2xl border p-4 ${level > 0 ? 'border-money/40 bg-money/5' : 'border-line bg-bg/50'} ${locked ? 'opacity-55' : ''}`}
              >
                <div className="flex items-start gap-3">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-line bg-card">
                    <Icon size={20} className={level > 0 ? 'text-money' : 'text-muted'} aria-hidden="true" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="font-semibold">{def.name}</div>
                    <div className="text-xs text-muted">{def.description}</div>
                  </div>
                  {level > 0 ? <Pill accent="money">Nv {level}/{def.maxLevel}</Pill> : null}
                </div>
                <dl className="mt-3 grid grid-cols-3 gap-1.5 text-center text-[11px]">
                  <div className="rounded-xl border border-line bg-card p-1.5">
                    <dt className="text-muted">Lava/min</dt>
                    <dd className="font-semibold text-gold">{formatCompactMoney(def.launderPerMin * shownLevel)}</dd>
                  </div>
                  <div className="rounded-xl border border-line bg-card p-1.5">
                    <dt className="text-muted">Renda/min</dt>
                    <dd className="font-semibold text-money">{formatCompactMoney(def.incomePerMin * shownLevel)}</dd>
                  </div>
                  <div className="rounded-xl border border-line bg-card p-1.5">
                    <dt className="text-muted">Taxa</dt>
                    <dd className="font-semibold">{Math.round(def.launderFee * 100)}%</dd>
                  </div>
                </dl>
                <ActionButton
                  className="mt-3 w-full"
                  variant={level > 0 ? 'outline' : 'solid'}
                  disabled={locked || maxed || res.cleanCash < cost}
                  onClick={() => notify(upgradeBusiness(def.id))}
                >
                  {locked ? (
                    <>
                      <Lock size={12} aria-hidden="true" /> Requer {at(AGENT_RANKS, def.minRank).name}
                    </>
                  ) : maxed ? (
                    'Nível máximo'
                  ) : level === 0 ? (
                    `Abrir por ${formatCompactMoney(cost)}`
                  ) : (
                    `Expandir para Nv ${level + 1} · ${formatCompactMoney(cost)}`
                  )}
                </ActionButton>
              </li>
            )
          })}
        </ul>
      </Section>
    </div>
  )
}
