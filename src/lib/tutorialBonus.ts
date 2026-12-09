import { TOUR_BONUS } from '../data/tutorial/tours'
import type { TourId } from '../types/tutorial'
import { effectiveMaxEnergy } from './agentEngine'
import { useAgentStore } from '../stores/agentStore'
import { usePresidentStore } from '../stores/presidentStore'

/** Aplica o bônus do tour na carreira ativa. Devolve `false` se não há carreira para receber. */
export const grantTutorialBonus = (tour: TourId): boolean => {
  const bonus = TOUR_BONUS[tour]
  if (!bonus) return false
  if (tour === 'agent') {
    const s = useAgentStore.getState()
    if (!s.profile) return false
    const max = effectiveMaxEnergy(s.resources, s.items)
    useAgentStore.setState({
      resources: {
        ...s.resources,
        cleanCash: s.resources.cleanCash + (bonus.cash ?? 0),
        energy: Math.min(max, s.resources.energy + (bonus.energy ?? 0)),
      },
    })
    return true
  }
  if (tour !== 'president') return false
  const s = usePresidentStore.getState()
  if (!s.profile || s.gameOver) return false
  usePresidentStore.setState({
    resources: {
      ...s.resources,
      clubVault: s.resources.clubVault + (bonus.vault ?? 0),
      approval: Math.min(100, s.resources.approval + (bonus.approval ?? 0)),
    },
  })
  return true
}
