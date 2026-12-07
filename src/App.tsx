import { lazy, Suspense, useEffect } from 'react'
import { Hub } from './components/hub/Hub'
import { NegotiationModal } from './components/shared/NegotiationModal'
import { Toaster } from './components/shared/Toaster'
import { getModeById } from './data/shared/modes'
import { startGameEvents } from './lib/gameEvents'
import { useSharedStore } from './stores/sharedStore'

// Cada modo vira um pacote separado, carregado só quando o jogador entra nele.
const AgentMode = lazy(() => import('./components/agent/AgentMode').then((m) => ({ default: m.AgentMode })))
const PresidentMode = lazy(() => import('./components/president/PresidentMode').then((m) => ({ default: m.PresidentMode })))

function ModeLoading() {
  return (
    <div className="flex min-h-dvh items-center justify-center text-sm text-muted" role="status">
      Entrando nos bastidores…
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
    </>
  )
}
