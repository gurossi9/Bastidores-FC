import { HardDrive, LogOut, Trophy, Volume2, VolumeX } from 'lucide-react'
import { useEffect, useRef } from 'react'
import { gsap, prefersReducedMotion, useGSAP } from '../../lib/motion'
import { Wordmark } from '../shared/Wordmark'
import { CloudSyncBadge } from '../auth/CloudSyncBadge'
import { HelpButton } from '../tutorial/HelpButton'
import { lockAccess } from '../shared/AccessGate'
import { FICTION_DISCLAIMER } from '../../data/legal/texts'
import { useAuthStore } from '../../stores/authStore'
import { ClubBadge } from '../ui/ClubBadge'
import { NewsTicker, type TickerItem } from '../ui/NewsTicker'
import { GAME_MODES, getModeById } from '../../data/shared/modes'
import { getAgentRank } from '../../data/agent/ranks'
import { DIVISIONS } from '../../data/president/divisions'
import { useAgentStore } from '../../stores/agentStore'
import { usePresidentStore } from '../../stores/presidentStore'
import { usePlayerCareerStore } from '../../stores/playerCareerStore'
import { getCareerTier } from '../../data/playerCareer/tiers'
import { useUltrasStore } from '../../stores/ultrasStore'
import { getUltrasRank } from '../../data/ultras'
import { useSharedStore } from '../../stores/sharedStore'
import type { GameModeId } from '../../types/game'
import { LockedPreviewModal } from './LockedPreviewModal'
import { ModeCard } from './ModeCard'
import { Achievements } from './Achievements'
import { SaveControls } from './SaveControls'

export function Hub() {
  const rootRef = useRef<HTMLDivElement>(null)
  const goTo = useSharedStore((s) => s.goTo)
  const openPreview = useSharedStore((s) => s.openPreview)
  const closePreview = useSharedStore((s) => s.closePreview)
  const previewModeId = useSharedStore((s) => s.previewModeId)
  const agentProfile = useAgentStore((s) => s.profile)
  const agentPrestige = useAgentStore((s) => s.resources.prestige)
  const presidentProfile = usePresidentStore((s) => s.profile)
  const division = usePresidentStore((s) => s.division)
  const season = usePresidentStore((s) => s.season)
  const presidentOver = usePresidentStore((s) => s.gameOver)
  const agentNews = useAgentStore((s) => s.news)
  const presidentNews = usePresidentStore((s) => s.news)
  const playerProfile = usePlayerCareerStore((s) => s.profile)
  const playerTier = usePlayerCareerStore((s) => s.tier)
  const playerClub = usePlayerCareerStore((s) => s.contract?.club.name ?? null)
  const playerRetired = usePlayerCareerStore((s) => s.retired)
  const playerNews = usePlayerCareerStore((s) => s.news)
  const ultrasGroup = useUltrasStore((s) => s.group)
  const ultrasRank = useUltrasStore((s) => s.rank)
  const ultrasRetired = useUltrasStore((s) => s.retired)
  const ultrasSeason = useUltrasStore((s) => s.season)
  const ultrasNews = useUltrasStore((s) => s.news)
  const soundEnabled = useSharedStore((s) => s.soundEnabled)
  const toggleSound = useSharedStore((s) => s.toggleSound)
  const achievements = useSharedStore((s) => Object.keys(s.achievements).length)
  const ticker: TickerItem[] = []
  for (let i = 0; i < 6; i++) {
    const a = agentNews[i]
    const p = presidentNews[i]
    if (a) ticker.push({ id: a.id, text: a.headline, tone: a.tone })
    if (p) ticker.push({ id: p.id, text: p.headline, tone: p.tone })
    const j = playerNews[i]
    if (j) ticker.push({ id: j.id, text: j.text, tone: j.tone })
    const u = ultrasNews[i]
    if (u) ticker.push({ id: u.id, text: u.text, tone: u.tone })
  }
  const saves = (agentProfile ? 1 : 0) + (presidentProfile ? 1 : 0) + (playerProfile ? 1 : 0) + (ultrasGroup ? 1 : 0)
  const authStatus = useAuthStore((s) => s.status)
  const guestChosen = useAuthStore((s) => s.guestChosen)
  const openAuth = useAuthStore((s) => s.openModal)

  // Primeira visita com nuvem disponível: oferece login ou modo convidado uma única vez.
  useEffect(() => {
    if (authStatus === 'guest' && !guestChosen) openAuth('login')
  }, [authStatus, guestChosen, openAuth])

  const statusFor = (id: GameModeId): string | null => {
    if (id === 'agent' && agentProfile) {
      return `${agentProfile.agencyName} · ${getAgentRank(agentPrestige).name}`
    }
    if (id === 'president' && presidentProfile) {
      const div = DIVISIONS.find((d) => d.id === division)
      if (presidentOver) return `${presidentProfile.clubName} · gestão encerrada`
      return `${presidentProfile.clubName} · ${div?.short ?? ''} · Temporada ${season}`
    }
    if (id === 'player' && playerProfile) {
      if (playerRetired) return `${playerProfile.nickname} · aposentado`
      return `${playerProfile.nickname} · ${playerClub ?? getCareerTier(playerTier).short} · ${playerProfile.age} anos`
    }
    if (id === 'fans' && ultrasGroup) {
      if (ultrasRetired) return `${ultrasGroup.name} · liderança passada`
      return `${ultrasGroup.name} · ${getUltrasRank(ultrasRank).name} · Temporada ${ultrasSeason}`
    }
    return null
  }

  const handleSelect = (id: GameModeId) => {
    const mode = getModeById(id)
    if (mode.availability === 'locked') openPreview(id)
    else goTo(id)
  }

  const openModes = GAME_MODES.filter((m) => m.availability !== 'locked').length
  const stats = [
    { label: 'Modos', value: `${openModes}/${GAME_MODES.length}` },
    { label: 'Carreiras', value: String(saves) },
    { label: 'Conquistas', value: String(achievements) },
  ]

  // Abertura de transmissão: selo, letras da marca, texto, placar e cards em onda.
  useGSAP(
    () => {
      if (prefersReducedMotion()) return
      gsap
        .timeline({ defaults: { ease: 'expo.out' } })
        .from('.hub-topbar', { y: -16, autoAlpha: 0, duration: 0.6 })
        .from('.hub-kicker', { y: 10, autoAlpha: 0, duration: 0.5 }, 0.1)
        .from('.wm-char', { yPercent: 110, duration: 0.9, stagger: 0.035 }, 0.15)
        .from('.wm-badge', { scale: 0.4, rotate: -12, autoAlpha: 0, duration: 0.7, ease: 'back.out(2)' }, 0.55)
        .from('.hub-lede > *', { y: 12, autoAlpha: 0, duration: 0.6, stagger: 0.08 }, 0.6)
        .from('.hub-stat', { y: 14, autoAlpha: 0, duration: 0.5, stagger: 0.06 }, 0.75)
        .from('.mode-card', { y: 28, autoAlpha: 0, scale: 0.97, duration: 0.8, stagger: { each: 0.08, grid: 'auto', from: 'start' } }, 0.8)
    },
    { scope: rootRef },
  )

  return (
    <div ref={rootRef} className="min-h-dvh overflow-x-hidden">
      <NewsTicker items={ticker} tag="AO VIVO" />
      <div className="mx-auto flex min-h-[calc(100dvh-2rem)] max-w-6xl flex-col px-4 pt-4 pb-8 sm:px-6">
      {/* Perfil e acesso rápido */}
      <div className="hub-topbar glass flex items-center gap-2 rounded-2xl px-3 py-2 sm:gap-3">
        <ClubBadge short="BFC" colors={{ primary: '#0b3b2e', secondary: '#10b981', tertiary: '#f5a524', pattern: 'sash' }} size={28} highlight />
        <div className="min-w-0 flex-1">
          <div className="kicker truncate text-gold">Área VIP · Camarote</div>
          <div className="flex items-center gap-1.5 truncate text-[11px] text-muted">
            <HardDrive size={11} aria-hidden="true" />
            {saves > 0 ? `${saves} carreira${saves > 1 ? 's' : ''} salva${saves > 1 ? 's' : ''} no navegador` : 'Nenhuma carreira salva'}
            <span className="hidden sm:inline">· {achievements} conquista{achievements === 1 ? '' : 's'}</span>
          </div>
        </div>
        <HelpButton />
        <CloudSyncBadge compact />
        <button
          type="button"
          onClick={toggleSound}
          aria-label={soundEnabled ? 'Desligar som' : 'Ligar som'}
          className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 text-muted transition hover:border-white/20 hover:text-white"
        >
          {soundEnabled ? <Volume2 size={16} /> : <VolumeX size={16} />}
        </button>
        <a href="#save" className="hidden h-10 items-center rounded-xl border border-white/10 px-3 text-xs font-medium text-muted transition hover:border-white/20 hover:text-white sm:flex">
          Saves
        </a>
        <button
          type="button"
          onClick={lockAccess}
          aria-label="Sair da área VIP"
          title="Sair da área VIP (o progresso fica salvo)"
          className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 text-muted transition hover:border-crisis/50 hover:text-crisis"
        >
          <LogOut size={16} />
        </button>
      </div>

      <header className="relative mt-10 text-center sm:mt-16">
        {/* Refletor atrás da marca */}
        <div
          className="pointer-events-none absolute top-1/2 left-1/2 -z-10 h-64 w-[min(90vw,52rem)] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(closest-side,rgb(16_185_129/0.16),transparent)] blur-2xl"
          aria-hidden="true"
        />
        <div className="hub-kicker mx-auto mb-5 inline-flex items-center gap-2 rounded-full border border-gold/30 bg-gold/10 px-3.5 py-1.5 text-gold">
          <span className="relative flex h-1.5 w-1.5" aria-hidden="true">
            <span className="absolute inset-0 animate-ping rounded-full bg-gold/70 motion-reduce:hidden" />
            <span className="relative h-1.5 w-1.5 rounded-full bg-gold" />
          </span>
          <Trophy size={12} aria-hidden="true" />
          <span className="kicker">Temporada 2026 · Acesso restrito</span>
        </div>
        <h1 className="drop-shadow-[0_6px_40px_rgb(16_185_129/0.22)]">
          <Wordmark />
        </h1>
        <div className="hub-lede">
          <p className="mx-auto mt-5 max-w-lg text-[15px] leading-relaxed text-zinc-300 sm:text-lg">
            O que acontece longe das câmeras decide o campeonato. Escolha de que lado do poder você vai jogar.
          </p>
          <div className="rule-gold mx-auto mt-6 w-40" aria-hidden="true" />
        </div>

        <dl className="mx-auto mt-6 grid max-w-md grid-cols-3 gap-2">
          {stats.map((s) => (
            <div key={s.label} className="hub-stat glass rounded-2xl px-3 py-2.5">
              <dt className="kicker text-[0.62rem] text-faint">{s.label}</dt>
              <dd className="mt-0.5 font-display text-2xl leading-none font-extrabold text-white tabular-nums">{s.value}</dd>
            </div>
          ))}
        </dl>
      </header>

      <div className="mt-12 mb-4 flex items-end justify-between gap-3">
        <h2 className="font-display text-2xl font-extrabold tracking-wide sm:text-3xl">Escolha seu lado</h2>
        <span className="kicker hidden text-faint sm:block">{GAME_MODES.length} modos de jogo</span>
      </div>

      <main className="grid flex-1 gap-4 sm:grid-cols-2 sm:gap-5">
        {GAME_MODES.map((mode, index) => (
          <ModeCard
            key={mode.id}
            mode={mode}
            index={index}
            status={statusFor(mode.id)}
            onSelect={() => handleSelect(mode.id)}
          />
        ))}
      </main>

      <div id="save" className="mt-8 scroll-mt-4 space-y-4">
        <Achievements />
        <SaveControls />
      </div>

      <p className="mx-auto mt-8 max-w-2xl text-center text-[11px] leading-relaxed text-faint italic">{FICTION_DISCLAIMER}</p>


      <LockedPreviewModal mode={previewModeId ? getModeById(previewModeId) : null} onClose={closePreview} />
      </div>
    </div>
  )
}
