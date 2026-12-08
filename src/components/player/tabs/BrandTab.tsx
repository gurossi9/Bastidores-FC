import { Megaphone, PartyPopper, ShoppingBag, Smartphone } from 'lucide-react'
import {
  CAREER_CELEBRATIONS,
  CAREER_LIFESTYLE_ITEMS,
  CAREER_SOCIAL_ACTIONS,
  CAREER_SPONSORS,
  LIFESTYLE_CATEGORY_LABELS,
  getCareerTier,
  tierAtLeast,
} from '../../../data/playerCareer'
import { formatMoney } from '../../../lib/format'
import { MAX_AGENDA, seasonYear } from '../../../lib/playerCareerEngine'
import { usePlayerCareerStore } from '../../../stores/playerCareerStore'
import { ActionButton, Pill, Section } from '../../shared/ui'
import { formatFollowers, runCareer } from '../shared'

const REQ_LABEL = { disciplina: 'disciplina', fama: 'fama', seguidores: 'seguidores' } as const

export function BrandTab() {
  const s = usePlayerCareerStore()
  if (!s.profile) return null
  const blocked = s.retired || Boolean(s.pendingEvent)
  const socialDone = s.weekDone.some((w) => w.startsWith('redes:'))

  return (
    <div className="space-y-4">
      <Section title="Patrocínios pessoais" icon={<Megaphone size={14} aria-hidden="true" />} action={<span className="text-[11px] text-muted">{s.sponsorships.length}/3</span>}>
        <div className="grid gap-2 sm:grid-cols-2">
          {CAREER_SPONSORS.map((sp) => {
            const active = s.sponsorships.find((x) => x.sponsorId === sp.id)
            const locked = s.status.fama < sp.minFame || !tierAtLeast(s.tier, sp.minTier)
            return (
              <div key={sp.id} className={`rounded-2xl border p-3 ${active ? 'border-money/50 bg-money/5' : 'border-white/5 bg-black/30'} ${locked && !active ? 'opacity-50' : ''}`}>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="font-semibold">{sp.brand}</div>
                    <div className="text-[11px] text-muted">{sp.segment}</div>
                  </div>
                  {sp.disciplinePenalty > 0 ? <Pill accent="crisis">Marca polêmica</Pill> : null}
                </div>
                <p className="mt-1 text-xs text-zinc-300">{sp.description}</p>
                <div className="mt-1 text-[10px] text-zinc-400">
                  {formatMoney(sp.monthly)}/mês · {sp.seasons} temporada(s) · exige {REQ_LABEL[sp.requirement.kind]} {sp.requirement.min.toLocaleString('pt-BR')}
                </div>
                <ActionButton accent="money" size="sm" className="mt-2 w-full" disabled={blocked || Boolean(active) || locked} onClick={() => runCareer((st) => st.signSponsor(sp.id))}>
                  {active ? `Ativo até ${seasonYear(active.untilSeason)}` : locked ? `Fama ${sp.minFame}+ · ${getCareerTier(sp.minTier).short}` : 'Assinar'}
                </ActionButton>
              </div>
            )
          })}
        </div>
      </Section>

      <Section title="Redes sociais" icon={<Smartphone size={14} aria-hidden="true" />} action={<span className="text-[11px] text-muted">{formatFollowers(s.followers)} seguidores · uma ação por semana</span>}>
        <div className="grid gap-2 sm:grid-cols-2">
          {CAREER_SOCIAL_ACTIONS.map((a) => {
            const locked = s.followers < a.minFollowers
            return (
              <div key={a.id} className={`rounded-2xl border border-white/5 bg-black/30 p-3 ${locked ? 'opacity-50' : ''}`}>
                <div className="font-semibold">{a.name}</div>
                <div className="text-xs text-muted">{a.description}</div>
                <div className="mt-1 text-[10px] text-zinc-400">
                  +{a.followersGain.toLocaleString('pt-BR')} seguidores (base) · +{a.fameGain} fama · −{a.energyCost} energia{a.cashCost ? ` · ${formatMoney(a.cashCost)}` : ''}
                  {a.backlashChance > 0 ? ` · polêmica ${Math.round(a.backlashChance * 100)}%` : ''}
                </div>
                <ActionButton
                  accent="vip"
                  variant="outline"
                  size="sm"
                  className="mt-2 w-full"
                  disabled={blocked || locked || socialDone || s.weekDone.length >= MAX_AGENDA || s.cash < a.cashCost || s.status.energia < a.energyCost}
                  onClick={() => runCareer((st) => st.social(a.id))}
                >
                  {locked ? `A partir de ${formatFollowers(a.minFollowers)} seguidores` : socialDone ? 'Já postou nesta semana' : 'Postar'}
                </ActionButton>
              </div>
            )
          })}
        </div>
      </Section>

      <Section title="Comemoração de gol" icon={<PartyPopper size={14} aria-hidden="true" />}>
        <div className="grid gap-2 sm:grid-cols-2">
          {CAREER_CELEBRATIONS.map((c) => {
            const active = s.profile!.celebrationId === c.id
            const locked = s.status.fama < c.minFame
            return (
              <button
                key={c.id}
                type="button"
                disabled={locked || blocked}
                onClick={() => runCareer((st) => st.setCelebration(active ? null : c.id))}
                className={`rounded-2xl border p-3 text-left transition disabled:opacity-50 ${active ? 'border-gold/60 bg-gold/10' : 'border-white/5 bg-black/30 hover:border-white/20'}`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold">{c.name}</span>
                  {c.provocative ? <Pill accent="crisis">Provocativa</Pill> : null}
                </div>
                <div className="text-xs text-muted">{c.description}</div>
                <div className="mt-1 text-[10px] text-zinc-400">{locked ? `Precisa de ${c.minFame} de fama` : active ? 'Sua comemoração (toque para tirar)' : `+${c.fameBonus} fama por gol (metade conta)`}</div>
              </button>
            )
          })}
        </div>
      </Section>

      <Section title="Compras e investimentos" icon={<ShoppingBag size={14} aria-hidden="true" />}>
        <div className="grid gap-2 sm:grid-cols-2">
          {CAREER_LIFESTYLE_ITEMS.map((item) => {
            const owned = s.ownedItems.includes(item.id)
            const locked = !tierAtLeast(s.tier, item.minTier)
            return (
              <div key={item.id} className={`rounded-2xl border p-3 ${owned ? 'border-money/40 bg-money/5' : 'border-white/5 bg-black/30'} ${locked && !owned ? 'opacity-50' : ''}`}>
                <div className="flex items-start justify-between gap-2">
                  <div className="font-semibold">{item.name}</div>
                  <Pill>{LIFESTYLE_CATEGORY_LABELS[item.category]}</Pill>
                </div>
                <div className="text-xs text-muted">{item.description}</div>
                <div className="mt-1 text-[10px] text-zinc-400">
                  {item.price > 0 ? formatMoney(item.price) : 'Sem entrada'}
                  {item.monthlyUpkeep > 0 ? ` · ${formatMoney(item.monthlyUpkeep)}/mês de custo` : ''}
                  {item.monthlyIncome > 0 ? ` · rende ${formatMoney(item.monthlyIncome)}/mês` : ''}
                  {item.moraleBonus ? ` · +${item.moraleBonus} moral` : ''}
                  {item.fameBonus ? ` · +${item.fameBonus} fama` : ''}
                </div>
                <ActionButton accent="money" variant="outline" size="sm" className="mt-2 w-full" disabled={blocked || owned || locked || s.cash < item.price} onClick={() => runCareer((st) => st.buyItem(item.id))}>
                  {owned ? 'Já é seu' : locked ? `A partir de ${getCareerTier(item.minTier).short}` : 'Comprar'}
                </ActionButton>
              </div>
            )
          })}
        </div>
      </Section>
    </div>
  )
}
