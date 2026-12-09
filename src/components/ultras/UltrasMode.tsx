import { BarChart3, Flag, Landmark, RotateCcw, Users, CalendarDays, Dices } from 'lucide-react'
import { useMemo, useState, type FormEvent } from 'react'
import {
  ULTRAS_CLUB_CHOICES,
  ULTRAS_LEADER_STYLES,
  ULTRAS_MASCOTS,
  ULTRAS_MOTTOS,
  ULTRAS_ORIGINS,
  getUltrasEvent,
  getUltrasRank,
  suggestUltrasName,
} from '../../data/ultras'
import { formatMoney } from '../../lib/format'
import { useSharedStore } from '../../stores/sharedStore'
import { useUltrasStore } from '../../stores/ultrasStore'
import { notify } from '../../stores/toastStore'
import type { UltrasLeaderStyle, UltrasOriginId } from '../../types/ultras'
import { ConfirmModal } from '../shared/ConfirmModal'
import { Modal } from '../shared/Modal'
import { ModeTopBar } from '../shared/ModeTopBar'
import { TabNav, type TabDef } from '../shared/TabNav'
import { useTutorialTour } from '../tutorial/useTutorialTour'
import { NewsTicker } from '../ui/NewsTicker'
import { SaveSyncBadge } from '../ui/SaveSyncBadge'
import { GroupTab } from './tabs/GroupTab'
import { HistoryTab } from './tabs/HistoryTab'
import { StadiumTab } from './tabs/StadiumTab'
import { WeekTab } from './tabs/WeekTab'
import { UltrasHeader } from './UltrasHeader'
import { GroupBadge, RealClubBadge, effectChips } from './shared'

type UltrasTab = 'semana' | 'torcida' | 'estadio' | 'historico'

const DIVISION_LABEL: Record<string, string> = { 'serie-a': 'Série A', 'serie-b': 'Série B', 'serie-c': 'Série C', 'serie-d': 'Série D' }

function UltrasSetup() {
  const startGroup = useUltrasStore((s) => s.startGroup)
  const clubs = useMemo(() => ULTRAS_CLUB_CHOICES(), [])
  const [leaderName, setLeaderName] = useState('')
  const [nickname, setNickname] = useState('')
  const [age, setAge] = useState(24)
  const [style, setStyle] = useState<UltrasLeaderStyle>('carismatico')
  const [seed, setSeed] = useState(0)
  const suggestion = suggestUltrasName(seed)
  const [groupName, setGroupName] = useState(suggestion.name)
  const [short, setShort] = useState(suggestion.short)
  const [motto, setMotto] = useState<string>(ULTRAS_MOTTOS[0] ?? '')
  const [clubId, setClubId] = useState(clubs[0]?.id ?? '')
  const [originId, setOriginId] = useState<UltrasOriginId>('bairro')
  const [mascotId, setMascotId] = useState('leao')
  const club = clubs.find((c) => c.id === clubId)
  const valid = leaderName.trim().length >= 2 && groupName.trim().length >= 3 && Boolean(club)

  const roll = () => {
    const next = seed + 1 + Math.floor(Math.random() * 40)
    const s = suggestUltrasName(next)
    setSeed(next)
    setGroupName(s.name)
    setShort(s.short)
    setMotto(ULTRAS_MOTTOS[next % ULTRAS_MOTTOS.length] ?? motto)
  }

  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (!valid) return
    const res = startGroup({ leaderName, nickname, age, style, groupName, short, motto, clubId, originId, mascotId })
    notify(res, res.ok ? 'A faixa sobe' : undefined)
  }

  const input =
    'mt-1.5 w-full rounded-xl border border-white/10 bg-black/40 px-4 py-3 text-base outline-none transition placeholder:text-zinc-600 focus:border-crisis focus:shadow-[0_0_0_3px_rgb(239_68_68/0.2)]'
  const byDivision = (['serie-a', 'serie-b', 'serie-c', 'serie-d'] as const).map((d) => ({ d, list: clubs.filter((c) => c.division === d) }))

  return (
    <form onSubmit={submit} className="glass animate-fade-up mx-auto max-w-3xl rounded-3xl p-6">
      <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-crisis/40 bg-crisis/10">
        <Flag size={24} className="text-crisis" aria-hidden="true" />
      </div>
      <h1 className="mt-4 font-display text-4xl leading-none tracking-wide">Rei da Arquibancada</h1>
      <p className="mt-2 text-sm text-muted">
        Funde a sua torcida organizada (tudo fictício: líder, nome e rivais) e escolha o clube real que ela apoia. Festa, caravana e setor
        do estádio fazem a torcida crescer; confusão e material proibido trazem fiscalização e punição.
      </p>

      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        <label className="block text-sm font-medium sm:col-span-1">
          Nome do líder
          <input className={input} value={leaderName} maxLength={32} onChange={(e) => setLeaderName(e.target.value)} placeholder="Ex.: Carlos Almeida" autoComplete="off" />
        </label>
        <label className="block text-sm font-medium">
          Apelido
          <input className={input} value={nickname} maxLength={20} onChange={(e) => setNickname(e.target.value)} placeholder="Ex.: Carlão" autoComplete="off" />
        </label>
        <label className="block text-sm font-medium">
          Idade
          <input className={input} type="number" min={16} max={70} value={age} onChange={(e) => setAge(Math.min(70, Math.max(16, Number(e.target.value) || 24)))} />
        </label>
      </div>

      <fieldset className="mt-6">
        <legend className="text-sm font-medium">Estilo de liderança</legend>
        <div className="mt-2 grid gap-2 sm:grid-cols-2">
          {ULTRAS_LEADER_STYLES.map((st) => (
            <button
              key={st.id}
              type="button"
              onClick={() => setStyle(st.id)}
              aria-pressed={st.id === style}
              className={`rounded-2xl border p-3 text-left transition ${st.id === style ? 'border-crisis/60 bg-crisis/10' : 'border-white/5 bg-black/30 hover:border-white/20'}`}
            >
              <div className="font-semibold">{st.name}</div>
              <div className="text-[11px] text-muted">{st.description}</div>
              <div className="mt-1 text-xs text-money">+ {st.perk}</div>
              <div className="text-xs text-crisis">− {st.drawback}</div>
            </button>
          ))}
        </div>
      </fieldset>

      <fieldset className="mt-6">
        <legend className="text-sm font-medium">Como a organizada nasceu</legend>
        <div className="mt-2 grid gap-2 sm:grid-cols-2">
          {ULTRAS_ORIGINS.map((o) => (
            <button
              key={o.id}
              type="button"
              onClick={() => setOriginId(o.id)}
              aria-pressed={o.id === originId}
              className={`rounded-2xl border p-3 text-left transition ${o.id === originId ? 'border-crisis/60 bg-crisis/10' : 'border-white/5 bg-black/30 hover:border-white/20'}`}
            >
              <div className="font-semibold">{o.name}</div>
              <div className="text-[11px] text-muted">
                {o.startingMembers} membros · caixa de {formatMoney(o.startingCash)}
              </div>
              <div className="mt-1 text-xs text-money">+ {o.perk}</div>
              <div className="text-xs text-crisis">− {o.drawback}</div>
            </button>
          ))}
        </div>
      </fieldset>

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <label className="block text-sm font-medium sm:col-span-2">
          Clube apoiado
          <select className={input} value={clubId} onChange={(e) => setClubId(e.target.value)}>
            {byDivision.map(({ d, list }) => (
              <optgroup key={d} label={DIVISION_LABEL[d]}>
                {list.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} ({c.state}) · {c.stadium}
                  </option>
                ))}
              </optgroup>
            ))}
          </select>
          {club ? (
            <span className="mt-2 flex items-center gap-2 text-xs text-muted">
              <RealClubBadge clubId={club.id} size={26} /> {club.stadium}, {club.city} · {club.capacity.toLocaleString('pt-BR')} lugares
            </span>
          ) : null}
        </label>
        <label className="block text-sm font-medium">
          Nome da organizada (fictício)
          <div className="flex gap-2">
            <input className={input} value={groupName} maxLength={40} onChange={(e) => setGroupName(e.target.value)} autoComplete="off" />
            <button type="button" onClick={roll} aria-label="Sortear nome" className="mt-1.5 rounded-xl border border-white/10 px-3 text-muted transition hover:text-white">
              <Dices size={18} aria-hidden="true" />
            </button>
          </div>
        </label>
        <label className="block text-sm font-medium">
          Sigla
          <input className={input} value={short} maxLength={5} onChange={(e) => setShort(e.target.value.toUpperCase())} autoComplete="off" />
        </label>
        <label className="block text-sm font-medium sm:col-span-2">
          Lema
          <input className={input} value={motto} maxLength={80} onChange={(e) => setMotto(e.target.value)} autoComplete="off" />
        </label>
      </div>

      <fieldset className="mt-6">
        <legend className="text-sm font-medium">Mascote da faixa</legend>
        <div className="mt-2 flex flex-wrap gap-2">
          {ULTRAS_MASCOTS.map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => setMascotId(m.id)}
              aria-pressed={m.id === mascotId}
              title={m.description}
              className={`rounded-xl border px-3 py-2 text-sm transition ${m.id === mascotId ? 'border-crisis/60 bg-crisis/10 text-white' : 'border-white/10 text-muted hover:text-white'}`}
            >
              {m.name}
            </button>
          ))}
        </div>
      </fieldset>

      {club ? (
        <div className="mt-6 flex items-center gap-3 rounded-2xl border border-white/5 bg-black/30 p-3">
          <GroupBadge group={{ name: groupName, short: short || 'TOR', motto, clubId, originId, primary: club.primary, secondary: club.secondary, mascotId, foundedSeason: 1 }} size={44} highlight />
          <div className="min-w-0 text-sm">
            <div className="truncate font-display text-lg font-bold tracking-wide">{groupName || 'Sua organizada'}</div>
            <div className="truncate text-[11px] text-muted">“{motto}”</div>
          </div>
        </div>
      ) : null}

      <button
        type="submit"
        disabled={!valid}
        className="mt-6 w-full rounded-xl bg-crisis py-3 font-semibold text-white transition hover:bg-red-400 disabled:cursor-not-allowed disabled:opacity-40"
      >
        Pintar a faixa e abrir a sede
      </button>
    </form>
  )
}

/** Situação pendente da arquibancada, com as escolhas. */
function PendingEventModal() {
  const pending = useUltrasStore((s) => s.pendingEvent)
  const cash = useUltrasStore((s) => s.cash)
  const resolve = useUltrasStore((s) => s.resolveEvent)
  const ev = pending ? getUltrasEvent(pending.eventId) : undefined
  if (!ev) return null
  return (
    <Modal open title={ev.title} onClose={() => undefined}>
      <div className="p-6">
        <div className="font-display text-xs font-bold tracking-[0.25em] text-gold uppercase">{ev.category}</div>
        <h2 className="mt-1 pr-10 font-display text-3xl leading-tight tracking-wide">{ev.title}</h2>
        <p className="mt-2 text-sm text-zinc-300">{ev.text}</p>
        <div className="mt-5 space-y-2">
          {ev.choices.map((c) => {
            const chips = effectChips(c.effects)
            const cantPay = (c.cashCost ?? 0) > 0 && (c.cashCost ?? 0) > cash
            return (
              <button
                key={c.id}
                type="button"
                disabled={cantPay}
                onClick={() => notify(resolve(c.id), ev.title)}
                className="w-full rounded-2xl border border-white/10 bg-black/40 p-3 text-left transition hover:border-crisis/60 hover:bg-crisis/10 disabled:cursor-not-allowed disabled:opacity-40"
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
  const outcome = useUltrasStore((s) => s.lastOutcome)
  const dismiss = useUltrasStore((s) => s.dismissOutcome)
  if (!outcome) return null
  return (
    <Modal open title={outcome.title} onClose={dismiss}>
      <div className="p-6">
        <h2 className={`pr-10 font-display text-3xl tracking-wide ${outcome.tone === 'good' ? 'text-money' : outcome.tone === 'bad' ? 'text-crisis' : 'text-gold'}`}>{outcome.title}</h2>
        <p className="mt-2 text-sm text-zinc-300">{outcome.text}</p>
        <button type="button" onClick={dismiss} className="mt-6 w-full rounded-xl bg-crisis py-3 font-semibold text-white transition hover:bg-red-400">
          Seguir
        </button>
      </div>
    </Modal>
  )
}

function UltrasGame() {
  const [tab, setTab] = useState<UltrasTab>('semana')
  useTutorialTour('ultras', (t) => setTab(t as UltrasTab))
  const goTo = useSharedStore((s) => s.goTo)
  const resetGroup = useUltrasStore((s) => s.resetGroup)
  const [confirmReset, setConfirmReset] = useState(false)
  const group = useUltrasStore((s) => s.group)
  const rank = useUltrasStore((s) => s.rank)
  const retired = useUltrasStore((s) => s.retired)
  const pending = useUltrasStore((s) => (s.pendingEvent ? 1 : 0))
  const news = useUltrasStore((s) => s.news)
  const ticker = news.slice(0, 10).map((n) => ({ id: n.id, text: n.text, tone: n.tone }))

  const tabs: TabDef<UltrasTab>[] = [
    { id: 'semana', label: 'Semana', icon: CalendarDays, badge: pending || undefined },
    { id: 'torcida', label: 'Torcida', icon: Users },
    { id: 'estadio', label: 'Estádio', icon: Landmark },
    { id: 'historico', label: 'Histórico', icon: BarChart3 },
  ]

  return (
    <div className="min-h-dvh overflow-x-hidden pb-24 sm:pb-10 lg:pl-64">
      <UltrasHeader onBack={() => goTo('hub')} />
      <NewsTicker items={ticker} tag="PLANTÃO" />
      <TabNav
        tabs={tabs}
        active={tab}
        onChange={setTab}
        accent="crisis"
        onBack={() => goTo('hub')}
        brand={
          <div className="flex items-center gap-3">
            {group ? <GroupBadge group={group} size={44} highlight /> : null}
            <div className="min-w-0">
              <div className="truncate font-display text-lg leading-tight font-bold text-white">{group?.name}</div>
              <div className="truncate text-[11px] text-gold">{retired ? 'Liderança passada' : getUltrasRank(rank).name}</div>
            </div>
          </div>
        }
        footer={<SaveSyncBadge subscribe={useUltrasStore.subscribe} />}
      />
      <main data-tutorial="mode-main" className="animate-fade-up mx-auto max-w-5xl px-3 py-4 sm:px-4" key={tab}>
        {tab === 'semana' ? <WeekTab /> : null}
        {tab === 'torcida' ? <GroupTab /> : null}
        {tab === 'estadio' ? <StadiumTab /> : null}
        {tab === 'historico' ? <HistoryTab /> : null}
        <div className="mt-8 flex justify-center">
          <button type="button" onClick={() => setConfirmReset(true)} className="flex items-center gap-1.5 text-xs text-muted transition hover:text-crisis">
            <RotateCcw size={12} aria-hidden="true" /> {retired ? 'Fundar uma nova organizada' : 'Dissolver a organizada e recomeçar'}
          </button>
        </div>
      </main>
      <PendingEventModal />
      <OutcomeModal />
      <ConfirmModal
        open={confirmReset}
        title={retired ? 'Nova organizada?' : 'Dissolver a organizada?'}
        body="A torcida atual será apagada (saves em slot continuam guardados) e você funda uma nova do zero."
        confirmLabel="Recomeçar"
        onConfirm={() => {
          resetGroup()
          setConfirmReset(false)
        }}
        onClose={() => setConfirmReset(false)}
      />
    </div>
  )
}

export function UltrasMode() {
  const goTo = useSharedStore((s) => s.goTo)
  const group = useUltrasStore((s) => s.group)
  if (group) return <UltrasGame />
  return (
    <div className="min-h-dvh">
      <ModeTopBar title="Rei da Arquibancada" subtitle="Nova organizada" accent="crisis" onBack={() => goTo('hub')} />
      <main className="mx-auto max-w-5xl px-4 py-6">
        <UltrasSetup />
      </main>
    </div>
  )
}
