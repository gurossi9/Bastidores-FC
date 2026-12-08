import { Briefcase, Building2, Crosshair, Gem, Home, RotateCcw, Users } from 'lucide-react'
import { useEffect, useState, type FormEvent } from 'react'
import { useInterval, useNow } from '../../hooks/useGameClock'
import { windowStatus } from '../../lib/agentEngine'
import { formatDuration, formatMoney } from '../../lib/format'
import { useToastStore } from '../../stores/toastStore'
import { useAgentStore } from '../../stores/agentStore'
import { useSharedStore } from '../../stores/sharedStore'
import { ConfirmModal } from '../shared/ConfirmModal'
import { ModeTopBar } from '../shared/ModeTopBar'
import { TabNav, type TabDef } from '../shared/TabNav'
import { NewsTicker } from '../ui/NewsTicker'
import { SaveSyncBadge } from '../ui/SaveSyncBadge'
import { getAgentRank } from '../../data/agent/ranks'
import { useTutorialTour } from '../tutorial/useTutorialTour'
import { AgentHeader } from './AgentHeader'
import { ActionsTab } from './tabs/ActionsTab'
import { AthletesTab } from './tabs/AthletesTab'
import { EmpireTab } from './tabs/EmpireTab'
import { QGTab } from './tabs/QGTab'
import { VipTab } from './tabs/VipTab'

type AgentTab = 'qg' | 'bastidores' | 'atletas' | 'imperio' | 'vip'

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
    'mt-1.5 w-full rounded-xl border border-white/10 bg-black/40 px-4 py-3 text-base outline-none transition placeholder:text-zinc-600 focus:border-money focus:shadow-[0_0_0_3px_rgb(16_185_129/0.2)]'

  return (
    <form onSubmit={submit} className="glass animate-fade-up mx-auto max-w-md rounded-3xl p-6">
      <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-money/40 bg-money/10">
        <Briefcase size={24} className="text-money" aria-hidden="true" />
      </div>
      <h1 className="mt-4 font-display text-4xl leading-none tracking-wide">Abra sua agência</h1>
      <p className="mt-2 text-sm text-muted">
        Você começa como Olheiro de Várzea, com {formatMoney(5000)} no caixa e dois garotos de peneira indicados por um
        amigo.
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

function AgentGame() {
  const [tab, setTab] = useState<AgentTab>('qg')
  useTutorialTour('agent', (t) => setTab(t as AgentTab))
  const goTo = useSharedStore((s) => s.goTo)
  const resetCareer = useAgentStore((s) => s.resetCareer)
  const [confirmReset, setConfirmReset] = useState(false)
  const scoutedCount = useAgentStore((s) => s.scouted.length)
  const anchor = useAgentStore((s) => s.cycleAnchor)
  const now = useNow(2000)
  const windowOpen = windowStatus(now, anchor).open
  const profile = useAgentStore((s) => s.profile)
  const prestige = useAgentStore((s) => s.resources.prestige)
  const news = useAgentStore((s) => s.news)
  const ticker = news.slice(0, 10).map((n) => ({ id: n.id, text: n.headline, tone: n.tone }))
  const initials = (profile?.agentName ?? '?')
    .split(/\s+/)
    .map((w) => w[0] ?? '')
    .join('')
    .slice(0, 2)
    .toUpperCase()

  const tabs: TabDef<AgentTab>[] = [
    { id: 'qg', label: 'QG', icon: Home },
    { id: 'bastidores', label: 'Jogadas', icon: Crosshair },
    { id: 'atletas', label: 'Atletas', icon: Users, badge: scoutedCount || undefined },
    { id: 'imperio', label: 'Império', icon: Building2 },
    { id: 'vip', label: 'VIP', icon: Gem },
  ]

  return (
    <div className="min-h-dvh overflow-x-hidden pb-24 sm:pb-10 lg:pl-64">
      <AgentHeader onBack={() => goTo('hub')} />
      <NewsTicker items={ticker} tag="BASTIDORES" />
      <TabNav
        tabs={tabs}
        active={tab}
        onChange={setTab}
        accent="money"
        onBack={() => goTo('hub')}
        brand={
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-money to-emerald-900 font-display text-lg font-bold text-white ring-2 ring-gold/70 ring-offset-2 ring-offset-bg">
              {initials}
            </div>
            <div className="min-w-0">
              <div className="truncate font-display text-lg leading-tight font-bold text-white">{profile?.agencyName}</div>
              <div className="truncate text-[11px] text-gold">{getAgentRank(prestige).name}</div>
            </div>
          </div>
        }
        footer={<SaveSyncBadge subscribe={useAgentStore.subscribe} />}
      />
      <main data-tutorial="mode-main" className="animate-fade-up mx-auto max-w-5xl px-3 py-4 sm:px-4" key={tab}>
        {tab === 'qg' ? <QGTab /> : null}
        {tab === 'bastidores' ? <ActionsTab /> : null}
        {tab === 'atletas' ? <AthletesTab windowOpen={windowOpen} /> : null}
        {tab === 'imperio' ? <EmpireTab /> : null}
        {tab === 'vip' ? <VipTab /> : null}
        <div className="mt-8 flex justify-center">
          <button
            type="button"
            onClick={() => setConfirmReset(true)}
            className="flex items-center gap-1.5 text-xs text-muted transition hover:text-crisis"
          >
            <RotateCcw size={12} aria-hidden="true" /> Fechar a agência e recomeçar
          </button>
        </div>
      </main>
      <ConfirmModal
        open={confirmReset}
        title="Fechar a agência?"
        body="A carreira atual de empresário será apagada e você recomeça na várzea."
        confirmLabel="Recomeçar"
        onConfirm={() => {
          resetCareer()
          setConfirmReset(false)
        }}
        onClose={() => setConfirmReset(false)}
      />
    </div>
  )
}

export function AgentMode() {
  const goTo = useSharedStore((s) => s.goTo)
  const profile = useAgentStore((s) => s.profile)
  const tick = useAgentStore((s) => s.tick)

  // Avisa quanto tempo de progresso offline foi processado ao voltar ao modo.
  useEffect(() => {
    const { profile: p, lastTick, resources } = useAgentStore.getState()
    const away = (Date.now() - lastTick) / 1000
    if (!p || away < 60) return
    const before = resources.cleanCash
    tick(Date.now())
    const gained = useAgentStore.getState().resources.cleanCash - before
    useToastStore.getState().push({
      kind: 'info',
      title: `Você ficou fora ${formatDuration(Math.min(away, 7200))}`,
      message: `A agência seguiu rodando: ${gained >= 0 ? '+' : '−'}${formatMoney(Math.abs(gained))} no caixa limpo.`,
    })
  }, [tick])

  useInterval(tick, 1000, profile !== null)

  if (profile) return <AgentGame />

  return (
    <div className="min-h-dvh">
      <ModeTopBar title="Empresário da Bola" subtitle="Nova carreira" accent="money" onBack={() => goTo('hub')} />
      <main className="mx-auto max-w-5xl px-4 py-6">
        <AgentSetup />
      </main>
    </div>
  )
}
