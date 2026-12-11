import { Clock, Lock, Megaphone, Users, Whistle, Zap } from 'lucide-react'
import { useState } from 'react'
import { DIVISION_SCALE, DIVISIONS, getDivision } from '../../../data/president/divisions'
import { POLITICAL_ACTIONS, POLITICS_CATEGORY_LABELS } from '../../../data/president/politics'
import { formatCompactMoney } from '../../../lib/format'
import { usePresidentStore } from '../../../stores/presidentStore'
import { notify } from '../../../stores/toastStore'
import type { PoliticsCategory } from '../../../types/president'
import { ActionButton, Pill } from '../../shared/ui'
import { CouncilSession } from '../CouncilSession'

const signed = (v: number) => `${v > 0 ? '+' : ''}${v}`

export function PoliticsTab() {
  const division = usePresidentStore((s) => s.division)
  const res = usePresidentStore((s) => s.resources)
  const cooldowns = usePresidentStore((s) => s.politicsCooldowns)
  const totalRounds = usePresidentStore((s) => s.totalRounds)
  const refereeRounds = usePresidentStore((s) => s.refereeRounds)
  const doPolitics = usePresidentStore((s) => s.doPolitics)
  const [category, setCategory] = useState<PoliticsCategory | 'all'>('all')
  const tier = getDivision(division).tier
  const scale = DIVISION_SCALE[division]
  const actions = POLITICAL_ACTIONS.filter((a) => category === 'all' || a.category === category)

  const chip = (active: boolean) =>
    `shrink-0 rounded-full border px-3 py-1.5 text-xs font-medium transition ${
      active ? 'border-gold bg-gold/15 text-gold' : 'border-line text-muted hover:text-white'
    }`

  return (
    <div className="space-y-4">
      <section className="grid grid-cols-3 gap-2 text-center text-xs">
        <div className="rounded-2xl border border-line bg-card p-3">
          <Zap size={16} className="mx-auto text-vip" aria-hidden="true" />
          <div className="mt-1 font-display text-3xl leading-none">{Math.round(res.politicalEnergy)}</div>
          <div className="text-muted">energia política (+30/rodada)</div>
        </div>
        <div className="rounded-2xl border border-line bg-card p-3">
          <Users size={16} className="mx-auto text-money" aria-hidden="true" />
          <div className="mt-1 font-display text-3xl leading-none">{Math.round(res.approval)}%</div>
          <div className="text-muted">aprovação</div>
        </div>
        <div className="rounded-2xl border border-line bg-card p-3">
          <Whistle size={16} className="mx-auto text-gold" aria-hidden="true" />
          <div className="mt-1 font-display text-3xl leading-none">{refereeRounds}</div>
          <div className="text-muted">rodadas de apito amigo</div>
        </div>
      </section>

      <CouncilSession />

      <div className="-mx-3 flex gap-1.5 overflow-x-auto px-3 pb-1 sm:mx-0 sm:flex-wrap sm:px-0">
        <button type="button" className={chip(category === 'all')} onClick={() => setCategory('all')}>
          Todas as frentes
        </button>
        {(Object.keys(POLITICS_CATEGORY_LABELS) as PoliticsCategory[]).map((c) => (
          <button key={c} type="button" className={chip(category === c)} onClick={() => setCategory(c)}>
            {POLITICS_CATEGORY_LABELS[c]}
          </button>
        ))}
      </div>

      <ul className="grid gap-3 md:grid-cols-2">
        {actions.map((a) => {
          const locked = tier > a.minTier
          const wait = (cooldowns[a.id] ?? 0) - totalRounds
          const vaultCost = a.vaultCost * scale
          const personalCost = a.personalCost * scale
          const scandalPct = Math.round(Math.min(1, a.scandalChance + res.mediaPressure / 500) * 100)
          const reason = locked
            ? `Libera na ${DIVISIONS.find((d) => d.tier === a.minTier)?.short ?? 'divisão superior'}`
            : wait > 0
              ? `Disponível em ${wait} rodada(s)`
              : res.politicalEnergy < a.energyCost
                ? 'Sem energia política'
                : vaultCost > res.clubVault
                  ? 'Cofre insuficiente'
                  : personalCost > res.personalWealth
                    ? 'Patrimônio insuficiente'
                    : null
          return (
            <li key={a.id} className={`flex flex-col rounded-3xl border border-line bg-card p-4 ${locked ? 'opacity-55' : ''}`}>
              <div className="flex flex-wrap items-center gap-1.5">
                <Pill accent="gold">{POLITICS_CATEGORY_LABELS[a.category]}</Pill>
                {a.scandalChance > 0 ? (
                  <Pill accent="crisis">Escândalo {scandalPct}%</Pill>
                ) : (
                  <Pill accent="money">Sem risco</Pill>
                )}
              </div>
              <h3 className="mt-2 font-semibold">{a.name}</h3>
              <p className="mt-1 text-xs text-muted">{a.description}</p>
              <div className="mt-3 flex flex-wrap gap-x-3 gap-y-1 text-[11px]">
                <span className="flex items-center gap-1 text-vip">
                  <Zap size={11} aria-hidden="true" />
                  {a.energyCost}
                </span>
                {vaultCost > 0 ? <span className="text-crisis">Cofre −{formatCompactMoney(vaultCost)}</span> : null}
                {personalCost > 0 ? <span className="text-crisis">Bolso −{formatCompactMoney(personalCost)}</span> : null}
                {a.approval ? <span className="text-money">Aprovação {signed(a.approval)}</span> : null}
                {a.pressure ? (
                  <span className={a.pressure > 0 ? 'text-crisis' : 'text-money'}>
                    <Megaphone size={11} className="mr-0.5 inline" aria-hidden="true" />
                    Pressão {signed(a.pressure)}
                  </span>
                ) : null}
                {a.refereeRounds ? <span className="text-gold">Apito amigo {a.refereeRounds}r</span> : null}
                {a.morale ? <span className={a.morale > 0 ? 'text-money' : 'text-crisis'}>Moral {signed(a.morale)}</span> : null}
                <span className="flex items-center gap-1 text-muted">
                  <Clock size={11} aria-hidden="true" />
                  {a.cooldownRounds}r
                </span>
              </div>
              <ActionButton
                accent="gold"
                className="mt-3 w-full"
                disabled={reason !== null}
                onClick={() => notify(doPolitics(a.id), a.name)}
              >
                {locked ? <Lock size={12} aria-hidden="true" /> : null}
                {reason ?? 'Articular'}
              </ActionButton>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
