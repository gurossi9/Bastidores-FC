import { Building, Building2, Landmark, RotateCcw, Shirt, Vote, Wallet } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { CLUB_COLOR_PRESETS, SUGGESTED_CLUBS } from '../../data/president/divisions'
import { usePresidentStore } from '../../stores/presidentStore'
import { useSharedStore } from '../../stores/sharedStore'
import { ConfirmModal } from '../shared/ConfirmModal'
import { ModeTopBar } from '../shared/ModeTopBar'
import { TabNav, type TabDef } from '../shared/TabNav'
import { NewsTicker } from '../ui/NewsTicker'
import { SaveSyncBadge } from '../ui/SaveSyncBadge'
import { getDivision } from '../../data/president/divisions'
import { ClubCrest } from './ClubCrest'
import { ClubBadge } from '../shared/ClubBadge'
import { realClubColors } from '../../data/president/clubs'
import { getRealClub, isGiant, REAL_CLUBS, realClubsOf } from '../../data/realClubs'
import { clubStartFor } from '../../lib/realClubSetup'
import { getPlayersByClub } from '../../data/realPlayers'
import { formatCompactMoney } from '../../lib/format'
import type { RealClub } from '../../types/clubs'
import type { LeagueDivisionId } from '../../types/president'
import { MatchLiveModal } from './MatchLiveModal'
import { GameOverScreen, MatchReportModal, SeasonSummaryModal } from './PresidentModals'
import { useTutorialTour } from '../tutorial/useTutorialTour'
import { PresidentHeader } from './PresidentHeader'
import { CabinetTab } from './tabs/CabinetTab'
import { FootballTab } from './tabs/FootballTab'
import { ClubsTab } from './tabs/ClubsTab'
import { PoliticsTab } from './tabs/PoliticsTab'
import { StadiumTab } from './tabs/StadiumTab'
import { VaultTab } from './tabs/VaultTab'
import { at, first } from '../../lib/safe'

type PresidentTab = 'gabinete' | 'futebol' | 'clubes' | 'politica' | 'estadio' | 'cofre'

type SetupMode = 'real' | 'proprio'

const DIVISION_TABS: { id: LeagueDivisionId; label: string }[] = [
  { id: 'serie-d', label: 'Série D' },
  { id: 'serie-c', label: 'Série C' },
  { id: 'serie-b', label: 'Série B' },
  { id: 'serie-a', label: 'Série A' },
]

function RealClubDetails({ club }: { club: RealClub }) {
  const start = clubStartFor(club)
  const rivals = club.rivals.map((id) => getRealClub(id)?.name).filter((n): n is string => Boolean(n))
  const squad = getPlayersByClub(club.id)
  const stars = [...squad].sort((a, b) => b.overall - a.overall).slice(0, 3)
  return (
    <div className="mt-3 rounded-2xl border border-line bg-bg/60 p-3 text-xs">
      <div className="flex items-center justify-between gap-2">
        <span className="font-semibold text-white">{club.fullName}</span>
        <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase ${isGiant(club) ? 'bg-crisis/20 text-crisis' : 'bg-gold/15 text-gold'}`}>
          {start.situation}
        </span>
      </div>
      <div className="mt-1 text-muted">
        {club.city}/{club.state} · {club.stadium} ({club.capacity.toLocaleString('pt-BR')} lugares)
      </div>
      <dl className="mt-2 grid grid-cols-2 gap-x-3 gap-y-1">
        <dt className="text-muted">Prestígio</dt>
        <dd className="text-right font-semibold">{club.prestige}/100</dd>
        <dt className="text-muted">Receita real aprox.</dt>
        <dd className="text-right font-semibold">{formatCompactMoney(club.budgetMillions * 1_000_000)}/ano</dd>
        <dt className="text-muted">Cofre na posse</dt>
        <dd className="text-right font-semibold text-money">{formatCompactMoney(start.clubVault)}</dd>
        <dt className="text-muted">Dívida herdada</dt>
        <dd className="text-right font-semibold text-crisis">{formatCompactMoney(start.debt)}</dd>
        <dt className="text-muted">Aprovação inicial</dt>
        <dd className="text-right font-semibold">{start.approval}%</dd>
      </dl>
      {rivals.length > 0 ? <div className="mt-2 text-muted">Clássicos: {rivals.join(', ')}</div> : null}
      <div className="mt-2 text-muted" data-testid="real-squad-info">
        {squad.length > 0 ? (
          <>
            Elenco real 2026: <span className="font-semibold text-white">{squad.length} jogadores</span>
            {stars.length > 0 ? <> · destaques {stars.map((p) => `${p.name} (${p.overall})`).join(', ')}</> : null}
          </>
        ) : (
          'Elenco gerado (base de jogadores reais desta divisão chega nos próximos ciclos)'
        )}
      </div>
    </div>
  )
}

function PresidentSetup() {
  const startCareer = usePresidentStore((s) => s.startCareer)
  const [mode, setMode] = useState<SetupMode>('real')
  const [presidentName, setPresidentName] = useState('')
  const [division, setDivision] = useState<LeagueDivisionId>('serie-d')
  const [query, setQuery] = useState('')
  const [realId, setRealId] = useState<string>(first(realClubsOf('serie-d')).id)
  const [clubName, setClubName] = useState(first(SUGGESTED_CLUBS).name)
  const [clubShort, setClubShort] = useState(first(SUGGESTED_CLUBS).short)
  const [colorIndex, setColorIndex] = useState(0)
  const colors = at(CLUB_COLOR_PRESETS, colorIndex).colors
  const realClub = getRealClub(realId)
  const nameOk = presidentName.trim().length >= 2
  const valid =
    mode === 'real' ? nameOk && Boolean(realClub) : nameOk && clubName.trim().length >= 3 && clubShort.trim().length === 3

  const needle = query.trim().toLowerCase()
  const list = (needle ? REAL_CLUBS.filter((c) => c.country === 'BRA') : realClubsOf(division))
    .filter((c) => !needle || `${c.name} ${c.fullName} ${c.city} ${c.state}`.toLowerCase().includes(needle))
    .sort((a, b) => b.prestige - a.prestige)

  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (!valid) return
    if (mode === 'real' && realClub) {
      startCareer({ presidentName, clubName: realClub.name, clubShort: realClub.short, colors: realClubColors(realClub), realClubId: realClub.id })
    } else {
      startCareer({ presidentName, clubName, clubShort, colors })
    }
  }

  const input =
    'mt-1.5 w-full rounded-xl border border-white/10 bg-black/40 px-4 py-3 text-base outline-none transition placeholder:text-zinc-600 focus:border-gold focus:shadow-[0_0_0_3px_rgb(245_158_11/0.2)]'
  const crestShort = mode === 'real' ? (realClub?.short ?? '???') : clubShort.toUpperCase()
  const crestColors = mode === 'real' && realClub ? realClubColors(realClub) : colors
  const subtitle =
    mode === 'real' && realClub
      ? `${DIVISION_TABS.find((d) => d.id === (realClub.division === 'sul-americano' ? 'serie-a' : realClub.division))?.label ?? ''} · ${realClub.stadium}`
      : 'Série D · dívida de R$ 400 mil · conselho desconfiado'

  return (
    <form onSubmit={submit} className="glass animate-fade-up mx-auto max-w-xl rounded-3xl p-6">
      <div className="flex items-center gap-3">
        <ClubCrest short={crestShort} colors={crestColors} />
        <div className="min-w-0">
          <h1 className="font-display text-4xl leading-none tracking-wide">Tome posse</h1>
          <p className="truncate text-xs text-muted">{subtitle}</p>
        </div>
      </div>

      <label className="mt-6 block text-sm font-medium">
        Seu nome
        <input
          className={input}
          value={presidentName}
          maxLength={32}
          onChange={(e) => setPresidentName(e.target.value)}
          placeholder="Ex.: Dr. Anselmo Cardoso"
          autoComplete="off"
        />
      </label>

      <div className="mt-4 grid grid-cols-2 gap-2" role="tablist" aria-label="Tipo de clube">
        {(
          [
            { id: 'real', label: 'Clube real', hint: 'Séries A a D, estádio e clássicos de verdade' },
            { id: 'proprio', label: 'Clube próprio', hint: 'Tradicional falido inventado, na Série D' },
          ] as const
        ).map((opt) => (
          <button
            key={opt.id}
            type="button"
            role="tab"
            aria-selected={mode === opt.id}
            onClick={() => setMode(opt.id)}
            className={`rounded-xl border px-3 py-2 text-left transition ${
              mode === opt.id ? 'border-gold bg-gold/10 text-white' : 'border-line text-muted hover:text-white'
            }`}
          >
            <div className="text-sm font-semibold">{opt.label}</div>
            <div className="text-[11px] leading-tight opacity-80">{opt.hint}</div>
          </button>
        ))}
      </div>

      {mode === 'real' ? (
        <fieldset className="mt-4">
          <legend className="text-sm font-medium">Escolha o clube</legend>
          <div className="mt-1.5 flex flex-wrap gap-1.5">
            {DIVISION_TABS.map((d) => (
              <button
                key={d.id}
                type="button"
                onClick={() => {
                  setDivision(d.id)
                  setQuery('')
                }}
                className={`rounded-full border px-3 py-1 text-xs transition ${
                  division === d.id && !needle ? 'border-gold bg-gold/10 text-white' : 'border-line text-muted hover:text-white'
                }`}
              >
                {d.label}
              </button>
            ))}
          </div>
          <input
            className={`${input} py-2 text-sm`}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar por nome, cidade ou UF"
            aria-label="Buscar clube"
          />
          <div className="mt-2 grid max-h-72 grid-cols-1 gap-1.5 overflow-y-auto pr-1 sm:grid-cols-2">
            {list.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => setRealId(c.id)}
                aria-pressed={realId === c.id}
                className={`flex items-center gap-2 rounded-xl border px-2.5 py-2 text-left transition ${
                  realId === c.id ? 'border-gold bg-gold/10' : 'border-line hover:border-zinc-500'
                }`}
              >
                <ClubBadge short={c.short} colors={realClubColors(c)} size={24} />
                <span className="min-w-0">
                  <span className="block truncate text-sm font-semibold text-white">{c.name}</span>
                  <span className="block truncate text-[11px] text-muted">
                    {c.city}/{c.state}
                    {isGiant(c) ? ' · gigante' : ''}
                  </span>
                </span>
              </button>
            ))}
            {list.length === 0 ? <p className="text-xs text-muted">Nenhum clube encontrado.</p> : null}
          </div>
          {realClub ? <RealClubDetails club={realClub} /> : null}
        </fieldset>
      ) : (
        <>
          <fieldset className="mt-4">
            <legend className="text-sm font-medium">Clube tradicional falido</legend>
            <div className="mt-1.5 grid grid-cols-2 gap-2">
              {SUGGESTED_CLUBS.map((club) => (
                <button
                  key={club.short}
                  type="button"
                  onClick={() => {
                    setClubName(club.name)
                    setClubShort(club.short)
                  }}
                  className={`rounded-xl border px-3 py-2 text-left text-xs transition ${
                    clubName === club.name ? 'border-gold bg-gold/10 text-white' : 'border-line text-muted hover:text-white'
                  }`}
                >
                  {club.name}
                </button>
              ))}
            </div>
          </fieldset>

          <div className="mt-4 grid grid-cols-[1fr_90px] gap-2">
            <label className="block text-sm font-medium">
              Nome do clube
              <input className={input} value={clubName} maxLength={40} onChange={(e) => setClubName(e.target.value)} />
            </label>
            <label className="block text-sm font-medium">
              Sigla
              <input
                className={`${input} uppercase`}
                value={clubShort}
                maxLength={3}
                onChange={(e) => setClubShort(e.target.value.replace(/[^a-zA-Z]/g, '').toUpperCase())}
              />
            </label>
          </div>

          <fieldset className="mt-4">
            <legend className="text-sm font-medium">Cores</legend>
            <div className="mt-1.5 flex flex-wrap gap-2">
              {CLUB_COLOR_PRESETS.map((preset, i) => (
                <button
                  key={preset.name}
                  type="button"
                  onClick={() => setColorIndex(i)}
                  aria-label={preset.name}
                  aria-pressed={i === colorIndex}
                  className={`h-9 w-9 rounded-full border-2 transition ${i === colorIndex ? 'border-gold scale-110' : 'border-line'}`}
                  style={{
                    background: `linear-gradient(135deg, ${preset.colors.primary} 0 50%, ${preset.colors.secondary} 50% 100%)`,
                  }}
                />
              ))}
            </div>
          </fieldset>
        </>
      )}

      <button
        type="submit"
        disabled={!valid}
        className="mt-6 w-full rounded-xl bg-gold py-3 font-semibold text-black transition hover:bg-amber-400 disabled:cursor-not-allowed disabled:opacity-40"
      >
        Assinar o termo de posse
      </button>
    </form>
  )
}

function PresidentGame() {
  const [tab, setTab] = useState<PresidentTab>('gabinete')
  const goTo = useSharedStore((s) => s.goTo)
  const resetCareer = usePresidentStore((s) => s.resetCareer)
  const crises = usePresidentStore((s) => s.crises.length)
  const gameOver = usePresidentStore((s) => s.gameOver)
  useTutorialTour('president', (t) => setTab(t as PresidentTab), !gameOver)
  const [confirmReset, setConfirmReset] = useState(false)
  const profile = usePresidentStore((s) => s.profile)
  const division = usePresidentStore((s) => s.division)
  const season = usePresidentStore((s) => s.season)
  const titles = usePresidentStore((s) => s.stats.titles + s.stats.libertadores + s.stats.copasDoBrasil)
  const news = usePresidentStore((s) => s.news)
  const ticker = news.slice(0, 10).map((n) => ({ id: n.id, text: n.headline, tone: n.tone }))

  const tabs: TabDef<PresidentTab>[] = [
    { id: 'gabinete', label: 'Gabinete', icon: Landmark, badge: crises || undefined },
    { id: 'futebol', label: 'Futebol', icon: Shirt },
    { id: 'clubes', label: 'Clubes', icon: Building2 },
    { id: 'politica', label: 'Política', icon: Vote },
    { id: 'estadio', label: 'Estádio', icon: Building },
    { id: 'cofre', label: 'Cofre', icon: Wallet },
  ]

  return (
    <div className={`min-h-dvh overflow-x-hidden pb-24 sm:pb-10 ${gameOver ? '' : 'lg:pl-64'}`}>
      <PresidentHeader onBack={() => goTo('hub')} />
      <NewsTicker items={ticker} tag="AO VIVO" />
      {gameOver ? (
        <main className="mx-auto max-w-5xl px-3 py-6 sm:px-4">
          <GameOverScreen onNewCareer={resetCareer} />
        </main>
      ) : (
        <>
          <TabNav
            tabs={tabs}
            active={tab}
            onChange={setTab}
            accent="gold"
            onBack={() => goTo('hub')}
            brand={
              profile ? (
                <div className="flex items-center gap-3">
                  <ClubBadge short={profile.clubShort} colors={profile.colors} size={44} highlight stars={titles} />
                  <div className="min-w-0">
                    <div className="truncate font-display text-lg leading-tight font-bold text-white">{profile.clubName}</div>
                    <div className="truncate text-[11px] text-gold">
                      {getDivision(division).short} · Temporada {season}
                    </div>
                    <div className="truncate text-[11px] text-muted">Pres. {profile.presidentName}</div>
                  </div>
                </div>
              ) : null
            }
            footer={<SaveSyncBadge subscribe={usePresidentStore.subscribe} />}
          />
          <main data-tutorial="mode-main" className="animate-fade-up mx-auto max-w-5xl px-3 py-4 sm:px-4" key={tab}>
            {tab === 'gabinete' ? <CabinetTab /> : null}
            {tab === 'futebol' ? <FootballTab /> : null}
        {tab === 'clubes' ? <ClubsTab /> : null}
            {tab === 'politica' ? <PoliticsTab /> : null}
            {tab === 'estadio' ? <StadiumTab /> : null}
            {tab === 'cofre' ? <VaultTab /> : null}
            <div className="mt-8 flex justify-center">
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="flex items-center gap-1.5 text-xs text-muted transition hover:text-crisis"
              >
                <RotateCcw size={12} aria-hidden="true" /> Renunciar e recomeçar
              </button>
            </div>
          </main>
          <MatchLiveModal />
          <MatchReportModal />
          <SeasonSummaryModal />
        </>
      )}
      <ConfirmModal
        open={confirmReset}
        title="Renunciar ao cargo?"
        body="A gestão atual será apagada e você assume um novo clube na Série D."
        confirmLabel="Renunciar"
        onConfirm={() => {
          resetCareer()
          setConfirmReset(false)
        }}
        onClose={() => setConfirmReset(false)}
      />
    </div>
  )
}

export function PresidentMode() {
  const goTo = useSharedStore((s) => s.goTo)
  const profile = usePresidentStore((s) => s.profile)
  if (profile) return <PresidentGame />
  return (
    <div className="min-h-dvh">
      <ModeTopBar title="Cartola / Presidente" subtitle="Nova gestão" accent="gold" onBack={() => goTo('hub')} />
      <main className="mx-auto max-w-5xl px-4 py-6">
        <PresidentSetup />
      </main>
    </div>
  )
}
