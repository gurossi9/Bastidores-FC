import { AGENT_DEFAULTS, useAgentStore, type AgentPersistedState } from '../stores/agentStore'
import { PRESIDENT_DEFAULTS, usePresidentStore, type PresidentPersistedState } from '../stores/presidentStore'
import { SHARED_DEFAULTS, useSharedStore, type SharedPersistedState } from '../stores/sharedStore'
import type { SaveFile } from '../types/game'

export const SAVE_VERSION = 1

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

export const buildSaveFile = (): SaveFile => {
  const shared = useSharedStore.getState()
  const agent = useAgentStore.getState()
  const president = usePresidentStore.getState()

  const sharedData: SharedPersistedState = {
    screen: shared.screen,
    soundEnabled: shared.soundEnabled,
    volume: shared.volume,
    lastPlayed: shared.lastPlayed,
  }
  const agentData: AgentPersistedState = {
    profile: agent.profile,
    resources: agent.resources,
    attributes: agent.attributes,
  }
  const presidentData: PresidentPersistedState = {
    profile: president.profile,
    resources: president.resources,
    division: president.division,
    season: president.season,
  }

  return {
    game: 'bastidores-fc',
    version: SAVE_VERSION,
    exportedAt: new Date().toISOString(),
    shared: sharedData,
    agent: agentData,
    president: presidentData,
  }
}

export const downloadSaveFile = (): void => {
  const save = buildSaveFile()
  const blob = new Blob([JSON.stringify(save, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const stamp = save.exportedAt.slice(0, 19).replace(/[:T]/g, '-')
  const link = document.createElement('a')
  link.href = url
  link.download = `bastidores-fc-save-${stamp}.json`
  document.body.appendChild(link)
  link.click()
  link.remove()
  URL.revokeObjectURL(url)
}

export type ImportResult = { ok: true } | { ok: false; error: string }

export const applySaveJson = (raw: string): ImportResult => {
  let parsed: unknown
  try {
    parsed = JSON.parse(raw)
  } catch {
    return { ok: false, error: 'O arquivo não é um JSON válido.' }
  }
  if (!isRecord(parsed) || parsed.game !== 'bastidores-fc') {
    return { ok: false, error: 'Este arquivo não é um save do Bastidores FC.' }
  }
  if (typeof parsed.version !== 'number' || parsed.version > SAVE_VERSION) {
    return { ok: false, error: 'Versão de save incompatível com esta versão do jogo.' }
  }

  const shared = isRecord(parsed.shared) ? parsed.shared : {}
  const agent = isRecord(parsed.agent) ? parsed.agent : {}
  const president = isRecord(parsed.president) ? parsed.president : {}

  useSharedStore.getState().hydrateShared({ ...SHARED_DEFAULTS, ...shared, screen: 'hub' } as SharedPersistedState)
  useAgentStore.getState().hydrateAgent({ ...AGENT_DEFAULTS, ...agent } as AgentPersistedState)
  usePresidentStore.getState().hydratePresident({ ...PRESIDENT_DEFAULTS, ...president } as PresidentPersistedState)
  return { ok: true }
}

export const resetAllProgress = (): void => {
  useAgentStore.getState().resetCareer()
  usePresidentStore.getState().resetCareer()
  useSharedStore.getState().hydrateShared({ ...SHARED_DEFAULTS })
}
