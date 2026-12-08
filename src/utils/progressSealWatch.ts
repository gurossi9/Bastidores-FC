import { useAgentStore } from '../stores/agentStore'
import { usePhoneStore } from '../stores/phoneStore'
import { usePlayerCareerStore } from '../stores/playerCareerStore'
import { usePresidentStore } from '../stores/presidentStore'
import { useSharedStore } from '../stores/sharedStore'
import { useTutorialStore } from '../stores/tutorialStore'
import { useUltrasStore } from '../stores/ultrasStore'
import { resealProgress } from './progressSeal'

/**
 * Regrava o selo do progresso logo depois de cada gravação das stores. O `persist` do Zustand grava
 * o LocalStorage de forma síncrona logo após avisar os ouvintes, então uma microtarefa já enxerga o
 * valor novo. Várias mudanças na mesma volta do laço geram um único selo.
 */
export const startProgressSealWatch = (): (() => void) => {
  let queued = false
  const schedule = () => {
    if (queued) return
    queued = true
    queueMicrotask(() => {
      queued = false
      resealProgress()
    })
  }
  resealProgress()
  const unsubs = [useSharedStore.subscribe(schedule), useAgentStore.subscribe(schedule), usePresidentStore.subscribe(schedule), usePlayerCareerStore.subscribe(schedule), usePhoneStore.subscribe(schedule), useUltrasStore.subscribe(schedule), useTutorialStore.subscribe(schedule)]
  return () => unsubs.forEach((u) => u())
}
