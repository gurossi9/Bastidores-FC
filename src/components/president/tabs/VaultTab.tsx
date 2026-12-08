import { Briefcase, HandCoins, Landmark, PiggyBank, Scale, ShieldAlert } from 'lucide-react'
import { useState } from 'react'
import { DIVISION_SCALE } from '../../../data/president/divisions'
import { LOAN_BASE, LOAN_OPTIONS } from '../../../data/president/infrastructure'
import { formatCompactMoney, formatMoney } from '../../../lib/format'
import { usePresidentStore } from '../../../stores/presidentStore'
import { notify } from '../../../stores/toastStore'
import { ConfirmModal } from '../../shared/ConfirmModal'
import { ActionButton, Section } from '../../shared/ui'
import { SchemesSection } from '../SchemesSection'

export function VaultTab() {
  const res = usePresidentStore((s) => s.resources)
  const debt = usePresidentStore((s) => s.debt)
  const debtInterest = usePresidentStore((s) => s.debtInterest)
  const division = usePresidentStore((s) => s.division)
  const season = usePresidentStore((s) => s.season)
  const bonusClaimedSeason = usePresidentStore((s) => s.bonusClaimedSeason)
  const stats = usePresidentStore((s) => s.stats)
  const st = usePresidentStore.getState
  const [confirmDivert, setConfirmDivert] = useState(false)
  const scale = DIVISION_SCALE[division]
  const divertAmount = Math.max(0, Math.round(res.clubVault * 0.1))
  const caughtPct = Math.round(Math.min(1, 0.18 + res.mediaPressure / 250) * 100)
  const bonusAmount = 15000 * scale + stats.titles * 20000

  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-2">
        <section className="rounded-3xl border border-money/30 bg-card p-5">
          <div className="flex items-center gap-2 text-xs font-semibold tracking-widest text-money uppercase">
            <Landmark size={14} aria-hidden="true" /> Cofre do clube
          </div>
          <div
            className={`mt-1 font-display text-4xl leading-none tracking-wide tabular-nums ${res.clubVault < 0 ? 'text-crisis' : 'text-money'}`}
          >
            {formatMoney(res.clubVault)}
          </div>
          <p className="mt-1 text-xs text-muted">Paga folha, obras e reforços. Negativo = salário atrasado.</p>
        </section>
        <section className="rounded-3xl border border-gold/30 bg-card p-5">
          <div className="flex items-center gap-2 text-xs font-semibold tracking-widest text-gold uppercase">
            <PiggyBank size={14} aria-hidden="true" /> Patrimônio pessoal
          </div>
          <div className="mt-1 font-display text-4xl leading-none tracking-wide text-gold tabular-nums">
            {formatMoney(res.personalWealth)}
          </div>
          <p className="mt-1 text-xs text-muted">Seu dinheiro. Fica com você mesmo depois de um impeachment.</p>
        </section>
      </div>

      <Section title="Dívidas e empréstimos" icon={<Scale size={14} className="text-crisis" aria-hidden="true" />}>
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <div className="text-xs text-muted">Dívida atual</div>
            <div className="font-display text-3xl leading-none text-crisis tabular-nums">{formatMoney(debt)}</div>
            <div className="text-[11px] text-muted">
              Juros de {(debtInterest * 100).toFixed(1)}% por rodada · {formatCompactMoney(debt * debtInterest)}/rod.
            </div>
          </div>
          <ActionButton variant="outline" disabled={debt <= 0 || res.clubVault <= 0} onClick={() => notify(st().payDebt())}>
            Amortizar com o cofre
          </ActionButton>
        </div>
        <ul className="mt-4 grid gap-2 sm:grid-cols-3">
          {LOAN_OPTIONS.map((l) => (
            <li key={l.id} className="rounded-2xl border border-line bg-bg/40 p-3">
              <div className="text-sm font-semibold">{l.name}</div>
              <div className="mt-1 text-xs text-muted">
                {formatCompactMoney(LOAN_BASE * l.multiplier * scale)} · juros {(l.interest * 100).toFixed(1)}%/rod.
              </div>
              <ActionButton size="sm" variant="ghost" className="mt-2 w-full" onClick={() => notify(st().takeLoan(l.id))}>
                Pegar empréstimo
              </ActionButton>
            </li>
          ))}
        </ul>
      </Section>

      <Section title="Movimentações do presidente" icon={<Briefcase size={14} className="text-gold" aria-hidden="true" />}>
        <ul className="grid gap-3 md:grid-cols-3">
          <li className="flex flex-col rounded-2xl border border-line bg-bg/40 p-4">
            <div className="flex items-center gap-2 font-semibold">
              <HandCoins size={16} className="text-money" aria-hidden="true" /> Bônus de gestão
            </div>
            <p className="mt-1 flex-1 text-xs text-muted">
              Legal e aprovado pelo conselho (exige 50% de aprovação). Uma vez por temporada.
            </p>
            <ActionButton
              className="mt-3"
              disabled={bonusClaimedSeason >= season || res.approval < 50}
              onClick={() => notify(st().claimBonus())}
            >
              {bonusClaimedSeason >= season ? 'Já recebido' : `Receber ${formatCompactMoney(bonusAmount)}`}
            </ActionButton>
          </li>
          <li className="flex flex-col rounded-2xl border border-line bg-bg/40 p-4">
            <div className="flex items-center gap-2 font-semibold">
              <PiggyBank size={16} className="text-gold" aria-hidden="true" /> Aporte do próprio bolso
            </div>
            <p className="mt-1 flex-1 text-xs text-muted">
              Coloca metade do seu patrimônio no clube. A torcida adora (+5% aprovação).
            </p>
            <ActionButton
              accent="gold"
              className="mt-3"
              disabled={res.personalWealth < 2000}
              onClick={() => notify(st().injectPersonal())}
            >
              Aportar {formatCompactMoney(res.personalWealth * 0.5)}
            </ActionButton>
          </li>
          <li className="flex flex-col rounded-2xl border border-crisis/40 bg-crisis/5 p-4">
            <div className="flex items-center gap-2 font-semibold text-crisis">
              <ShieldAlert size={16} aria-hidden="true" /> Desviar verba
            </div>
            <p className="mt-1 flex-1 text-xs text-muted">
              Leva 10% do cofre para uma "consultoria" sua. {caughtPct}% de chance de a auditoria descobrir (−14% aprovação, +22%
              pressão). Sempre sobe a investigação.
            </p>
            <ActionButton accent="crisis" className="mt-3" disabled={divertAmount <= 0} onClick={() => setConfirmDivert(true)}>
              Desviar {formatCompactMoney(divertAmount)}
            </ActionButton>
          </li>
        </ul>
        {stats.diverted > 0 ? (
          <p className="mt-3 text-center text-[11px] text-muted">Total já desviado: {formatMoney(stats.diverted)}</p>
        ) : null}
      </Section>

      <SchemesSection />

      <p className="text-center text-xs text-muted">
        Propostas de SAF aparecem como crise no Gabinete a partir da Série C, na segunda temporada.
      </p>

      <ConfirmModal
        open={confirmDivert}
        title="Desviar verba do clube?"
        body={`Você transfere ${formatMoney(divertAmount)} para uma empresa sua. Se a auditoria pegar, a aprovação despenca.`}
        confirmLabel="Desviar"
        onConfirm={() => {
          notify(st().divertFunds())
          setConfirmDivert(false)
        }}
        onClose={() => setConfirmDivert(false)}
      />
    </div>
  )
}
