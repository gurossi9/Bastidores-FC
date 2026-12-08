import { Dumbbell, Moon, Sofa } from 'lucide-react'
import { CAREER_NIGHT_OUTS, CAREER_RESTS, CAREER_TRAININGS, TRAINING_FOCUS_LABELS, getCareerTier, tierAtLeast } from '../../../data/playerCareer'
import { formatMoney } from '../../../lib/format'
import { MAX_AGENDA } from '../../../lib/playerCareerEngine'
import { usePlayerCareerStore } from '../../../stores/playerCareerStore'
import { ActionButton, Pill, Section } from '../../shared/ui'
import { effectChips, runCareer } from '../shared'

const ATTR_LABEL: Record<string, string> = {
  finalizacao: 'Finalização',
  passe: 'Passe',
  drible: 'Drible',
  velocidade: 'Velocidade',
  marcacao: 'Marcação',
  fisico: 'Físico',
  cabeceio: 'Cabeceio',
  reflexos: 'Reflexos',
}

export function TrainingTab() {
  const s = usePlayerCareerStore()
  if (!s.profile) return null
  const full = s.weekDone.length >= MAX_AGENDA || s.retired || Boolean(s.pendingEvent)
  const nightDone = s.weekDone.some((w) => w.startsWith('balada:'))

  return (
    <div className="space-y-4">
      <div className="glass rounded-2xl px-4 py-3 text-sm">
        Agenda da semana: <strong className="text-vip tabular-nums">{s.weekDone.length}/{MAX_AGENDA}</strong> compromissos · energia{' '}
        <strong className="tabular-nums">{Math.round(s.status.energia)}</strong> · condição <strong className="tabular-nums">{Math.round(s.status.condicao)}</strong>
        {s.injury ? <span className="text-crisis"> · lesionado: só recuperação</span> : null}
      </div>

      <Section title="Treinos extras" icon={<Dumbbell size={14} aria-hidden="true" />}>
        <div className="grid gap-2 sm:grid-cols-2">
          {CAREER_TRAININGS.map((t) => {
            const locked = !tierAtLeast(s.tier, t.minTier)
            const done = s.weekDone.includes(`treino:${t.id}`)
            const blocked = full || locked || done || (Boolean(s.injury) && t.focus !== 'recuperacao') || (t.energyCost > 0 && s.status.energia < t.energyCost) || s.cash < t.cashCost
            return (
              <div key={t.id} className={`rounded-2xl border border-white/5 bg-black/30 p-3 ${locked ? 'opacity-50' : ''}`}>
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="font-semibold">{t.name}</div>
                    <div className="text-xs text-muted">{t.description}</div>
                  </div>
                  <Pill accent="vip">{TRAINING_FOCUS_LABELS[t.focus]}</Pill>
                </div>
                <div className="mt-2 flex flex-wrap gap-1 text-[10px] text-zinc-400">
                  {Object.keys(t.attributes).map((k) => (
                    <span key={k} className="rounded bg-white/5 px-1.5 py-0.5">↑ {ATTR_LABEL[k] ?? k}</span>
                  ))}
                  <span className="rounded bg-white/5 px-1.5 py-0.5">{t.energyCost >= 0 ? `−${t.energyCost}` : `+${-t.energyCost}`} energia</span>
                  {t.cashCost > 0 ? <span className="rounded bg-white/5 px-1.5 py-0.5">{formatMoney(t.cashCost)}</span> : null}
                  {t.injuryRisk > 0 ? <span className="rounded bg-white/5 px-1.5 py-0.5">risco {Math.round(t.injuryRisk * 100)}%</span> : null}
                </div>
                <ActionButton accent="vip" size="sm" className="mt-2 w-full" disabled={blocked} onClick={() => runCareer((st) => st.train(t.id))}>
                  {locked ? `A partir de ${getCareerTier(t.minTier).short}` : done ? 'Feito nesta semana' : 'Treinar'}
                </ActionButton>
              </div>
            )
          })}
        </div>
      </Section>

      <Section title="Folga e vida fora do campo" icon={<Sofa size={14} aria-hidden="true" />}>
        <div className="grid gap-2 sm:grid-cols-2">
          {CAREER_RESTS.map((r) => {
            const done = s.weekDone.includes(`folga:${r.id}`)
            return (
              <div key={r.id} className="rounded-2xl border border-white/5 bg-black/30 p-3">
                <div className="font-semibold">{r.name}</div>
                <div className="text-xs text-muted">{r.description}</div>
                <div className="mt-1 text-[10px] text-zinc-400">
                  {effectChips(r.effects).join(' · ')}
                  {r.cashCost > 0 ? ` · ${formatMoney(r.cashCost)}` : ''}
                </div>
                <ActionButton accent="money" variant="outline" size="sm" className="mt-2 w-full" disabled={full || done || s.cash < r.cashCost} onClick={() => runCareer((st) => st.rest(r.id))}>
                  {done ? 'Feito nesta semana' : 'Fazer'}
                </ActionButton>
              </div>
            )
          })}
        </div>
      </Section>

      <Section title="Balada" icon={<Moon size={14} aria-hidden="true" />} action={<span className="text-[11px] text-muted">uma por semana</span>}>
        <div className="grid gap-2 sm:grid-cols-2">
          {CAREER_NIGHT_OUTS.map((n) => {
            const locked = !tierAtLeast(s.tier, n.minTier) || s.status.fama < n.minFame
            return (
              <div key={n.id} className={`rounded-2xl border border-white/5 bg-black/30 p-3 ${locked ? 'opacity-50' : ''}`}>
                <div className="font-semibold">{n.name}</div>
                <div className="text-xs text-muted">{n.description}</div>
                <div className="mt-1 text-[10px] text-zinc-400">
                  +{n.moraleGain} moral{n.fameGain ? ` · +${n.fameGain} fama` : ''} · −{n.energyCost} energia · −{n.disciplineLoss} disciplina · {formatMoney(n.cashCost)} · escândalo {Math.round(n.scandalChance * 100)}%
                </div>
                <ActionButton
                  accent="crisis"
                  variant="outline"
                  size="sm"
                  className="mt-2 w-full"
                  disabled={full || locked || nightDone || s.cash < n.cashCost || s.status.energia < n.energyCost}
                  onClick={() => runCareer((st) => st.nightOut(n.id))}
                >
                  {locked ? `A partir de ${getCareerTier(n.minTier).short}${n.minFame ? ` e ${n.minFame} de fama` : ''}` : 'Sair'}
                </ActionButton>
              </div>
            )
          })}
        </div>
      </Section>
    </div>
  )
}
