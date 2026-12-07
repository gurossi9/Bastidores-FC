import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import type { GameModeId, Screen } from '../types/game'

export interface SharedPersistedState {
  screen: Screen
  soundEnabled: boolean
  volume: number
  lastPlayed: Partial<Record<GameModeId, number>>
  achievements: Record<string, number>
}

interface SharedState extends SharedPersistedState {
  previewModeId: GameModeId | null
  goTo: (screen: Screen) => void
  openPreview: (id: GameModeId) => void
  closePreview: () => void
  toggleSound: () => void
  setVolume: (volume: number) => void
  unlockAchievement: (id: string) => boolean
  hydrateShared: (data: SharedPersistedState) => void
}

export const SHARED_DEFAULTS: SharedPersistedState = {
  screen: 'hub',
  soundEnabled: true,
  volume: 0.5,
  lastPlayed: {},
  achievements: {},
}

export const useSharedStore = create<SharedState>()(
  persist(
    (set, get) => ({
      ...SHARED_DEFAULTS,
      previewModeId: null,
      goTo: (screen) =>
        set((state) => ({
          screen,
          previewModeId: null,
          lastPlayed: screen === 'hub' ? state.lastPlayed : { ...state.lastPlayed, [screen]: Date.now() },
        })),
      openPreview: (id) => set({ previewModeId: id }),
      closePreview: () => set({ previewModeId: null }),
      toggleSound: () => set((state) => ({ soundEnabled: !state.soundEnabled })),
      setVolume: (volume) => set({ volume: Math.min(1, Math.max(0, volume)) }),
      unlockAchievement: (id) => {
        if (get().achievements[id]) return false
        set((state) => ({ achievements: { ...state.achievements, [id]: Date.now() } }))
        return true
      },
      hydrateShared: (data) => set({ ...SHARED_DEFAULTS, ...data, previewModeId: null }),
    }),
    {
      name: 'bastidores-fc:shared',
      version: 2,
      storage: createJSONStorage(() => localStorage),
      migrate: (persisted) => ({ ...SHARED_DEFAULTS, ...((persisted ?? {}) as Partial<SharedPersistedState>) }) as SharedState,
      partialize: (state): SharedPersistedState => ({
        screen: state.screen,
        soundEnabled: state.soundEnabled,
        volume: state.volume,
        lastPlayed: state.lastPlayed,
        achievements: state.achievements,
      }),
    },
  ),
)
