import { ArrowLeft, Banknote, Gavel, ShieldAlert, Siren, Star, Wallet, Zap } from 'lucide-react'
import { getAgentRank, getNextAgentRank } from '../../data/agent/ranks'
import { useNow } from '../../hooks/useGameClock'
import { effectiveMaxEnergy, lawyerCost, PF_RAID_RISK, PF_RAID_SEIZE, windowStatus } from '../../lib/agentEngine'
import { formatCompactMoney, formatDuration, formatMoney } from '../../lib/format'
import { useAgentStore } from '../../stores/agentStore'
import { notify } from '../../stores/toastStore'
import { MiniBar } from '../shared/ui'

interface AgentHeaderProps {
  onBack: () => void
}

export function AgentHeader({ onBack }: AgentHeaderProps) {
  const now = useNow()
  const profile = useAgentStore((s) => s.profile)
  const res = useAgentStore((s) => s.resources)
  const items = useAgentStore((s) => s.items)
  const anchor = useAgentStore((s) => s.cycleAnchor)
  const suspendedUntil = useAgentStore((s) => s.suspendedUntil)
  const payLawyers = useAgentStore((s) => s.payLawyers)
  if (!profile) return null

  const rank = getAgentRank(res.prestige)
  const next = getNextAgentRank(res.prestige)
  const maxEnergy = effectiveMaxEnergy(res, items)
  const ws = windowStatus(now, anchor)
  const riskAccent = res.risk >= 75 ? 'crisis' : res.risk >= 40 ? 'gold' : 'money'

  return (
    <header className="sticky top-0 z-30 border-b border-line bg-bg/90 backdrop-blur-md">
      <div className="mx-auto max-w-5xl px-3 pt-2.5 pb-2 sm:px-4">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onBack}
            aria-label="Voltar ao Hub"
            className="rounded-xl border border-line bg-card p-2 text-muted transition hover:text-white"
          >
            <ArrowLeft size={16} />
          </button>
          <div className="min-w-0 flex-1">
            <div className="truncate font-display text-lg leading-none tracking-wide text-money">{profile.agencyName}</div>
            <div className="flex items-center gap-1 truncate text-[11px] text-muted">
              <Star size={11} className="text-gold" aria-hidden="true" />
              {rank.name}
              {next ? (
                <span className="hidden sm:inline">
                  · {Math.round(res.prestige)}/{next.minPrestige} XP
                </span>
              ) : null}
            </div>
          </div>
          <div
            className={`rounded-xl border px-2 py-1 text-center text-[10px] leading-tight font-semibold ${
              ws.open ? 'border-money/50 bg-money/10 text-money' : 'border-line text-muted'
            }`}
            title="Janela de transferências"
          >
            <div className="uppercase">{ws.open ? 'Janela aberta' : 'Janela fechada'}</div>
            <div className="tabular-nums">
              {ws.open ? `fecha em ${formatDuration(ws.secondsLeft)}` : `abre em ${formatDuration(ws.secondsLeft)}`}
            </div>
          </div>
        </div>

        <div className="mt-2 grid grid-cols-4 gap-1.5 text-[11px]">
          <div className="rounded-xl border border-line bg-card px-2 py-1.5">
            <div className="flex items-center gap-1 text-muted">
              <Wallet size={11} className="text-money" aria-hidden="true" /> Limpo
            </div>
            <div className="truncate font-bold text-money tabular-nums" title={formatMoney(res.cleanCash)}>
              {formatCompactMoney(res.cleanCash)}
            </div>
          </div>
          <div className="rounded-xl border border-line bg-card px-2 py-1.5">
            <div className="flex items-center gap-1 text-muted">
              <Banknote size={11} className="text-gold" aria-hidden="true" /> Caixa 2
            </div>
            <div className="truncate font-bold text-gold tabular-nums" title={formatMoney(res.dirtyCash)}>
              {formatCompactMoney(res.dirtyCash)}
            </div>
          </div>
          <div className="rounded-xl border border-line bg-card px-2 py-1.5">
            <div className="flex items-center justify-between text-muted">
              <span className="flex items-center gap-1">
                <Zap size={11} className="text-vip" aria-hidden="true" /> Energia
              </span>
            </div>
            <div className="font-bold tabular-nums">
              {Math.floor(res.energy)}
              <span className="text-muted">/{maxEnergy}</span>
            </div>
            <MiniBar value={res.energy} max={maxEnergy} accent="vip" />
          </div>
          <div className="rounded-xl border border-line bg-card px-2 py-1.5">
            <div className="flex items-center gap-1 text-muted">
              <ShieldAlert size={11} className="text-crisis" aria-hidden="true" /> Risco
            </div>
            <div className={`font-bold tabular-nums ${res.risk >= 75 ? 'text-crisis' : ''}`}>{Math.round(res.risk)}%</div>
            <MiniBar value={res.risk} accent={riskAccent} />
          </div>
        </div>

        {suspendedUntil ? (
          <div className="mt-2 flex flex-wrap items-center gap-2 rounded-xl border border-crisis/50 bg-crisis/10 px-3 py-2 text-xs text-crisis">
            <Gavel size={14} aria-hidden="true" />
            <span className="flex-1 font-semibold">Suspenso pela FIFA · {formatDuration((suspendedUntil - now) / 1000)}</span>
            <button
              type="button"
              onClick={() => notify(payLawyers())}
              className="rounded-lg bg-crisis px-2.5 py-1 font-semibold text-white hover:bg-red-400"
            >
              Advogados ({formatCompactMoney(lawyerCost(res.prestige, res.cleanCash))})
            </button>
          </div>
        ) : res.risk >= PF_RAID_RISK ? (
          <div className="mt-2 flex items-center gap-2 rounded-xl border border-crisis/50 bg-crisis/10 px-3 py-1.5 text-[11px] font-semibold text-crisis">
            <Siren size={13} aria-hidden="true" />
            PF de olho: com o risco acima de {PF_RAID_RISK}%, uma operação pode apreender {Math.round(PF_RAID_SEIZE * 100)}% do
            dinheiro sujo. Baixe o risco ou lave rápido.
          </div>
        ) : null}
      </div>
    </header>
  )
}
