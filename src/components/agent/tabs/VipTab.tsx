import { Check, Gem, Lock, UserPlus } from 'lucide-react'
import { ITEM_CATEGORY_LABELS, ITEMS } from '../../../data/agent/items'
import { AGENT_ATTRIBUTE_LABELS, AGENT_RANKS, getAgentRank } from '../../../data/agent/ranks'
import { STAFF } from '../../../data/agent/staff'
import { formatCompactMoney, formatMoney } from '../../../lib/format'
import { useAgentStore } from '../../../stores/agentStore'
import { notify } from '../../../stores/toastStore'
import type { AgentAttributes, ItemCategory } from '../../../types/agent'
import { ActionButton, Pill, Section } from '../../shared/ui'
import { at } from '../../../lib/safe'

const bonusPills = (bonuses: Partial<AgentAttributes>) =>
  (Object.keys(bonuses) as (keyof AgentAttributes)[]).map((k) => (
    <Pill key={k} accent="money">
      +{bonuses[k]} {AGENT_ATTRIBUTE_LABELS[k].name}
    </Pill>
  ))

export function VipTab() {
  const res = useAgentStore((s) => s.resources)
  const owned = useAgentStore((s) => s.items)
  const staff = useAgentStore((s) => s.staff)
  const buyItem = useAgentStore((s) => s.buyItem)
  const hireStaff = useAgentStore((s) => s.hireStaff)
  const fireStaff = useAgentStore((s) => s.fireStaff)
  const rank = getAgentRank(res.prestige)

  const categories: ItemCategory[] = ['relogio', 'carro', 'imovel', 'aviao']

  return (
    <div className="space-y-4">
      <Section title="Equipe da agência" icon={<UserPlus size={14} className="text-vip" aria-hidden="true" />}>
        <ul className="grid gap-3 md:grid-cols-2">
          {STAFF.map((def) => {
            const hired = staff.includes(def.id)
            const locked = rank.index < def.minRank
            const perks: string[] = []
            if (def.successBonus) perks.push(`+${Math.round(def.successBonus * 100)}% chance nas jogadas`)
            if (def.riskDecayPerMin) perks.push(`−${def.riskDecayPerMin}% risco/min`)
            if (def.scoutBonus) perks.push(`+${def.scoutBonus} potencial nos achados`)
            if (def.launderBonus) perks.push(`−${Math.round(def.launderBonus * 100)}% taxa de lavagem`)
            return (
              <li
                key={def.id}
                className={`flex flex-col rounded-2xl border p-4 ${hired ? 'border-vip/40 bg-vip/5' : 'border-line bg-bg/50'} ${locked ? 'opacity-55' : ''}`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="font-semibold">{def.name}</div>
                    <div className="text-xs text-muted">{def.description}</div>
                  </div>
                  {hired ? <Pill accent="vip">Contratado</Pill> : null}
                </div>
                <div className="mt-2 flex flex-wrap gap-1">
                  {perks.map((p) => (
                    <Pill key={p}>{p}</Pill>
                  ))}
                  {bonusPills(def.bonuses)}
                </div>
                <div className="mt-2 text-[11px] text-muted">Salário {formatMoney(def.salaryPerMin)}/min</div>
                {hired ? (
                  <ActionButton className="mt-3" variant="ghost" size="sm" onClick={() => notify(fireStaff(def.id))}>
                    Demitir
                  </ActionButton>
                ) : (
                  <ActionButton
                    className="mt-3"
                    accent="vip"
                    disabled={locked || res.cleanCash < def.hireCost}
                    onClick={() => notify(hireStaff(def.id))}
                  >
                    {locked ? (
                      <>
                        <Lock size={12} aria-hidden="true" /> {at(AGENT_RANKS, def.minRank).name}
                      </>
                    ) : (
                      `Contratar · ${formatCompactMoney(def.hireCost)}`
                    )}
                  </ActionButton>
                )}
              </li>
            )
          })}
        </ul>
      </Section>

      {categories.map((cat) => (
        <Section key={cat} title={ITEM_CATEGORY_LABELS[cat]} icon={<Gem size={14} className="text-gold" aria-hidden="true" />}>
          <ul className="grid gap-3 md:grid-cols-2">
            {ITEMS.filter((i) => i.category === cat).map((item) => {
              const has = owned.includes(item.id)
              const locked = rank.index < item.minRank
              return (
                <li
                  key={item.id}
                  className={`flex flex-col rounded-2xl border p-4 ${has ? 'border-gold/40 bg-gold/5' : 'border-line bg-bg/50'} ${locked ? 'opacity-55' : ''}`}
                >
                  <div className="font-semibold">{item.name}</div>
                  <div className="text-xs text-muted">{item.description}</div>
                  <div className="mt-2 flex flex-wrap gap-1">
                    {bonusPills(item.bonuses)}
                    {item.maxEnergyBonus ? <Pill accent="vip">+{item.maxEnergyBonus} energia máx.</Pill> : null}
                  </div>
                  <ActionButton
                    className="mt-3"
                    accent="gold"
                    variant={has ? 'ghost' : 'solid'}
                    disabled={has || locked || res.cleanCash < item.price}
                    onClick={() => notify(buyItem(item.id))}
                  >
                    {has ? (
                      <>
                        <Check size={12} aria-hidden="true" /> Na garagem
                      </>
                    ) : locked ? (
                      <>
                        <Lock size={12} aria-hidden="true" /> {at(AGENT_RANKS, item.minRank).name}
                      </>
                    ) : (
                      `Comprar · ${formatCompactMoney(item.price)}`
                    )}
                  </ActionButton>
                </li>
              )
            })}
          </ul>
        </Section>
      ))}
    </div>
  )
}
