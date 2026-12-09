import { BarChart3, Dumbbell, Handshake, Home, RotateCcw, Shirt, Sparkles } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { POSITIONS, POSITION_LABELS } from '../../data/agent/players'
import { CAREER_ORIGINS, CAREER_EVENT_CATEGORY_LABELS, getCareerEvent, getCareerOrigin, getCareerTier } from '../../data/playerCareer'
import { PERSONALITIES } from '../../lib/football'
import { formatMoney } from '../../lib/format'
import { usePlayerCareerStore } from '../../stores/playerCareerStore'
import { useSharedStore } from '../../stores/sharedStore'
import { notify } from '../../stores/toastStore'
import type { Position } from '../../types/agent'
import type { Personality } from '../../types/football'
import type { CareerFoot, CareerOriginId } from '../../types/playerCareer'
import { ConfirmModal } from '../shared/ConfirmModal'
import { Modal } from '../shared/Modal'
import { ModeTopBar } from '../shared/ModeTopBar'
import { TabNav, type TabDef } from '../shared/TabNav'
import { useTutorialTour } from '../tutorial/useTutorialTour'
import { NewsTicker } from '../ui/NewsTicker'
import { SaveSyncBadge } from '../ui/SaveSyncBadge'
import { PlayerHeader } from './PlayerHeader'
import { CareerClubBadge, effectChips } from './shared'
import { BrandTab } from './tabs/BrandTab'
import { CareerTab } from './tabs/CareerTab'
import { HistoryTab } from './tabs/HistoryTab'
import { MarketTab } from './tabs/MarketTab'
import { TrainingTab } from './tabs/TrainingTab'

type PlayerTab = 'carreira' | 'treino' | 'mercado' | 'marca' | 'historico'

const FEET: { id: CareerFoot; label: string }[] = [
  { id: 'destro', label: 'Destro' },
  { id: 'canhoto', label: 'Canhoto' },
  { id: 'ambidestro', label: 'Ambidestro' },
]

function PlayerSetup() {
  const startCareer = usePlayerCareerStore((s) => s.startCareer)
  const [name, setName] = useState('')
  const [nickname, setNickname] = useState('')
  const [position, setPosition] = useState<Position>('ATA')
  const [foot, setFoot] = useState<CareerFoot>('destro')
  const [originId, setOriginId] = useState<CareerOriginId>('terrao-zona-leste')
  const origin = getCareerOrigin(originId)
  const [teamId, setTeamId] = useState(origin.varzeaTeams[0]?.id ?? '')
  const [personality, setPersonality] = useState<Personality>(origin.personalities[0] ?? 'profissional')
  const [shirt, setShirt] = useState(10)
  const valid = name.trim().length >= 2 && nickname.trim().length >= 2

  const chooseOrigin = (id: CareerOriginId) => {
    const o = getCareerOrigin(id)
    setOriginId(id)
    setTeamId(o.varzeaTeams[0]?.id ?? '')
    setPersonality(o.personalities[0] ?? 'profissional')
  }

  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (!valid) return
    const res = startCareer({ name, nickname, position, foot, originId, personality, varzeaTeamId: teamId, shirtNumber: shirt })
    notify(res, res.ok ? 'O sonho começa' : undefined)
  }

  const input =
    'mt-1.5 w-full rounded-xl border border-white/10 bg-black/40 px-4 py-3 text-base outline-none transition placeholder:text-zinc-600 focus:border-vip focus:shadow-[0_0_0_3px_rgb(59_130_246/0.2)]'

  return (
    <form onSubmit={submit} className="glass animate-fade-up mx-auto max-w-3xl rounded-3xl p-6">
      <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-vip/40 bg-vip/10">
        <Shirt size={24} className="text-vip" aria-hidden="true" />
      </div>
      <h1 className="mt-4 font-display text-4xl leading-none tracking-wide">Da Várzea ao Topo</h1>
      <p className="mt-2 text-sm text-muted">
        Crie o seu garoto (personagem fictício) de 15 anos. Ele começa num time de várzea, encara peneiras em clubes reais da região e pode chegar à Série A, à Seleção e à Europa.
      </p>

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <label className="block text-sm font-medium">
          Nome completo
          <input className={input} value={name} maxLength={32} onChange={(e) => setName(e.target.value)} placeholder="Ex.: Josué Ferreira da Silva" autoComplete="off" />
        </label>
        <label className="block text-sm font-medium">
          Nome na camisa
          <input className={input} value={nickname} maxLength={20} onChange={(e) => setNickname(e.target.value)} placeholder="Ex.: Josué" autoComplete="off" />
        </label>
        <label className="block text-sm font-medium">
          Posição
          <select className={input} value={position} onChange={(e) => setPosition(e.target.value as Position)}>
            {POSITIONS.map((p) => (
              <option key={p} value={p}>
                {POSITION_LABELS[p]}
              </option>
            ))}
          </select>
        </label>
        <div className="grid grid-cols-2 gap-3">
          <label className="block text-sm font-medium">
            Pé
            <select className={input} value={foot} onChange={(e) => setFoot(e.target.value as CareerFoot)}>
              {FEET.map((f) => (
                <option key={f.id} value={f.id}>
                  {f.label}
                </option>
              ))}
            </select>
          </label>
          <label className="block text-sm font-medium">
            Camisa
            <input className={input} type="number" min={1} max={99} value={shirt} onChange={(e) => setShirt(Math.min(99, Math.max(1, Number(e.target.value) || 1)))} />
          </label>
        </div>
      </div>

      <fieldset className="mt-6">
        <legend className="text-sm font-medium">De onde ele vem</legend>
        <div className="mt-2 grid gap-2 sm:grid-cols-2">
          {CAREER_ORIGINS.map((o) => (
            <button
              key={o.id}
              type="button"
              onClick={() => chooseOrigin(o.id)}
              aria-pressed={o.id === originId}
              className={`rounded-2xl border p-3 text-left transition ${o.id === originId ? 'border-vip/60 bg-vip/10' : 'border-white/5 bg-black/30 hover:border-white/20'}`}
            >
              <div className="font-semibold">{o.name}</div>
              <div className="text-[11px] text-muted">{o.place} · começa com {formatMoney(o.startingCash)}</div>
              <div className="mt-1 text-xs text-money">+ {o.perk}</div>
              <div className="text-xs text-crisis">− {o.drawback}</div>
            </button>
          ))}
        </div>
      </fieldset>

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <label className="block text-sm font-medium">
          Time de várzea
          <select className={input} value={teamId} onChange={(e) => setTeamId(e.target.value)}>
            {origin.varzeaTeams.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name} ({t.ground})
              </option>
            ))}
          </select>
        </label>
        <label className="block text-sm font-medium">
          Personalidade
          <select className={input} value={personality} onChange={(e) => setPersonality(e.target.value as Personality)}>
            {(Object.keys(PERSONALITIES) as Personality[]).map((p) => (
              <option key={p} value={p}>
                {PERSONALITIES[p].label}
                {origin.personalities.includes(p) ? ' (comum na origem)' : ''}
              </option>
            ))}
          </select>
          <span className="mt-1 block text-xs text-muted">{PERSONALITIES[personality].description}</span>
        </label>
      </div>

      <button
        type="submit"
        disabled={!valid}
        className="mt-6 w-full rounded-xl bg-vip py-3 font-semibold text-white transition hover:bg-blue-400 disabled:cursor-not-allowed disabled:opacity-40"
      >
        Calçar a chuteira e entrar em campo
      </button>
    </form>
  )
}

/** Situação pendente (evento de vestiário, vida, balada…) com as escolhas. */
function PendingEventModal() {
  const pending = usePlayerCareerStore((s) => s.pendingEvent)
  const cash = usePlayerCareerStore((s) => s.cash)
  const resolve = usePlayerCareerStore((s) => s.resolveEvent)
  const ev = pending ? getCareerEvent(pending.eventId) : undefined
  if (!ev) return null
  return (
    <Modal open title={ev.title} onClose={() => undefined}>
      <div className="p-6">
        <div className="font-display text-xs font-bold tracking-[0.25em] text-gold uppercase">{CAREER_EVENT_CATEGORY_LABELS[ev.category]}</div>
        <h2 className="mt-1 pr-10 font-display text-3xl leading-tight tracking-wide">{ev.title}</h2>
        <p className="mt-2 text-sm text-zinc-300">{ev.text}</p>
        <div className="mt-5 space-y-2">
          {ev.choices.map((c) => {
            const chips = effectChips(c.effects)
            const cantPay = (c.cashCost ?? 0) > cash
            return (
              <button
                key={c.id}
                type="button"
                disabled={cantPay}
                onClick={() => notify(resolve(c.id), ev.title)}
                className="w-full rounded-2xl border border-white/10 bg-black/40 p-3 text-left transition hover:border-vip/60 hover:bg-vip/10 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <div className="font-semibold">{c.label}</div>
                <div className="mt-0.5 text-[11px] text-muted">
                  {chips.join(' · ')}
                  {c.cashCost ? ` · custa ${formatMoney(c.cashCost)}` : ''}
                  {c.risk ? ` · risco ${Math.round(c.risk.chance * 100)}%` : ''}
                </div>
              </button>
            )
          })}
        </div>
      </div>
    </Modal>
  )
}

function OutcomeModal() {
  const outcome = usePlayerCareerStore((s) => s.lastOutcome)
  const dismiss = usePlayerCareerStore((s) => s.dismissOutcome)
  if (!outcome) return null
  return (
    <Modal open title={outcome.title} onClose={dismiss}>
      <div className="p-6">
        <h2 className={`pr-10 font-display text-3xl tracking-wide ${outcome.tone === 'good' ? 'text-money' : outcome.tone === 'bad' ? 'text-crisis' : 'text-gold'}`}>{outcome.title}</h2>
        <p className="mt-2 text-sm text-zinc-300">{outcome.text}</p>
        <button type="button" onClick={dismiss} className="mt-6 w-full rounded-xl bg-vip py-3 font-semibold text-white transition hover:bg-blue-400">
          Seguir
        </button>
      </div>
    </Modal>
  )
}

function PlayerGame() {
  const [tab, setTab] = useState<PlayerTab>('carreira')
  useTutorialTour('player', (t) => setTab(t as PlayerTab))
  const goTo = useSharedStore((s) => s.goTo)
  const resetCareer = usePlayerCareerStore((s) => s.resetCareer)
  const [confirmReset, setConfirmReset] = useState(false)
  const profile = usePlayerCareerStore((s) => s.profile)
  const tier = usePlayerCareerStore((s) => s.tier)
  const club = usePlayerCareerStore((s) => s.contract?.club ?? null)
  const offers = usePlayerCareerStore((s) => s.offers.length)
  const news = usePlayerCareerStore((s) => s.news)
  const retired = usePlayerCareerStore((s) => s.retired)
  const ticker = news.slice(0, 10).map((n) => ({ id: n.id, text: n.text, tone: n.tone }))

  const tabs: TabDef<PlayerTab>[] = [
    { id: 'carreira', label: 'Carreira', icon: Home },
    { id: 'treino', label: 'Treino', icon: Dumbbell },
    { id: 'mercado', label: 'Mercado', icon: Handshake, badge: offers || undefined },
    { id: 'marca', label: 'Marca', icon: Sparkles },
    { id: 'historico', label: 'Histórico', icon: BarChart3 },
  ]

  return (
    <div className="min-h-dvh overflow-x-hidden pb-24 sm:pb-10 lg:pl-64">
      <PlayerHeader onBack={() => goTo('hub')} />
      <NewsTicker items={ticker} tag="PLANTÃO" />
      <TabNav
        tabs={tabs}
        active={tab}
        onChange={setTab}
        accent="vip"
        onBack={() => goTo('hub')}
        brand={
          <div className="flex items-center gap-3">
            {club ? (
              <CareerClubBadge club={club} size={44} highlight />
            ) : (
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-vip to-blue-900 font-display text-lg font-bold text-white ring-2 ring-gold/70 ring-offset-2 ring-offset-bg">
                {profile?.shirtNumber}
              </div>
            )}
            <div className="min-w-0">
              <div className="truncate font-display text-lg leading-tight font-bold text-white">{profile?.nickname}</div>
              <div className="truncate text-[11px] text-gold">{retired ? 'Aposentado' : `${getCareerTier(tier).name}`}</div>
            </div>
          </div>
        }
        footer={<SaveSyncBadge subscribe={usePlayerCareerStore.subscribe} />}
      />
      <main data-tutorial="mode-main" className="animate-fade-up mx-auto max-w-5xl px-3 py-4 sm:px-4" key={tab}>
        {tab === 'carreira' ? <CareerTab /> : null}
        {tab === 'treino' ? <TrainingTab /> : null}
        {tab === 'mercado' ? <MarketTab /> : null}
        {tab === 'marca' ? <BrandTab /> : null}
        {tab === 'historico' ? <HistoryTab /> : null}
        <div className="mt-8 flex justify-center">
          <button type="button" onClick={() => setConfirmReset(true)} className="flex items-center gap-1.5 text-xs text-muted transition hover:text-crisis">
            <RotateCcw size={12} aria-hidden="true" /> {retired ? 'Começar uma nova carreira' : 'Abandonar a carreira e recomeçar'}
          </button>
        </div>
      </main>
      <PendingEventModal />
      <OutcomeModal />
      <ConfirmModal
        open={confirmReset}
        title={retired ? 'Nova carreira?' : 'Abandonar a carreira?'}
        body="A carreira atual de jogador será apagada (saves em slot continuam guardados) e você cria um novo garoto na várzea."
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

export function PlayerCareerMode() {
  const goTo = useSharedStore((s) => s.goTo)
  const profile = usePlayerCareerStore((s) => s.profile)
  if (profile) return <PlayerGame />
  return (
    <div className="min-h-dvh">
      <ModeTopBar title="Da Várzea ao Topo" subtitle="Nova carreira" accent="vip" onBack={() => goTo('hub')} />
      <main className="mx-auto max-w-5xl px-4 py-6">
        <PlayerSetup />
      </main>
    </div>
  )
}
