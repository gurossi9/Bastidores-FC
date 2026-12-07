import { Building, Landmark, RotateCcw, Shirt, Vote, Wallet } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { CLUB_COLOR_PRESETS, SUGGESTED_CLUBS } from '../../data/president/divisions'
import { usePresidentStore } from '../../stores/presidentStore'
import { useSharedStore } from '../../stores/sharedStore'
import { ConfirmModal } from '../shared/ConfirmModal'
import { ModeTopBar } from '../shared/ModeTopBar'
import { TabNav, type TabDef } from '../shared/TabNav'
import { ClubCrest } from './ClubCrest'
import { MatchLiveModal } from './MatchLiveModal'
import { GameOverScreen, MatchReportModal, SeasonSummaryModal } from './PresidentModals'
import { PresidentHeader } from './PresidentHeader'
import { CabinetTab } from './tabs/CabinetTab'
import { FootballTab } from './tabs/FootballTab'
import { PoliticsTab } from './tabs/PoliticsTab'
import { StadiumTab } from './tabs/StadiumTab'
import { VaultTab } from './tabs/VaultTab'
import { at, first } from '../../lib/safe'

type PresidentTab = 'gabinete' | 'futebol' | 'politica' | 'estadio' | 'cofre'

function PresidentSetup() {
  const startCareer = usePresidentStore((s) => s.startCareer)
  const [presidentName, setPresidentName] = useState('')
  const [clubName, setClubName] = useState(first(SUGGESTED_CLUBS).name)
  const [clubShort, setClubShort] = useState(first(SUGGESTED_CLUBS).short)
  const [colorIndex, setColorIndex] = useState(0)
  const colors = at(CLUB_COLOR_PRESETS, colorIndex).colors
  const valid = presidentName.trim().length >= 2 && clubName.trim().length >= 3 && clubShort.trim().length === 3

  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (valid) startCareer({ presidentName, clubName, clubShort, colors })
  }

  const input =
    'mt-1.5 w-full rounded-xl border border-line bg-bg px-4 py-3 text-base outline-none transition placeholder:text-zinc-600 focus:border-gold'

  return (
    <form onSubmit={submit} className="animate-fade-up mx-auto max-w-md rounded-3xl border border-gold/30 bg-card p-6">
      <div className="flex items-center gap-3">
        <ClubCrest short={clubShort.toUpperCase()} colors={colors} />
        <div>
          <h1 className="font-display text-4xl leading-none tracking-wide">Tome posse</h1>
          <p className="text-xs text-muted">Série D · dívida de R$ 400 mil · conselho desconfiado</p>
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
  const [confirmReset, setConfirmReset] = useState(false)

  const tabs: TabDef<PresidentTab>[] = [
    { id: 'gabinete', label: 'Gabinete', icon: Landmark, badge: crises || undefined },
    { id: 'futebol', label: 'Futebol', icon: Shirt },
    { id: 'politica', label: 'Política', icon: Vote },
    { id: 'estadio', label: 'Estádio', icon: Building },
    { id: 'cofre', label: 'Cofre', icon: Wallet },
  ]

  return (
    <div className="min-h-dvh pb-24 sm:pb-10">
      <PresidentHeader onBack={() => goTo('hub')} />
      {gameOver ? (
        <main className="mx-auto max-w-5xl px-3 py-6 sm:px-4">
          <GameOverScreen onNewCareer={resetCareer} />
        </main>
      ) : (
        <>
          <TabNav tabs={tabs} active={tab} onChange={setTab} accent="gold" />
          <main className="animate-fade-up mx-auto max-w-5xl px-3 py-4 sm:px-4" key={tab}>
            {tab === 'gabinete' ? <CabinetTab /> : null}
            {tab === 'futebol' ? <FootballTab /> : null}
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
