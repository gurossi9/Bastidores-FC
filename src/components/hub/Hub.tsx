import { HardDrive, LogOut, Trophy, Volume2, VolumeX } from 'lucide-react'
import { useEffect } from 'react'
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

  return (
    <div className="min-h-dvh overflow-x-hidden">
      <NewsTicker items={ticker} tag="AO VIVO" />
      <div className="mx-auto flex min-h-[calc(100dvh-2rem)] max-w-5xl flex-col px-4 pt-4 pb-8">
      {/* Perfil e acesso rápido */}
      <div className="glass flex items-center gap-3 rounded-2xl px-3 py-2">
        <ClubBadge short="BFC" colors={{ primary: '#0b3b2e', secondary: '#10b981', tertiary: '#f59e0b', pattern: 'sash' }} size={26} highlight />
        <div className="min-w-0 flex-1">
          <div className="truncate font-display text-sm font-bold tracking-widest text-gold">Área VIP · Camarote</div>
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
          className="rounded-xl border border-white/10 p-2 text-muted transition hover:text-white"
        >
          {soundEnabled ? <Volume2 size={16} /> : <VolumeX size={16} />}
        </button>
        <a href="#save" className="hidden rounded-xl border border-white/10 px-3 py-2 text-xs text-muted transition hover:text-white sm:block">
          Saves
        </a>
        <button
          type="button"
          onClick={lockAccess}
          aria-label="Sair da área VIP"
          title="Sair da área VIP (o progresso fica salvo)"
          className="rounded-xl border border-white/10 p-2 text-muted transition hover:border-crisis/50 hover:text-crisis"
        >
          <LogOut size={16} />
        </button>
      </div>

      <header className="animate-fade-up mt-8 text-center sm:mt-12">
        <div className="mx-auto mb-4 inline-flex items-center gap-2 rounded-full border border-gold/30 bg-gold/10 px-3 py-1 font-display text-xs font-bold tracking-[0.25em] text-gold uppercase">
          <Trophy size={12} aria-hidden="true" /> Temporada 2026 · Acesso restrito
        </div>
        <h1 className="font-display text-[3.4rem] leading-[0.85] font-bold tracking-tight drop-shadow-[0_4px_30px_rgb(16_185_129/0.25)] sm:text-8xl">
          BASTIDORES <span className="bg-gradient-to-b from-emerald-300 to-money bg-clip-text text-transparent">FC</span>
        </h1>
        <p className="mx-auto mt-3 max-w-md text-sm text-muted sm:text-base">
          O que acontece longe das câmeras decide o campeonato. Escolha de que lado do poder você vai jogar.
        </p>
        <p className="mx-auto mt-4 max-w-2xl rounded-2xl border border-white/5 bg-black/20 px-4 py-2 text-[11px] leading-relaxed text-muted italic">
          {FICTION_DISCLAIMER}
        </p>
      </header>

      <main className="mt-10 grid flex-1 gap-4 sm:grid-cols-2">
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

      <div id="save" className="mt-6 scroll-mt-4 space-y-4">
        <Achievements />
        <SaveControls />
      </div>


      <LockedPreviewModal mode={previewModeId ? getModeById(previewModeId) : null} onClose={closePreview} />
      </div>
    </div>
  )
}
