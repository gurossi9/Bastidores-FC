import { Activity, Brain, Coffee, Eye, MessageCircle, Newspaper, Phone, Snowflake, Star, TrendingUp, Users } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { getItem } from '../../../data/agent/items'
import {
  AGENT_ATTRIBUTE_LABELS,
  ATTRIBUTE_TRAINING_ENERGY,
  attributeTrainingCost,
  getAgentRank,
  getNextAgentRank,
} from '../../../data/agent/ranks'
import { getStaff } from '../../../data/agent/staff'
import { useNow } from '../../../hooks/useGameClock'
import { businessPerMinute, effectiveAttributes, rosterIncomePerMin, staffTotals } from '../../../lib/agentEngine'
import { formatCompactMoney, formatMoney, timeAgo } from '../../../lib/format'
import { useAgentStore } from '../../../stores/agentStore'
import { notify } from '../../../stores/toastStore'
import type { AgentAttributeKey, NewsTone } from '../../../types/agent'
import { ActionButton, MiniBar, Section } from '../../shared/ui'

const ATTR_ICONS: Record<AgentAttributeKey, LucideIcon> = {
  labia: MessageCircle,
  contatos: Phone,
  olhoClinico: Eye,
  frieza: Snowflake,
}

const TONE_CLASS: Record<NewsTone, string> = {
  good: 'border-l-money',
  bad: 'border-l-gold',
  neutral: 'border-l-zinc-600',
  scandal: 'border-l-crisis',
}

export function QGTab() {
  const now = useNow(5000)
  const res = useAgentStore((s) => s.resources)
  const base = useAgentStore((s) => s.attributes)
  const items = useAgentStore((s) => s.items)
  const staff = useAgentStore((s) => s.staff)
  const roster = useAgentStore((s) => s.roster)
  const businesses = useAgentStore((s) => s.businesses)
  const news = useAgentStore((s) => s.news)
  const stats = useAgentStore((s) => s.stats)
  const trainAttribute = useAgentStore((s) => s.trainAttribute)
  const buyItem = useAgentStore((s) => s.buyItem)

  const rank = getAgentRank(res.prestige)
  const next = getNextAgentRank(res.prestige)
  const attrs = effectiveAttributes(base, items, staff)
  const totals = staffTotals(staff)
  const biz = businessPerMinute(businesses, totals.launderBonus)
  const passive = biz.income + rosterIncomePerMin(roster)
  const successRate = stats.actionsDone > 0 ? Math.round(((stats.actionsDone - stats.actionsFailed) / stats.actionsDone) * 100) : 0

  return (
    <div className="grid gap-4 lg:grid-cols-[1fr_380px]">
      <div className="space-y-4">
        <section className="rounded-3xl border border-money/30 bg-card p-5">
          <div className="flex items-center gap-2 text-xs font-semibold tracking-widest text-money uppercase">
            <Star size={13} aria-hidden="true" /> Patente {rank.index + 1}/5
          </div>
          <div className="mt-1 font-display text-4xl leading-none tracking-wide">{rank.name}</div>
          <div className="mt-3 flex justify-between text-xs text-muted">
            <span>{Math.round(res.prestige)} XP de prestígio</span>
            <span>{next ? `${next.name} em ${next.minPrestige}` : 'Topo do mundo'}</span>
          </div>
          <div className="mt-1.5">
            <MiniBar value={next ? res.prestige - rank.minPrestige : 1} max={next ? next.minPrestige - rank.minPrestige : 1} accent="gold" />
          </div>
          <dl className="mt-4 grid grid-cols-3 gap-2 text-center">
            <div className="rounded-2xl border border-line bg-bg/50 p-2">
              <dt className="text-[10px] text-muted uppercase">Jogadas</dt>
              <dd className="font-bold tabular-nums">{stats.actionsDone}</dd>
            </div>
            <div className="rounded-2xl border border-line bg-bg/50 p-2">
              <dt className="text-[10px] text-muted uppercase">Sucesso</dt>
              <dd className="font-bold tabular-nums">{successRate}%</dd>
            </div>
            <div className="rounded-2xl border border-line bg-bg/50 p-2">
              <dt className="text-[10px] text-muted uppercase">Maior venda</dt>
              <dd className="truncate font-bold text-money tabular-nums">{formatCompactMoney(stats.biggestSale)}</dd>
            </div>
          </dl>
        </section>

        <Section tutorial="agent-training" title="Treinar atributos" icon={<Brain size={14} className="text-vip" aria-hidden="true" />}>
          <ul className="grid gap-2 sm:grid-cols-2">
            {(Object.keys(base) as AgentAttributeKey[]).map((key) => {
              const Icon = ATTR_ICONS[key]
              const cost = attributeTrainingCost(base[key])
              const bonus = attrs[key] - base[key]
              const blocked = res.cleanCash < cost || res.energy < ATTRIBUTE_TRAINING_ENERGY
              return (
                <li key={key} className="rounded-2xl border border-line bg-bg/50 p-3">
                  <div className="flex items-center gap-3">
                    <Icon size={20} className="shrink-0 text-vip" aria-hidden="true" />
                    <div className="min-w-0 flex-1">
                      <div className="text-sm font-semibold">{AGENT_ATTRIBUTE_LABELS[key].name}</div>
                      <div className="truncate text-[11px] text-muted">{AGENT_ATTRIBUTE_LABELS[key].hint}</div>
                    </div>
                    <div className="text-right">
                      <div className="font-display text-3xl leading-none text-white tabular-nums">{attrs[key]}</div>
                      {bonus > 0 ? <div className="text-[10px] text-money">+{bonus} bônus</div> : null}
                    </div>
                  </div>
                  <ActionButton
                    accent="vip"
                    variant="outline"
                    size="sm"
                    className="mt-2 w-full"
                    disabled={blocked}
                    onClick={() => notify(trainAttribute(key))}
                  >
                    Treinar · {formatMoney(cost)} · {ATTRIBUTE_TRAINING_ENERGY}⚡
                  </ActionButton>
                </li>
              )
            })}
          </ul>
        </Section>

        <Section title="Fluxo por minuto" icon={<TrendingUp size={14} className="text-money" aria-hidden="true" />}>
          <dl className="grid grid-cols-2 gap-2 text-sm sm:grid-cols-4">
            <div className="rounded-2xl border border-line bg-bg/50 p-3">
              <dt className="text-[11px] text-muted">Renda passiva</dt>
              <dd className="font-bold text-money tabular-nums">+{formatCompactMoney(passive)}</dd>
            </div>
            <div className="rounded-2xl border border-line bg-bg/50 p-3">
              <dt className="text-[11px] text-muted">Lavagem</dt>
              <dd className="font-bold text-gold tabular-nums">{formatCompactMoney(biz.launder)}</dd>
            </div>
            <div className="rounded-2xl border border-line bg-bg/50 p-3">
              <dt className="text-[11px] text-muted">Salários</dt>
              <dd className="font-bold text-crisis tabular-nums">−{formatCompactMoney(totals.salaryPerMin)}</dd>
            </div>
            <div className="rounded-2xl border border-line bg-bg/50 p-3">
              <dt className="text-[11px] text-muted">Total lavado</dt>
              <dd className="font-bold tabular-nums">{formatCompactMoney(stats.totalLaundered)}</dd>
            </div>
          </dl>
        </Section>
      </div>

      <div className="space-y-4">
        <Section title="Combustível" icon={<Coffee size={14} className="text-gold" aria-hidden="true" />}>
          <div className="grid grid-cols-2 gap-2">
            {['cafe', 'energetico'].map((id) => {
              const item = getItem(id)
              if (!item) return null
              return (
                <ActionButton
                  key={id}
                  accent="vip"
                  variant="ghost"
                  size="sm"
                  disabled={res.cleanCash < item.price}
                  onClick={() => notify(buyItem(id))}
                  className="flex-col !gap-0 py-2"
                >
                  <span>{item.name.split(' ')[0]} +{item.energy}⚡</span>
                  <span className="text-[10px] text-muted">{formatMoney(item.price)}</span>
                </ActionButton>
              )
            })}
          </div>
        </Section>

        <Section title="Equipe" icon={<Users size={14} className="text-vip" aria-hidden="true" />}>
          {staff.length === 0 ? (
            <p className="text-xs text-muted">Ninguém contratado ainda. Monte a equipe no Mercado VIP.</p>
          ) : (
            <ul className="space-y-1.5">
              {staff.map((id) => {
                const def = getStaff(id)
                if (!def) return null
                return (
                  <li key={id} className="flex items-center justify-between rounded-xl border border-line bg-bg/50 px-3 py-2 text-xs">
                    <span className="flex items-center gap-2">
                      <Activity size={12} className="text-money" aria-hidden="true" />
                      {def.name}
                    </span>
                    <span className="text-muted tabular-nums">{formatMoney(def.salaryPerMin)}/min</span>
                  </li>
                )
              })}
            </ul>
          )}
        </Section>

        <Section title="Plantão da imprensa" icon={<Newspaper size={14} className="text-gold" aria-hidden="true" />}>
          <ul className="max-h-[420px] space-y-2 overflow-y-auto pr-1">
            {news.length === 0 ? <li className="text-xs text-muted">Sem notícias por enquanto.</li> : null}
            {news.map((n) => (
              <li key={n.id} className={`rounded-xl border border-l-4 border-line bg-bg/50 px-3 py-2 ${TONE_CLASS[n.tone]}`}>
                <div className="text-xs leading-snug">{n.headline}</div>
                <div className="mt-0.5 text-[10px] text-muted">{timeAgo(n.at, now)}</div>
              </li>
            ))}
          </ul>
        </Section>
      </div>
    </div>
  )
}
