import { lazy, Suspense, useEffect } from 'react'
import { AuthModal } from './components/auth/AuthModal'
import { SyncConflictModal } from './components/auth/SyncConflictModal'
import { Hub } from './components/hub/Hub'
import { LegalFooter } from './components/legal/LegalFooter'
import { LegalModal } from './components/legal/LegalModal'
import { NegotiationModal } from './components/shared/NegotiationModal'
import { Toaster } from './components/shared/Toaster'
import { FloatingNumbers } from './components/ui/FloatingNumbers'
import { QuickGuideModal } from './components/tutorial/QuickGuideModal'
import { TutorialOverlay } from './components/tutorial/TutorialOverlay'
import { NewspaperModal } from './components/ui/NewspaperModal'
import { safeScreen } from './data/shared/modes'
import { startGameEvents } from './lib/gameEvents'
import { signLegacySlots } from './lib/saveSystem'
import { useAuthStore } from './stores/authStore'
import { useSharedStore } from './stores/sharedStore'
import { startProgressSealWatch } from './utils/progressSealWatch'

// Cada modo vira um pacote separado, carregado só quando o jogador entra nele.
const AgentMode = lazy(() => import('./components/agent/AgentMode').then((m) => ({ default: m.AgentMode })))
const PlayerCareerMode = lazy(() => import('./components/player/PlayerCareerMode').then((m) => ({ default: m.PlayerCareerMode })))
const PhoneHost = lazy(() => import('./components/phone/PhoneHost').then((m) => ({ default: m.PhoneHost })))
const UltrasMode = lazy(() => import('./components/ultras/UltrasMode').then((m) => ({ default: m.UltrasMode })))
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
  const storedScreen = useSharedStore((s) => s.screen)
  const goTo = useSharedStore((s) => s.goTo)
  // Trava síncrona: um modo bloqueado nunca chega a montar (nem por um quadro), seja qual for o estado salvo.
  const screen = safeScreen(storedScreen)

  useEffect(() => startGameEvents(), [])
  useEffect(() => startProgressSealWatch(), [])
  useEffect(() => {
    let cancelled = false
    let stop: (() => void) | undefined
    void signLegacySlots().then(() => {
      if (!cancelled) stop = useAuthStore.getState().init()
    })
    return () => {
      cancelled = true
      stop?.()
    }
  }, [])

  // Corrige também o valor guardado, para a tela bloqueada não voltar no próximo carregamento.
  useEffect(() => {
    if (storedScreen !== screen) goTo('hub')
  }, [storedScreen, screen, goTo])

  useEffect(() => {
    window.scrollTo({ top: 0 })
  }, [screen])

  return (
    <>
      <Suspense fallback={<ModeLoading />}>
        {screen === 'agent' ? <AgentMode /> : screen === 'president' ? <PresidentMode /> : screen === 'player' ? <PlayerCareerMode /> : screen === 'fans' ? <UltrasMode /> : <Hub />}
      </Suspense>
      <LegalFooter className={screen === 'hub' ? 'pb-8' : 'pb-28 sm:pb-10 lg:pl-64'} />
      <Suspense fallback={null}>
        <PhoneHost />
      </Suspense>
      <NegotiationModal />
      <Toaster />
      <NewspaperModal />
      <FloatingNumbers />
      <AuthModal />
      <SyncConflictModal />
      <LegalModal />
      <QuickGuideModal />
      <TutorialOverlay />
    </>
  )
}
