import { useEffect } from 'react'
import { TOURS } from '../../data/tutorial/tours'
import { useTutorialStore } from '../../stores/tutorialStore'
import type { TourId } from '../../types/tutorial'

/**
 * Liga um modo ao tutorial: inicia o tour na primeira vez que a carreira abre e mantém a aba do modo
 * alinhada com o passo atual.
 */
export function useTutorialTour(tour: TourId, setTab: (tab: string) => void, enabled = true): void {
  const completed = useTutorialStore((s) => (tour === 'agent' ? s.hasCompletedAgentTutorial : s.hasCompletedPresidentTutorial))
  const activeTour = useTutorialStore((s) => s.activeTour)
  const step = useTutorialStore((s) => s.currentStep)
  const startTour = useTutorialStore((s) => s.startTour)

  useEffect(() => {
    if (!enabled || completed || activeTour !== null) return
    const t = window.setTimeout(() => startTour(tour), 900)
    return () => window.clearTimeout(t)
  }, [enabled, completed, activeTour, startTour, tour])

  useEffect(() => {
    if (activeTour !== tour) return
    const tab = TOURS[tour][step]?.tab
    if (tab) setTab(tab)
  }, [activeTour, step, tour, setTab])
}
