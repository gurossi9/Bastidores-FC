import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import { AGENT_STARTING_ATTRIBUTES, AGENT_STARTING_RESOURCES } from '../data/agent/ranks'
import type { AgentAttributes, AgentProfile, AgentResources } from '../types/agent'

export interface AgentPersistedState {
  profile: AgentProfile | null
  resources: AgentResources
  attributes: AgentAttributes
}

interface AgentState extends AgentPersistedState {
  startCareer: (agentName: string, agencyName: string) => void
  resetCareer: () => void
  hydrateAgent: (data: AgentPersistedState) => void
}

export const AGENT_DEFAULTS: AgentPersistedState = {
  profile: null,
  resources: { ...AGENT_STARTING_RESOURCES },
  attributes: { ...AGENT_STARTING_ATTRIBUTES },
}

export const useAgentStore = create<AgentState>()(
  persist(
    (set) => ({
      ...AGENT_DEFAULTS,
      startCareer: (agentName, agencyName) =>
        set({
          profile: {
            agentName: agentName.trim(),
            agencyName: agencyName.trim(),
            startedAt: Date.now(),
          },
          resources: { ...AGENT_STARTING_RESOURCES },
          attributes: { ...AGENT_STARTING_ATTRIBUTES },
        }),
      resetCareer: () =>
        set({
          profile: null,
          resources: { ...AGENT_STARTING_RESOURCES },
          attributes: { ...AGENT_STARTING_ATTRIBUTES },
        }),
      hydrateAgent: (data) =>
        set({
          profile: data.profile,
          resources: { ...AGENT_STARTING_RESOURCES, ...data.resources },
          attributes: { ...AGENT_STARTING_ATTRIBUTES, ...data.attributes },
        }),
    }),
    {
      name: 'bastidores-fc:agent',
      version: 1,
      storage: createJSONStorage(() => localStorage),
      partialize: (state): AgentPersistedState => ({
        profile: state.profile,
        resources: state.resources,
        attributes: state.attributes,
      }),
    },
  ),
)
