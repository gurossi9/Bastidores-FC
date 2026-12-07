import { useEffect } from 'react'
import { AgentMode } from './components/agent/AgentMode'
import { Hub } from './components/hub/Hub'
import { Toaster } from './components/shared/Toaster'
import { PresidentMode } from './components/president/PresidentMode'
import { getModeById } from './data/shared/modes'
import { startGameEvents } from './lib/gameEvents'
import { useSharedStore } from './stores/sharedStore'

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
      {screen === 'agent' ? <AgentMode /> : screen === 'president' ? <PresidentMode /> : <Hub />}
      <Toaster />
    </>
  )
}
