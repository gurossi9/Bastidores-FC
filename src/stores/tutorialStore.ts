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
    hasCompletedPlayerTutorial: hadCareer('bastidores-fc:player'),
    hasCompletedUltrasTutorial: hadCareer('bastidores-fc:ultras'),
    agentBonusClaimed: false,
    presidentBonusClaimed: false,
  }
}

export const TUTORIAL_DEFAULTS: TutorialPersistedState = {
  version: TUTORIAL_VERSION,
  hasCompletedAgentTutorial: false,
  hasCompletedPresidentTutorial: false,
  hasCompletedPlayerTutorial: false,
  hasCompletedUltrasTutorial: false,
  agentBonusClaimed: false,
  presidentBonusClaimed: false,
}

const bool = (v: unknown): boolean => v === true

/**
 * Lê qualquer valor (save antigo, JSON editado) e devolve um estado válido. Os tours dos Modos 3 e 4
 * são posteriores aos saves antigos: sem o campo, vale `legacy` (carreira já iniciada = tour visto).
 */
export const normalizeTutorial = (raw: unknown, legacy?: { player?: boolean; ultras?: boolean }): TutorialPersistedState => {
  const r = typeof raw === 'object' && raw !== null ? (raw as Record<string, unknown>) : {}
  return {
    version: TUTORIAL_VERSION,
    hasCompletedAgentTutorial: bool(r.hasCompletedAgentTutorial),
    hasCompletedPresidentTutorial: bool(r.hasCompletedPresidentTutorial),
    hasCompletedPlayerTutorial: typeof r.hasCompletedPlayerTutorial === 'boolean' ? r.hasCompletedPlayerTutorial : Boolean(legacy?.player),
    hasCompletedUltrasTutorial: typeof r.hasCompletedUltrasTutorial === 'boolean' ? r.hasCompletedUltrasTutorial : Boolean(legacy?.ultras),
    agentBonusClaimed: bool(r.agentBonusClaimed),
    presidentBonusClaimed: bool(r.presidentBonusClaimed),
  }
}

export const selectTutorialPersisted = (s: TutorialPersistedState): TutorialPersistedState => ({
  version: TUTORIAL_VERSION,
  hasCompletedAgentTutorial: s.hasCompletedAgentTutorial,
  hasCompletedPresidentTutorial: s.hasCompletedPresidentTutorial,
  hasCompletedPlayerTutorial: s.hasCompletedPlayerTutorial,
  hasCompletedUltrasTutorial: s.hasCompletedUltrasTutorial,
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

export const COMPLETED_KEY = {
  agent: 'hasCompletedAgentTutorial',
  president: 'hasCompletedPresidentTutorial',
  player: 'hasCompletedPlayerTutorial',
  ultras: 'hasCompletedUltrasTutorial',
} as const satisfies Record<TourId, keyof TutorialPersistedState>
const completedKey = (tour: TourId) => COMPLETED_KEY[tour]
/** Só os Modos 1 e 2 têm bônus de tour. */
const claimedKey = (tour: TourId): 'agentBonusClaimed' | 'presidentBonusClaimed' | null =>
  tour === 'agent' ? 'agentBonusClaimed' : tour === 'president' ? 'presidentBonusClaimed' : null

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
        const claimed = claimedKey(activeTour)
        const bonus = TOUR_BONUS[activeTour]
        const already = claimed ? get()[claimed] : true
        const granted = !already && Boolean(bonus) && grantTutorialBonus(activeTour)
        const patch: Partial<TutorialState> = { [completedKey(activeTour)]: true, activeTour: null, currentStep: 0 }
        if (claimed) patch[claimed] = already || granted
        set(patch)
        if (granted && bonus) {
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
      migrate: (persisted) => normalizeTutorial(persisted, { player: hadCareer('bastidores-fc:player'), ultras: hadCareer('bastidores-fc:ultras') }) as TutorialState,
      partialize: (s): TutorialPersistedState => selectTutorialPersisted(s),
    },
  ),
)
