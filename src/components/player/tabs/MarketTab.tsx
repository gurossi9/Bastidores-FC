import { Briefcase, FileSignature, Handshake, Scale, Search } from 'lucide-react'
import {
  CAREER_AGENTS,
  CAREER_DECISIONS,
  CAREER_ROLE_LABELS,
  CAREER_TRIALS,
  academyClubsFor,
  getCareerAgent,
  getCareerTier,
  tierAtLeast,
  trialChance,
} from '../../../data/playerCareer'
import { formatMoney } from '../../../lib/format'
import { MAX_AGENDA, isWindowWeek, overallOf, seasonYear } from '../../../lib/playerCareerEngine'
import { usePlayerCareerStore } from '../../../stores/playerCareerStore'
import { ActionButton, EmptyState, Pill, Section } from '../../shared/ui'
import { CareerClubTag, effectChips, runCareer } from '../shared'

export function MarketTab() {
  const s = usePlayerCareerStore()
  if (!s.profile) return null
  const ovr = overallOf(s)
  const c = s.contract
  const agent = getCareerAgent(s.agentId)
  const blocked = s.retired || Boolean(s.pendingEvent)

  return (
    <div className="space-y-4">
      <Section title="Contrato" icon={<FileSignature size={14} aria-hidden="true" />}>
        {c ? (
          <div className="space-y-2 text-sm">
            <CareerClubTag club={c.club} size={28} />
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {[
                ['Papel', CAREER_ROLE_LABELS[c.role]],
                ['Salário', `${formatMoney(c.salary)}/mês`],
                ['Até', `${seasonYear(c.untilSeason)}`],
                ['Multa', formatMoney(c.releaseClause)],
                ['Bônus por gol', formatMoney(c.goalBonus)],
                ['Imagem', `${c.imageRights}% com você`],
                ['Luvas', formatMoney(c.signingBonus)],
                ['Empréstimo', c.loanFrom ? c.loanFrom.name : 'Não'],
              ].map(([k, v]) => (
                <div key={k} className="rounded-xl border border-white/5 bg-black/30 px-2.5 py-2">
                  <div className="text-[10px] text-muted">{k}</div>
                  <div className="truncate font-semibold">{v}</div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <p className="text-sm text-muted">
            {s.tier === 'varzea'
              ? 'Ainda na várzea: o caminho é passar numa peneira, ser visto por um olheiro ou, a partir dos 18 anos, receber proposta de clube de Série D.'
              : 'Sem clube. Na condição de passe livre, as propostas chegam toda semana.'}
          </p>
        )}
      </Section>

      <Section
        title="Propostas"
        icon={<Handshake size={14} aria-hidden="true" />}
        action={isWindowWeek(s.tier, s.week) ? <Pill accent="money">Janela aberta</Pill> : <Pill>Fora da janela</Pill>}
      >
        {s.offers.length === 0 ? (
          <EmptyState icon={<Handshake size={24} />} title="Nenhuma proposta" text="Jogue bem nas semanas de janela (começo e meio da temporada) ou peça ao empresário para testar o mercado." />
        ) : (
          <ul className="space-y-2">
            {s.offers.map((o) => (
              <li key={o.id} className="rounded-2xl border border-white/5 bg-black/30 p-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <CareerClubTag club={o.club} size={26} />
                  <div className="flex gap-1">
                    {o.loan ? <Pill accent="gold">Empréstimo</Pill> : null}
                    <Pill accent="vip">{CAREER_ROLE_LABELS[o.role]}</Pill>
                  </div>
                </div>
                <div className="mt-2 grid grid-cols-2 gap-1 text-xs text-zinc-300 sm:grid-cols-4">
                  <span>Salário: <strong>{formatMoney(o.salary)}</strong></span>
                  <span>{o.seasons} temporada(s)</span>
                  <span>Luvas: {formatMoney(o.signingBonus)}</span>
                  <span>{o.transferFee > 0 ? `Clube paga ${formatMoney(o.transferFee)}` : 'Sem custo de transferência'}</span>
                </div>
                <div className="mt-1 text-[10px] text-muted">Vale até a semana {o.expiresWeek}.</div>
                <div className="mt-2 grid grid-cols-2 gap-2">
                  <ActionButton accent="money" size="sm" disabled={blocked} onClick={() => runCareer((st) => st.acceptOffer(o.id))}>
                    Assinar
                  </ActionButton>
                  <ActionButton accent="crisis" variant="ghost" size="sm" onClick={() => runCareer((st) => st.rejectOffer(o.id))}>
                    Recusar
                  </ActionButton>
                </div>
              </li>
            ))}
          </ul>
        )}
      </Section>

      {s.tier === 'varzea' && !c ? (
        <Section title="Peneiras" icon={<Search size={14} aria-hidden="true" />}>
          <div className="grid gap-2 sm:grid-cols-2">
            {CAREER_TRIALS.map((t) => {
              const clubs = academyClubsFor(s.profile!.originId, t.divisions).slice(0, 6)
              const p = trialChance(t, ovr, s.profile!.age)
              const invite = t.id === 'convite-olheiro'
              const unavailable = (invite && !s.flags.includes('convite-olheiro')) || s.profile!.age > t.maxAge
              const cooldown = s.totalWeeks < s.trialCooldownUntil
              return (
                <div key={t.id} className={`rounded-2xl border p-3 ${invite && !unavailable ? 'border-gold/50 bg-gold/5' : 'border-white/5 bg-black/30'} ${unavailable ? 'opacity-50' : ''}`}>
                  <div className="font-semibold">{t.name}</div>
                  <div className="text-xs text-muted">{t.description}</div>
                  <div className="mt-1 text-[10px] text-zinc-400">
                    Clubes: {clubs.map((x) => x.short).join(', ')} · até {t.maxAge} anos · −{t.energyCost} energia{t.cashCost ? ` · ${formatMoney(t.cashCost)}` : ''}
                  </div>
                  <div className="mt-1 text-xs">
                    Chance estimada: <strong className={p >= 0.5 ? 'text-money' : p >= 0.25 ? 'text-gold' : 'text-crisis'}>{Math.round(p * 100)}%</strong>
                  </div>
                  <ActionButton
                    accent="gold"
                    size="sm"
                    className="mt-2 w-full"
                    disabled={blocked || unavailable || cooldown || s.weekDone.length >= MAX_AGENDA || s.status.energia < t.energyCost || s.cash < t.cashCost}
                    onClick={() => runCareer((st) => st.doTrial(t.id), t.name)}
                  >
                    {invite && !s.flags.includes('convite-olheiro')
                      ? 'Espere um olheiro te ver jogar'
                      : cooldown
                        ? `Próxima em ${s.trialCooldownUntil - s.totalWeeks} semana(s)`
                        : 'Encarar a peneira'}
                  </ActionButton>
                </div>
              )
            })}
          </div>
        </Section>
      ) : null}

      <Section title="Decisões de carreira" icon={<Scale size={14} aria-hidden="true" />}>
        <div className="grid gap-2 sm:grid-cols-2">
          {CAREER_DECISIONS.map((d) => {
            const cd = (s.decisionCooldowns[d.id] ?? 0) - s.totalWeeks
            const locked = (d.requiresContract && !c) || s.profile!.age < d.minAge || !tierAtLeast(s.tier, d.minTier)
            return (
              <div key={d.id} className={`rounded-2xl border border-white/5 bg-black/30 p-3 ${locked ? 'opacity-50' : ''}`}>
                <div className="font-semibold">{d.name}</div>
                <div className="text-xs text-muted">{d.description}</div>
                <div className="mt-1 text-[10px] text-zinc-400">{effectChips(d.effects).join(' · ')}</div>
                <ActionButton
                  accent={d.id === 'pendurar-chuteiras' ? 'crisis' : 'vip'}
                  variant="outline"
                  size="sm"
                  className="mt-2 w-full"
                  disabled={blocked || locked || cd > 0}
                  onClick={() => runCareer((st) => st.takeDecision(d.id), d.name)}
                >
                  {cd > 0 ? `Em ${cd} semana(s)` : locked ? (d.minAge > 0 ? `A partir dos ${d.minAge} anos` : d.requiresContract && !c ? 'Precisa de contrato' : `A partir de ${getCareerTier(d.minTier).short}`) : 'Decidir'}
                </ActionButton>
              </div>
            )
          })}
        </div>
      </Section>

      <Section title="Empresário" icon={<Briefcase size={14} aria-hidden="true" />}>
        {agent ? (
          <p className="mb-3 text-sm">
            Representado por <strong>{agent.name}</strong> ({agent.agency}) · comissão {agent.feePercent}% · influência {Math.round(agent.influence * 100)}%.
          </p>
        ) : (
          <p className="mb-3 text-sm text-muted">Sem empresário. Um bom escritório traz mais e melhores propostas (todos são personagens fictícios).</p>
        )}
        <div className="grid gap-2 sm:grid-cols-2">
          {CAREER_AGENTS.map((a) => {
            const locked = s.status.fama < a.minFame || !tierAtLeast(s.tier, a.minTier)
            return (
              <div key={a.id} className={`rounded-2xl border p-3 ${s.agentId === a.id ? 'border-vip/50 bg-vip/5' : 'border-white/5 bg-black/30'} ${locked ? 'opacity-50' : ''}`}>
                <div className="font-semibold">{a.name}</div>
                <div className="text-[11px] text-muted">{a.agency}</div>
                <p className="mt-1 text-xs text-zinc-300 italic">{a.pitch}</p>
                <div className="mt-1 text-[10px] text-zinc-400">
                  Comissão {a.feePercent}% · influência {Math.round(a.influence * 100)}% · {a.shadiness >= 40 ? 'fama de malandro' : a.shadiness >= 20 ? 'jogo de cintura' : 'reputação limpa'}
                </div>
                <ActionButton accent="vip" size="sm" className="mt-2 w-full" disabled={blocked || locked || Boolean(s.agentId)} onClick={() => runCareer((st) => st.hireAgent(a.id))}>
                  {s.agentId === a.id ? 'Seu empresário' : locked ? `Fama ${a.minFame}+ e ${getCareerTier(a.minTier).short}` : 'Fechar com ele'}
                </ActionButton>
              </div>
            )
          })}
        </div>
      </Section>
    </div>
  )
}
