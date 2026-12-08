import { lazy, Suspense, useEffect } from 'react'
import { Hub } from './components/hub/Hub'
import { NegotiationModal } from './components/shared/NegotiationModal'
import { Toaster } from './components/shared/Toaster'
import { FloatingNumbers } from './components/ui/FloatingNumbers'
import { NewspaperModal } from './components/ui/NewspaperModal'
import { getModeById } from './data/shared/modes'
import { startGameEvents } from './lib/gameEvents'
import { useSharedStore } from './stores/sharedStore'

// Cada modo vira um pacote separado, carregado só quando o jogador entra nele.
const AgentMode = lazy(() => import('./components/agent/AgentMode').then((m) => ({ default: m.AgentMode })))
const PresidentMode = lazy(() => import('./components/president/PresidentMode').then((m) => ({ default: m.PresidentMode })))

function ModeLoading() {
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center gap-3 text-sm text-muted" role="status">
      <span className="animate-live-pulse h-2.5 w-2.5 rounded-full bg-crisis" aria-hidden="true" />
      <span className="font-display text-lg tracking-[0.2em]">Entrando nos bastidores…</span>
    </div>
  )
}

export default function App() {
  const screen = useSharedStore((s) => s.screen)
  const goTo = useSharedStore((s) => s.goTo)

  useEffect(() => startGameEvents(), [])

  useEffect(() => {
    if (screen !== 'hub' && getModeById(screen).availability === 'locked') goTo('hub')
    window.scrollTo({ top: 0 })
  }, [screen, goTo])

  return (
    <>
      <Suspense fallback={<ModeLoading />}>
        {screen === 'agent' ? <AgentMode /> : screen === 'president' ? <PresidentMode /> : <Hub />}
      </Suspense>
      <NegotiationModal />
      <Toaster />
      <NewspaperModal />
      <FloatingNumbers />
    </>
  )
}
