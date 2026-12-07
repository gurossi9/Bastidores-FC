import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import type { GameModeId, Screen } from '../types/game'

export interface SharedPersistedState {
  screen: Screen
  soundEnabled: boolean
  volume: number
  lastPlayed: Partial<Record<GameModeId, number>>
}

interface SharedState extends SharedPersistedState {
  previewModeId: GameModeId | null
  goTo: (screen: Screen) => void
  openPreview: (id: GameModeId) => void
  closePreview: () => void
  toggleSound: () => void
  setVolume: (volume: number) => void
  hydrateShared: (data: SharedPersistedState) => void
}

export const SHARED_DEFAULTS: SharedPersistedState = {
  screen: 'hub',
  soundEnabled: true,
  volume: 0.6,
  lastPlayed: {},
}

export const useSharedStore = create<SharedState>()(
  persist(
    (set) => ({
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
      hydrateShared: (data) => set({ ...SHARED_DEFAULTS, ...data, previewModeId: null }),
    }),
    {
      name: 'bastidores-fc:shared',
      version: 1,
      storage: createJSONStorage(() => localStorage),
      partialize: (state): SharedPersistedState => ({
        screen: state.screen,
        soundEnabled: state.soundEnabled,
        volume: state.volume,
        lastPlayed: state.lastPlayed,
      }),
    },
  ),
)
