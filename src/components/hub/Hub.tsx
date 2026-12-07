import { Trophy } from 'lucide-react'
import { GAME_MODES, getModeById } from '../../data/shared/modes'
import { getAgentRank } from '../../data/agent/ranks'
import { DIVISIONS } from '../../data/president/divisions'
import { useAgentStore } from '../../stores/agentStore'
import { usePresidentStore } from '../../stores/presidentStore'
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

  const statusFor = (id: GameModeId): string | null => {
    if (id === 'agent' && agentProfile) {
      return `${agentProfile.agencyName} · ${getAgentRank(agentPrestige).name}`
    }
    if (id === 'president' && presidentProfile) {
      const div = DIVISIONS.find((d) => d.id === division)
      if (presidentOver) return `${presidentProfile.clubName} · gestão encerrada`
      return `${presidentProfile.clubName} · ${div?.short ?? ''} · Temporada ${season}`
    }
    return null
  }

  const handleSelect = (id: GameModeId) => {
    const mode = getModeById(id)
    if (mode.availability === 'locked') openPreview(id)
    else goTo(id)
  }

  return (
    <div className="mx-auto flex min-h-dvh max-w-5xl flex-col px-4 pt-10 pb-8 sm:pt-16">
      <header className="animate-fade-up text-center">
        <div className="mx-auto mb-4 inline-flex items-center gap-2 rounded-full border border-gold/30 bg-gold/10 px-3 py-1 text-[11px] font-semibold tracking-widest text-gold uppercase">
          <Trophy size={12} aria-hidden="true" /> Área VIP · Acesso restrito
        </div>
        <h1 className="font-display text-6xl leading-[0.9] tracking-wide sm:text-8xl">
          BASTIDORES <span className="text-money">FC</span>
        </h1>
        <p className="mx-auto mt-3 max-w-md text-sm text-muted sm:text-base">
          O que acontece longe das câmeras decide o campeonato. Escolha de que lado do poder você vai jogar.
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

      <div className="mt-6 space-y-4">
        <Achievements />
        <SaveControls />
      </div>

      <footer className="mt-6 text-center text-[11px] text-muted">
        Jogo de ficção. Clubes, atletas e situações são inventados. Progresso salvo neste navegador.
      </footer>

      <LockedPreviewModal mode={previewModeId ? getModeById(previewModeId) : null} onClose={closePreview} />
    </div>
  )
}
