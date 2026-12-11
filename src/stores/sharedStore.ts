import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import { safeScreen } from '../data/shared/modes'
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

let screenNeedsRewrite = false

export const useSharedStore = create<SharedState>()(
  persist(
    (set, get) => ({
      ...SHARED_DEFAULTS,
      previewModeId: null,
      // Modo bloqueado nunca vira tela: quem pedir um volta ao Hub (cobre chamadas por código ou console).
      goTo: (requested) => {
        const screen = safeScreen(requested)
        set((state) => ({
          screen,
          previewModeId: null,
          lastPlayed: screen === 'hub' ? state.lastPlayed : { ...state.lastPlayed, [screen]: Date.now() },
        }))
      },
      openPreview: (id) => set({ previewModeId: id }),
      closePreview: () => set({ previewModeId: null }),
      toggleSound: () => set((state) => ({ soundEnabled: !state.soundEnabled })),
      setVolume: (volume) => set({ volume: Math.min(1, Math.max(0, volume)) }),
      unlockAchievement: (id) => {
        if (get().achievements[id]) return false
        set((state) => ({ achievements: { ...state.achievements, [id]: Date.now() } }))
        return true
      },
      hydrateShared: (data) => set({ ...SHARED_DEFAULTS, ...data, screen: safeScreen(data.screen), previewModeId: null }),
    }),
    {
      name: 'bastidores-fc:shared',
      version: 2,
      storage: createJSONStorage(() => localStorage),
      migrate: (persisted) => {
        const data = { ...SHARED_DEFAULTS, ...((persisted ?? {}) as Partial<SharedPersistedState>) }
        return { ...data, screen: safeScreen(data.screen) } as SharedState
      },
      // Toda leitura do LocalStorage passa por aqui: uma tela editada à mão para um modo bloqueado vira Hub.
      merge: (persisted, current) => {
        const data = (persisted ?? {}) as Partial<SharedPersistedState>
        const screen = safeScreen(data.screen)
        if (data.screen !== undefined && data.screen !== screen) screenNeedsRewrite = true
        return { ...current, ...data, screen }
      },
      // Grava de volta a tela corrigida (a leitura acontece durante o create, então espera a store existir).
      onRehydrateStorage: () => () => {
        if (!screenNeedsRewrite) return
        screenNeedsRewrite = false
        queueMicrotask(() => useSharedStore.getState().goTo('hub'))
      },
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
