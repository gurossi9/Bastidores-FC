import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import { PRESIDENT_STARTING_RESOURCES } from '../data/president/divisions'
import type { ClubColors, DivisionId, PresidentProfile, PresidentResources } from '../types/president'

export interface PresidentPersistedState {
  profile: PresidentProfile | null
  resources: PresidentResources
  division: DivisionId
  season: number
}

interface PresidentState extends PresidentPersistedState {
  startCareer: (input: { presidentName: string; clubName: string; clubShort: string; colors: ClubColors }) => void
  resetCareer: () => void
  hydratePresident: (data: PresidentPersistedState) => void
}

export const PRESIDENT_DEFAULTS: PresidentPersistedState = {
  profile: null,
  resources: { ...PRESIDENT_STARTING_RESOURCES },
  division: 'serie-d',
  season: 1,
}

export const usePresidentStore = create<PresidentState>()(
  persist(
    (set) => ({
      ...PRESIDENT_DEFAULTS,
      startCareer: ({ presidentName, clubName, clubShort, colors }) =>
        set({
          profile: {
            presidentName: presidentName.trim(),
            clubName: clubName.trim(),
            clubShort: clubShort.trim().toUpperCase().slice(0, 3),
            colors,
            startedAt: Date.now(),
          },
          resources: { ...PRESIDENT_STARTING_RESOURCES },
          division: 'serie-d',
          season: 1,
        }),
      resetCareer: () => set({ ...PRESIDENT_DEFAULTS, resources: { ...PRESIDENT_STARTING_RESOURCES } }),
      hydratePresident: (data) =>
        set({
          profile: data.profile,
          resources: { ...PRESIDENT_STARTING_RESOURCES, ...data.resources },
          division: data.division,
          season: data.season,
        }),
    }),
    {
      name: 'bastidores-fc:president',
      version: 1,
      storage: createJSONStorage(() => localStorage),
      partialize: (state): PresidentPersistedState => ({
        profile: state.profile,
        resources: state.resources,
        division: state.division,
        season: state.season,
      }),
    },
  ),
)
