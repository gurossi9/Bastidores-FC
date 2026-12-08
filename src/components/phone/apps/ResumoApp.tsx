import { AlertTriangle, Flag, TrendingDown, TrendingUp } from 'lucide-react'
import { useMemo } from 'react'
import { getAgentRank, getNextAgentRank } from '../../../data/agent/ranks'
import { formatCompactMoney } from '../../../lib/format'
import { rosterLimit, windowStatus } from '../../../lib/agentEngine'
import { isWindowOpen } from '../../../lib/presidentEngine'
import { useAgentStore } from '../../../stores/agentStore'
import { usePhoneStore } from '../../../stores/phoneStore'
import { usePresidentStore } from '../../../stores/presidentStore'
import type { PhoneMode } from '../../../types/phone'
import { MODE_LABEL, useModeSnapshot } from '../usePhoneData'

interface Alert {
  id: string
  text: string
  level: 'bad' | 'warn' | 'info'
}

const LEVEL: Record<Alert['level'], string> = {
  bad: 'border-crisis/40 bg-crisis/10 text-red-200',
  warn: 'border-gold/40 bg-gold/10 text-amber-100',
  info: 'border-white/10 bg-white/5 text-zinc-200',
}

function Delta({ label, value }: { label: string; value: number }) {
  const up = value >= 0
  const Icon = up ? TrendingUp : TrendingDown
  return (
    <div className="rounded-xl border border-white/10 bg-white/5 p-2.5">
      <div className="text-[10px] tracking-wider text-zinc-500 uppercase">{label}</div>
      <div className={`mt-0.5 flex items-center gap-1 font-mono text-sm font-bold tabular-nums ${up ? 'text-money' : 'text-crisis'}`}>
        <Icon size={13} aria-hidden="true" />
        {up ? '+' : '−'}
        {formatCompactMoney(Math.abs(value))}
      </div>
    </div>
  )
}

function Goal({ label, value, max, text }: { label: string; value: number; max: number; text: string }) {
  const pct = Math.max(0, Math.min(100, (value / Math.max(1, max)) * 100))
  return (
    <div>
      <div className="flex items-center justify-between text-[11px]">
        <span className="text-zinc-300">{label}</span>
        <span className="font-mono text-zinc-500">{text}</span>
      </div>
      <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-white/10" role="progressbar" aria-label={label} aria-valuenow={Math.round(pct)} aria-valuemin={0} aria-valuemax={100}>
        <div className="h-full rounded-full bg-money" style={{ width: `${pct}%` }} />
      </div>
    </div>
  )
}

/** App 5: Radar / Resumo do dia. */
export function ResumoApp({ mode }: { mode: PhoneMode }) {
  const snap = useModeSnapshot(mode)
  const base = usePhoneStore((s) => s.baselines[mode])
  const openThreads = usePhoneStore((s) => s.threads.filter((t) => t.mode === mode && t.options.length > 0).length)
  const setApp = usePhoneStore((s) => s.setApp)
  const agent = useAgentStore()
  const pres = usePresidentStore()

  const alerts = useMemo<Alert[]>(() => {
    const out: Alert[] = []
    if (mode === 'agent') {
      if (agent.suspendedUntil) out.push({ id: 'susp', text: 'Você está suspenso: contas bloqueadas até pagar os advogados ou esperar.', level: 'bad' })
      if (agent.resources.risk >= 70) out.push({ id: 'risk', text: `Risco com a PF em ${Math.round(agent.resources.risk)}%. Hora de acionar o Dr. Mendes.`, level: 'bad' })
      else if (agent.resources.risk >= 45) out.push({ id: 'risk', text: `Risco com a PF em ${Math.round(agent.resources.risk)}%: o telefone do advogado está quente.`, level: 'warn' })
      if (windowStatus(Date.now(), agent.cycleAnchor).open) out.push({ id: 'win', text: 'Janela de transferências aberta: vendas e subidas liberadas.', level: 'info' })
      if (agent.offers.length > 0) out.push({ id: 'off', text: `${agent.offers.length} proposta(s) de clube esperando resposta.`, level: 'warn' })
      if (agent.resources.dirtyCash >= 1000) out.push({ id: 'dirty', text: 'Caixa 2 parado: esquente pelo Bank para usar.', level: 'info' })
    } else {
      if (pres.resources.investigation >= 60) out.push({ id: 'inv', text: `Investigação da PF em ${Math.round(pres.resources.investigation)}%.`, level: 'bad' })
      if (pres.resources.approval < 35) out.push({ id: 'ap', text: `Aprovação em ${Math.round(pres.resources.approval)}%: o conselho ensaia o impeachment.`, level: 'bad' })
      if (pres.crises.length > 0) out.push({ id: 'cr', text: `${pres.crises.length} crise(s) esperando decisão no Gabinete.`, level: 'warn' })
      if (pres.offers.length > 0) out.push({ id: 'off', text: `${pres.offers.length} proposta(s) por atletas do elenco.`, level: 'warn' })
      if (pres.debt > 0) out.push({ id: 'debt', text: `Dívida de ${formatCompactMoney(pres.debt)} rendendo juros.`, level: 'warn' })
      if (isWindowOpen(pres.round)) out.push({ id: 'win', text: 'Janela de transferências aberta: hora de reforçar ou vender.', level: 'info' })
      if (pres.resources.mediaPressure >= 60) out.push({ id: 'media', text: `Pressão da mídia em ${Math.round(pres.resources.mediaPressure)}%.`, level: 'warn' })
    }
    if (openThreads > 0) out.push({ id: 'zap', text: `${openThreads} conversa(s) no Zap aguardando resposta.`, level: 'info' })
    return out
  }, [mode, agent, pres, openThreads])

  const mainDelta = base ? snap.main - base.main : 0
  const altDelta = base ? snap.alt - base.alt : 0
  const minutes = base ? Math.max(1, Math.round((Date.now() - base.at) / 60000)) : 0

  const goals =
    mode === 'agent' ? (
      (() => {
        const prestige = agent.resources.prestige
        const rank = getAgentRank(prestige)
        const next = getNextAgentRank(prestige)
        return (
          <div className="space-y-2.5">
            <Goal
              label={next ? `Rumo a ${next.name}` : `${rank.name} (patente máxima)`}
              value={next ? prestige - rank.minPrestige : 1}
              max={next ? next.minPrestige - rank.minPrestige : 1}
              text={next ? `${Math.round(prestige)}/${next.minPrestige} XP` : 'topo'}
            />
            <Goal label="Carteira de atletas" value={agent.roster.length} max={rosterLimit(rank.index)} text={`${agent.roster.length}/${rosterLimit(rank.index)}`} />
            <Goal label="Zerar o risco com a PF" value={100 - agent.resources.risk} max={100} text={`${Math.round(agent.resources.risk)}% de risco`} />
          </div>
        )
      })()
    ) : (
      <div className="space-y-2.5">
        <Goal label="Temporada" value={pres.round - 1} max={Math.max(1, pres.totalRounds)} text={`rodada ${pres.round}/${pres.totalRounds}`} />
        <Goal label="Aprovação do presidente" value={pres.resources.approval} max={100} text={`${Math.round(pres.resources.approval)}%`} />
        <Goal label="Blindagem contra a PF" value={100 - pres.resources.investigation} max={100} text={`${Math.round(pres.resources.investigation)}% investigado`} />
      </div>
    )

  return (
    <div className="h-full space-y-4 overflow-y-auto p-3">
      <section aria-label="Resumo do dia">
        <div className="mb-1.5 flex items-baseline justify-between">
          <h3 className="text-[10px] tracking-widest text-zinc-500 uppercase">Resumo · modo {MODE_LABEL[mode]}</h3>
          <span className="font-mono text-[10px] text-zinc-600">{minutes > 0 ? `últimos ${minutes} min` : 'agora'}</span>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <Delta label={snap.mainLabel} value={mainDelta} />
          <Delta label={snap.altLabel} value={altDelta} />
        </div>
        <div className="mt-2 flex items-center justify-between rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs">
          <span className="text-zinc-400">Saldo atual</span>
          <span className="font-mono font-bold text-money tabular-nums">{formatCompactMoney(snap.main)}</span>
        </div>
      </section>

      <section aria-label="Alertas urgentes">
        <h3 className="mb-1.5 flex items-center gap-1 text-[10px] tracking-widest text-zinc-500 uppercase">
          <AlertTriangle size={11} aria-hidden="true" /> Alertas
        </h3>
        {alerts.length === 0 ? (
          <p className="rounded-xl bg-white/5 px-3 py-3 text-center text-xs text-zinc-500">Tudo calmo nos bastidores. Por enquanto.</p>
        ) : (
          <ul className="space-y-1.5">
            {alerts.map((a) => (
              <li key={a.id}>
                <button
                  type="button"
                  onClick={() => a.id === 'zap' && setApp('zap')}
                  className={`w-full rounded-xl border px-3 py-2 text-left text-xs ${LEVEL[a.level]}`}
                >
                  {a.text}
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section aria-label="Metas ativas">
        <h3 className="mb-1.5 flex items-center gap-1 text-[10px] tracking-widest text-zinc-500 uppercase">
          <Flag size={11} aria-hidden="true" /> Metas ativas
        </h3>
        {goals}
      </section>
    </div>
  )
}
