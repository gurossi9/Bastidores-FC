import { getAgentRank } from '../data/agent/ranks'
import { getDivision } from '../data/president/divisions'
import { AGENT_DEFAULTS, selectAgentPersisted, useAgentStore, type AgentPersistedState } from '../stores/agentStore'
import {
  PRESIDENT_DEFAULTS,
  selectPresidentPersisted,
  usePresidentStore,
  type PresidentPersistedState,
} from '../stores/presidentStore'
import { SHARED_DEFAULTS, useSharedStore, type SharedPersistedState } from '../stores/sharedStore'
import type { SaveFile } from '../types/game'

export const SAVE_VERSION = 2
export const SLOT_COUNT = 3
const slotKey = (slot: number) => `bastidores-fc:slot:${slot}`

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

export const buildSaveFile = (): SaveFile => {
  const shared = useSharedStore.getState()
  const sharedData: SharedPersistedState = {
    screen: shared.screen,
    soundEnabled: shared.soundEnabled,
    volume: shared.volume,
    lastPlayed: shared.lastPlayed,
    achievements: shared.achievements,
  }
  return {
    game: 'bastidores-fc',
    version: SAVE_VERSION,
    exportedAt: new Date().toISOString(),
    shared: sharedData,
    agent: selectAgentPersisted(useAgentStore.getState()),
    president: selectPresidentPersisted(usePresidentStore.getState()),
  }
}

export const describeSave = (save: SaveFile): string => {
  const parts: string[] = []
  const agent = isRecord(save.agent) ? (save.agent as unknown as AgentPersistedState) : null
  const president = isRecord(save.president) ? (save.president as unknown as PresidentPersistedState) : null
  if (agent?.profile) parts.push(`${agent.profile.agencyName} (${getAgentRank(agent.resources?.prestige ?? 0).name})`)
  if (president?.profile) {
    let div = ''
    try {
      div = getDivision(president.division).short
    } catch {
      div = ''
    }
    parts.push(`${president.profile.clubName}${div ? ` (${div}, T${president.season})` : ''}`)
  }
  return parts.length ? parts.join(' · ') : 'Sem carreiras iniciadas'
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

const applySave = (parsed: unknown): ImportResult => {
  if (!isRecord(parsed) || parsed.game !== 'bastidores-fc') {
    return { ok: false, error: 'Este arquivo não é um save do Bastidores FC.' }
  }
  if (typeof parsed.version !== 'number' || parsed.version > SAVE_VERSION) {
    return { ok: false, error: 'Versão de save incompatível com esta versão do jogo.' }
  }
  const shared = isRecord(parsed.shared) ? parsed.shared : {}
  const agent = isRecord(parsed.agent) ? parsed.agent : {}
  const president = isRecord(parsed.president) ? parsed.president : {}
  const presidentData = { ...PRESIDENT_DEFAULTS, ...president } as PresidentPersistedState
  // Saves da v1 não tinham calendário: a gestão do presidente precisa recomeçar.
  if (!Array.isArray(presidentData.fixtures) || presidentData.fixtures.length === 0) presidentData.profile = null

  useSharedStore.getState().hydrateShared({ ...SHARED_DEFAULTS, ...shared, screen: 'hub' } as SharedPersistedState)
  useAgentStore.getState().hydrateAgent({ ...AGENT_DEFAULTS, ...agent } as AgentPersistedState)
  usePresidentStore.getState().hydratePresident(presidentData)
  return { ok: true }
}

export const applySaveJson = (raw: string): ImportResult => {
  let parsed: unknown
  try {
    parsed = JSON.parse(raw)
  } catch {
    return { ok: false, error: 'O arquivo não é um JSON válido.' }
  }
  return applySave(parsed)
}

export interface SlotInfo {
  slot: number
  savedAt: string | null
  summary: string
}

export const listSlots = (): SlotInfo[] =>
  Array.from({ length: SLOT_COUNT }, (_, i) => {
    const slot = i + 1
    try {
      const raw = localStorage.getItem(slotKey(slot))
      if (!raw) return { slot, savedAt: null, summary: 'Vazio' }
      const save = JSON.parse(raw) as SaveFile
      return { slot, savedAt: save.exportedAt, summary: describeSave(save) }
    } catch {
      return { slot, savedAt: null, summary: 'Slot corrompido' }
    }
  })

export const saveToSlot = (slot: number): ImportResult => {
  try {
    localStorage.setItem(slotKey(slot), JSON.stringify(buildSaveFile()))
    return { ok: true }
  } catch {
    return { ok: false, error: 'Sem espaço no navegador para salvar.' }
  }
}

export const loadFromSlot = (slot: number): ImportResult => {
  const raw = localStorage.getItem(slotKey(slot))
  if (!raw) return { ok: false, error: 'Slot vazio.' }
  return applySaveJson(raw)
}

export const deleteSlot = (slot: number): void => localStorage.removeItem(slotKey(slot))

export const resetAllProgress = (): void => {
  useAgentStore.getState().resetCareer()
  usePresidentStore.getState().resetCareer()
  useSharedStore.getState().hydrateShared({ ...SHARED_DEFAULTS })
}
