import { Gavel, Siren, Skull } from 'lucide-react'
import { useState } from 'react'
import { DIVISION_SCALE } from '../../data/president/divisions'
import { BET_ODDS, BET_SHARE, CRIMINAL_LAWYER, JUSTICE_STAGES, SCHEMES, type SchemeDef } from '../../data/president/schemes'
import { formatCompactMoney, formatMoney } from '../../lib/format'
import { currentOpponentId, directRivalId, usePresidentStore } from '../../stores/presidentStore'
import { notify } from '../../stores/toastStore'
import { ConfirmModal } from '../shared/ConfirmModal'
import { ActionButton, MiniBar, Pill, Section } from '../shared/ui'

export function SchemesSection() {
  const res = usePresidentStore((s) => s.resources)
  const division = usePresidentStore((s) => s.division)
  const round = usePresidentStore((s) => s.round)
  const totalRounds = usePresidentStore((s) => s.totalRounds)
  const pending = usePresidentStore((s) => s.pendingSchemes)
  const cooldowns = usePresidentStore((s) => s.schemeCooldowns)
  const justiceLevel = usePresidentStore((s) => s.justiceLevel)
  const blockedUntil = usePresidentStore((s) => s.schemesBlockedUntil)
  const fixtures = usePresidentStore((s) => s.fixtures)
  const table = usePresidentStore((s) => s.table)
  const rivals = usePresidentStore((s) => s.rivals)
  const st = usePresidentStore.getState
  const [confirm, setConfirm] = useState<SchemeDef | null>(null)

  const scale = DIVISION_SCALE[division]
  const opponentId = currentOpponentId({ fixtures, round })
  const rivalId = directRivalId({ fixtures, round, table })
  // Separação de narrativa: no painel de esquemas, clube real nunca aparece pelo nome.
  const nameOf = (id: string | null) => {
    const rival = rivals.find((r) => r.id === id)
    if (!rival) return '—'
    return rival.realId ? "clube real (não citado)" : rival.name
  }
  const blocked = totalRounds < blockedUntil
  const stage = JUSTICE_STAGES.find((j) => j.level === justiceLevel)
  const nextStage = JUSTICE_STAGES.find((j) => j.level === justiceLevel + 1)
  const scandalPct = (def: SchemeDef) =>
    Math.round(Math.min(1, def.scandalChance + res.mediaPressure / 400 + res.investigation / 500) * 100)
  const costOf = (def: SchemeDef) =>
    def.personalCost * scale + (def.id === 'apostar-contra' ? Math.round(Math.max(0, res.personalWealth) * BET_SHARE) : 0)
  const armed = [
    pending.fixRound === round ? 'Jogo combinado' : null,
    pending.betRound === round ? `Aposta de ${formatCompactMoney(pending.betStake)} na derrota` : null,
    pending.malaRound === round ? `Mala branca contra ${nameOf(pending.malaClubId)}` : null,
  ].filter((x): x is string => x !== null)
  const lawyerCost = CRIMINAL_LAWYER.cost * scale
  const lawyerReady = (cooldowns.criminalista ?? 0) <= totalRounds

  return (
    <Section title="Esquemas" icon={<Skull size={14} className="text-crisis" aria-hidden="true" />}>
      <div className="rounded-2xl border border-crisis/30 bg-crisis/5 p-3">
        <div className="flex items-center justify-between gap-2 text-xs">
          <span className="flex items-center gap-1.5 font-semibold text-crisis">
            <Siren size={14} aria-hidden="true" /> Investigação: {Math.round(res.investigation)}%
          </span>
          <span className="text-muted">{stage ? stage.name : 'Ficha limpa (por enquanto)'}</span>
        </div>
        <div className="mt-2">
          <MiniBar value={res.investigation} accent="crisis" />
        </div>
        <ol className="mt-2 grid grid-cols-4 gap-1 text-center text-[10px]">
          {JUSTICE_STAGES.map((j) => (
            <li
              key={j.level}
              className={`rounded-lg border px-1 py-1 ${
                j.level <= justiceLevel ? 'border-crisis/60 text-crisis' : 'border-line text-muted'
              }`}
            >
              <div className="font-semibold">{j.threshold}%</div>
              <div className="truncate">{j.short}</div>
            </li>
          ))}
        </ol>
        <p className="mt-2 text-[11px] text-muted">
          {nextStage ? `Próximo patamar: ${nextStage.description}` : ''} A investigação esfria 1,5 ponto por rodada. Com a PF no
          caso, ex-diretores podem fazer delação.
        </p>
        <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
          <span className="text-[11px] text-muted">
            Criminalista: −{CRIMINAL_LAWYER.reduction} de investigação por {formatCompactMoney(lawyerCost)}
          </span>
          <ActionButton
            size="sm"
            variant="outline"
            disabled={!lawyerReady || res.investigation <= 0 || res.personalWealth < lawyerCost}
            onClick={() => notify(st().hireCriminalLawyer())}
          >
            <Gavel size={13} aria-hidden="true" /> {lawyerReady ? 'Contratar criminalista' : 'Doutor ocupado'}
          </ActionButton>
        </div>
      </div>

      <div className="mt-3 flex flex-wrap gap-1.5 text-[11px]">
        <Pill>Adversário da rodada: {nameOf(opponentId)}</Pill>
        <Pill accent="gold">Concorrente direto: {nameOf(rivalId)}</Pill>
        {armed.map((a) => (
          <Pill key={a} accent="crisis">
            {a}
          </Pill>
        ))}
      </div>
      {blocked ? (
        <p className="mt-2 rounded-xl border border-crisis/50 bg-crisis/10 px-3 py-2 text-center text-xs font-semibold text-crisis">
          A PF está de olho: esquemas travados por {blockedUntil - totalRounds} rodada(s).
        </p>
      ) : null}

      <ul className="mt-3 grid gap-2 sm:grid-cols-2">
        {SCHEMES.map((def) => {
          const readyAt = cooldowns[def.id] ?? 0
          const cooling = readyAt > totalRounds
          const cost = costOf(def)
          return (
            <li key={def.id} className="flex flex-col rounded-2xl border border-line bg-bg/40 p-3">
              <div className="font-semibold">{def.name}</div>
              <p className="mt-1 flex-1 text-xs text-muted">{def.description}</p>
              <p className="mt-1 text-[11px] text-zinc-300">{def.effectText}</p>
              <div className="mt-2 flex flex-wrap gap-1 text-[10px]">
                <Pill accent="gold">{cost > 0 ? formatCompactMoney(cost) : 'Sem custo'}</Pill>
                <Pill accent="crisis">+{def.investigation} investigação</Pill>
                <Pill>{scandalPct(def)}% de vazar</Pill>
              </div>
              <ActionButton
                size="sm"
                accent="crisis"
                className="mt-2"
                disabled={blocked || cooling || res.personalWealth < cost}
                onClick={() => setConfirm(def)}
              >
                {cooling ? `Esfriando (${readyAt - totalRounds} rod.)` : 'Armar esquema'}
              </ActionButton>
            </li>
          )
        })}
      </ul>

      <ConfirmModal
        open={confirm !== null}
        title={confirm ? `${confirm.name}?` : ''}
        body={
          confirm
            ? `${confirm.effectText} Custa ${formatMoney(costOf(confirm))} do seu bolso${
                confirm.id === 'apostar-contra' ? ` (paga ${BET_ODDS}× se o time perder)` : ''
              } e sobe a investigação. ${scandalPct(confirm)}% de chance de vazar na hora.`
            : ''
        }
        confirmLabel="Armar"
        onConfirm={() => {
          if (confirm) notify(st().runScheme(confirm.id))
          setConfirm(null)
        }}
        onClose={() => setConfirm(null)}
      />
    </Section>
  )
}
