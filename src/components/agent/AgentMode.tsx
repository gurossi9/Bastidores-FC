import { Banknote, Briefcase, ShieldAlert, Star, Wallet, Zap } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { useInterval } from '../../hooks/useGameClock'
import { AGENT_ATTRIBUTE_LABELS, getAgentRank, getNextAgentRank } from '../../data/agent/ranks'
import { formatMoney } from '../../lib/format'
import { useAgentStore } from '../../stores/agentStore'
import { useSharedStore } from '../../stores/sharedStore'
import type { AgentAttributeKey } from '../../types/agent'
import { Modal } from '../shared/Modal'
import { ModeTopBar } from '../shared/ModeTopBar'
import { StatBar, StatTile } from '../shared/StatBar'

function AgentSetup() {
  const startCareer = useAgentStore((s) => s.startCareer)
  const [agentName, setAgentName] = useState('')
  const [agencyName, setAgencyName] = useState('')
  const valid = agentName.trim().length >= 2 && agencyName.trim().length >= 2

  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (valid) startCareer(agentName, agencyName)
  }

  const input =
    'mt-1.5 w-full rounded-xl border border-line bg-bg px-4 py-3 text-base outline-none transition placeholder:text-zinc-600 focus:border-money'

  return (
    <form onSubmit={submit} className="animate-fade-up mx-auto max-w-md rounded-3xl border border-money/30 bg-card p-6">
      <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-money/40 bg-money/10">
        <Briefcase size={24} className="text-money" aria-hidden="true" />
      </div>
      <h1 className="mt-4 font-display text-4xl leading-none tracking-wide">Abra sua agência</h1>
      <p className="mt-2 text-sm text-muted">
        Você começa como Olheiro de Várzea, com {formatMoney(5000)} no caixa e um celular cheio de contatos de peneira.
      </p>
      <label className="mt-6 block text-sm font-medium">
        Seu nome
        <input
          className={input}
          value={agentName}
          maxLength={32}
          onChange={(e) => setAgentName(e.target.value)}
          placeholder="Ex.: Juca Bala"
          autoComplete="off"
        />
      </label>
      <label className="mt-4 block text-sm font-medium">
        Nome da agência
        <input
          className={input}
          value={agencyName}
          maxLength={40}
          onChange={(e) => setAgencyName(e.target.value)}
          placeholder="Ex.: JB Sports Management"
          autoComplete="off"
        />
      </label>
      <button
        type="submit"
        disabled={!valid}
        className="mt-6 w-full rounded-xl bg-money py-3 font-semibold text-black transition hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-40"
      >
        Começar na várzea
      </button>
    </form>
  )
}

function AgentOverview() {
  const profile = useAgentStore((s) => s.profile)
  const resources = useAgentStore((s) => s.resources)
  const attributes = useAgentStore((s) => s.attributes)
  if (!profile) return null

  const rank = getAgentRank(resources.prestige)
  const next = getNextAgentRank(resources.prestige)
  const span = next ? next.minPrestige - rank.minPrestige : 1
  const progress = next ? resources.prestige - rank.minPrestige : span

  return (
    <div className="animate-fade-up space-y-4">
      <section className="rounded-3xl border border-money/30 bg-card p-5">
        <div className="text-xs font-semibold tracking-widest text-money uppercase">{rank.name}</div>
        <h1 className="font-display text-4xl leading-none tracking-wide">{profile.agencyName}</h1>
        <p className="mt-1 text-sm text-muted">Comandada por {profile.agentName}</p>
        <div className="mt-4">
          <StatBar
            label={next ? `Prestígio até ${next.name}` : 'Prestígio máximo'}
            value={progress}
            max={span}
            accent="gold"
            icon={Star}
            display={`${Math.round(resources.prestige)} XP`}
          />
        </div>
      </section>

      <section aria-label="Recursos" className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        <StatTile label="Caixa limpo" value={formatMoney(resources.cleanCash)} accent="money" icon={Wallet} />
        <StatTile
          label="Caixa 2"
          value={formatMoney(resources.dirtyCash)}
          accent="gold"
          icon={Banknote}
          hint="Precisa ser esquentado"
        />
        <StatBar label="Energia" value={resources.energy} max={resources.maxEnergy} accent="vip" icon={Zap} />
        <StatBar
          label="Risco FIFA"
          value={resources.risk}
          accent="crisis"
          icon={ShieldAlert}
          display={`${Math.round(resources.risk)}%`}
        />
      </section>

      <section className="rounded-3xl border border-line bg-card p-5">
        <h2 className="text-xs font-semibold tracking-widest text-muted uppercase">Atributos</h2>
        <ul className="mt-3 grid gap-2 sm:grid-cols-2">
          {(Object.keys(attributes) as AgentAttributeKey[]).map((key) => (
            <li key={key} className="flex items-center justify-between rounded-2xl border border-line bg-bg/50 p-3">
              <div>
                <div className="text-sm font-semibold">{AGENT_ATTRIBUTE_LABELS[key].name}</div>
                <div className="text-xs text-muted">{AGENT_ATTRIBUTE_LABELS[key].hint}</div>
              </div>
              <span className="font-display text-3xl text-money tabular-nums">{attributes[key]}</span>
            </li>
          ))}
        </ul>
      </section>

      <p className="text-center text-xs text-muted">
        Corres de bastidores, carteira de atletas e empresas de fachada abrem nas próximas atualizações.
      </p>
    </div>
  )
}

export function AgentMode() {
  const goTo = useSharedStore((s) => s.goTo)
  const profile = useAgentStore((s) => s.profile)
  const resetCareer = useAgentStore((s) => s.resetCareer)
  const tick = useAgentStore((s) => s.tick)
  useInterval(tick, 1000, profile !== null)
  const [confirmReset, setConfirmReset] = useState(false)

  return (
    <div className="min-h-dvh">
      <ModeTopBar
        title="Empresário da Bola"
        subtitle={profile ? profile.agencyName : 'Nova carreira'}
        accent="money"
        onBack={() => goTo('hub')}
        onReset={profile ? () => setConfirmReset(true) : undefined}
      />
      <main className="mx-auto max-w-5xl px-4 py-6">{profile ? <AgentOverview /> : <AgentSetup />}</main>

      <Modal open={confirmReset} title="Nova carreira de empresário" onClose={() => setConfirmReset(false)}>
        <div className="p-6">
          <h2 className="font-display text-3xl tracking-wide text-crisis">Fechar a agência?</h2>
          <p className="mt-2 text-sm text-muted">A carreira atual de empresário será apagada e você recomeça na várzea.</p>
          <div className="mt-6 grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setConfirmReset(false)}
              className="rounded-xl border border-line py-3 text-sm font-semibold hover:bg-card-hover"
            >
              Cancelar
            </button>
            <button
              type="button"
              onClick={() => {
                resetCareer()
                setConfirmReset(false)
              }}
              className="rounded-xl bg-crisis py-3 text-sm font-semibold text-white hover:bg-red-400"
            >
              Recomeçar
            </button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
