import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import { TOURS } from '../data/tutorial/tours'
import { grantTutorialBonus } from '../lib/tutorialBonus'
import type { TourId, TutorialPersistedState } from '../types/tutorial'
import { TOUR_BONUS } from '../data/tutorial/tours'
import { useToastStore } from './toastStore'

export const TUTORIAL_VERSION = 1
const STORAGE_KEY = 'bastidores-fc:tutorial'

/**
 * Quem já tinha carreira antes do tutorial existir não precisa do tour: sem registro do tutorial no
 * navegador, o modo com carreira iniciada nasce como "concluído" (o bônus continua disponível em "Rever").
 */
const hadCareer = (key: string): boolean => {
  try {
    const raw = localStorage.getItem(key)
    if (!raw) return false
    const parsed = JSON.parse(raw) as { state?: { profile?: unknown } } | null
    return Boolean(parsed?.state?.profile)
  } catch {
    return false
  }
}

const initialDefaults = (): TutorialPersistedState => {
  let hasStored = true
  try {
    hasStored = localStorage.getItem(STORAGE_KEY) !== null
  } catch {
    hasStored = true
  }
  return {
    version: TUTORIAL_VERSION,
    hasCompletedAgentTutorial: !hasStored && hadCareer('bastidores-fc:agent'),
    hasCompletedPresidentTutorial: !hasStored && hadCareer('bastidores-fc:president'),
    agentBonusClaimed: false,
    presidentBonusClaimed: false,
  }
}

export const TUTORIAL_DEFAULTS: TutorialPersistedState = {
  version: TUTORIAL_VERSION,
  hasCompletedAgentTutorial: false,
  hasCompletedPresidentTutorial: false,
  agentBonusClaimed: false,
  presidentBonusClaimed: false,
}

const bool = (v: unknown): boolean => v === true

/** Lê qualquer valor (save antigo, JSON editado) e devolve um estado válido. */
export const normalizeTutorial = (raw: unknown): TutorialPersistedState => {
  const r = typeof raw === 'object' && raw !== null ? (raw as Record<string, unknown>) : {}
  return {
    version: TUTORIAL_VERSION,
    hasCompletedAgentTutorial: bool(r.hasCompletedAgentTutorial),
    hasCompletedPresidentTutorial: bool(r.hasCompletedPresidentTutorial),
    agentBonusClaimed: bool(r.agentBonusClaimed),
    presidentBonusClaimed: bool(r.presidentBonusClaimed),
  }
}

export const selectTutorialPersisted = (s: TutorialPersistedState): TutorialPersistedState => ({
  version: TUTORIAL_VERSION,
  hasCompletedAgentTutorial: s.hasCompletedAgentTutorial,
  hasCompletedPresidentTutorial: s.hasCompletedPresidentTutorial,
  agentBonusClaimed: s.agentBonusClaimed,
  presidentBonusClaimed: s.presidentBonusClaimed,
})

interface TutorialState extends TutorialPersistedState {
  activeTour: TourId | null
  currentStep: number
  isHelpModalOpen: boolean
  startTour: (tour: TourId) => void
  nextStep: () => void
  prevStep: () => void
  /** Pula o tour: conta como visto, sem bônus. */
  skipTour: () => void
  /** Encerra o tour sem marcar nada (jogador saiu do modo). */
  cancelTour: () => void
  /** Conclui o tour e entrega o bônus uma única vez. */
  finishTour: () => void
  openHelp: () => void
  closeHelp: () => void
  hydrateTutorial: (data: unknown) => void
  resetTutorial: () => void
}

const completedKey = (tour: TourId) => (tour === 'agent' ? 'hasCompletedAgentTutorial' : 'hasCompletedPresidentTutorial')
const claimedKey = (tour: TourId) => (tour === 'agent' ? 'agentBonusClaimed' : 'presidentBonusClaimed')

export const useTutorialStore = create<TutorialState>()(
  persist(
    (set, get) => ({
      ...initialDefaults(),
      activeTour: null,
      currentStep: 0,
      isHelpModalOpen: false,
      startTour: (tour) => set({ activeTour: tour, currentStep: 0, isHelpModalOpen: false }),
      nextStep: () => {
        const { activeTour, currentStep } = get()
        if (!activeTour) return
        if (currentStep >= TOURS[activeTour].length - 1) get().finishTour()
        else set({ currentStep: currentStep + 1 })
      },
      prevStep: () => set((s) => ({ currentStep: Math.max(0, s.currentStep - 1) })),
      skipTour: () => {
        const { activeTour } = get()
        if (!activeTour) return
        set({ [completedKey(activeTour)]: true, activeTour: null, currentStep: 0 } as Partial<TutorialState>)
      },
      cancelTour: () => set({ activeTour: null, currentStep: 0 }),
      finishTour: () => {
        const { activeTour } = get()
        if (!activeTour) return
        const already = get()[claimedKey(activeTour)]
        const granted = !already && grantTutorialBonus(activeTour)
        set({
          [completedKey(activeTour)]: true,
          [claimedKey(activeTour)]: already || granted,
          activeTour: null,
          currentStep: 0,
        } as Partial<TutorialState>)
        if (granted) {
          const bonus = TOUR_BONUS[activeTour]
          useToastStore.getState().push({ kind: 'success', title: bonus.label, message: bonus.description })
        }
      },
      openHelp: () => set({ isHelpModalOpen: true }),
      closeHelp: () => set({ isHelpModalOpen: false }),
      hydrateTutorial: (data) => set({ ...normalizeTutorial(data), activeTour: null, currentStep: 0 }),
      resetTutorial: () => set({ ...TUTORIAL_DEFAULTS, activeTour: null, currentStep: 0, isHelpModalOpen: false }),
    }),
    {
      name: STORAGE_KEY,
      version: TUTORIAL_VERSION,
      storage: createJSONStorage(() => localStorage),
      migrate: (persisted) => normalizeTutorial(persisted) as TutorialState,
      partialize: (s): TutorialPersistedState => selectTutorialPersisted(s),
    },
  ),
)
