import { getAgentRank } from '../data/agent/ranks'
import { getDivision } from '../data/president/divisions'
import { AGENT_DEFAULTS, selectAgentPersisted, useAgentStore, type AgentPersistedState } from '../stores/agentStore'
import {
  PRESIDENT_DEFAULTS,
  selectPresidentPersisted,
  usePresidentStore,
  type PresidentPersistedState,
} from '../stores/presidentStore'
import { PLAYER_DEFAULTS, selectPlayerPersisted, usePlayerCareerStore, type PlayerCareerPersistedState } from '../stores/playerCareerStore'
import { getCareerTier } from '../data/playerCareer/tiers'
import { ULTRAS_DEFAULTS, selectUltrasPersisted, useUltrasStore, type UltrasPersistedState } from '../stores/ultrasStore'
import { PHONE_DEFAULTS, selectPhonePersisted, usePhoneStore } from '../stores/phoneStore'
import { normalizeTutorial, selectTutorialPersisted, useTutorialStore } from '../stores/tutorialStore'
import { SHARED_DEFAULTS, useSharedStore, type SharedPersistedState } from '../stores/sharedStore'
import type { SaveFile } from '../types/game'
import { clearTamper, isProgressTampered } from '../utils/progressSeal'
import {
  MAX_IMPORT_CHARS,
  safeJsonParse,
  signSave,
  validateImportedData,
  verifySave,
  type IntegrityStatus,
} from '../utils/saveSecurity'

export const SAVE_VERSION = 2
export const SLOT_COUNT = 3
const slotKey = (slot: number) => `bastidores-fc:slot:${slot}`

/** Avisos de mudança nos slots (a sincronização com a nuvem escuta isso). */
type SlotListener = (slot: number, change: 'saved' | 'deleted') => void
const slotListeners = new Set<SlotListener>()
export const onSlotChange = (listener: SlotListener): (() => void) => {
  slotListeners.add(listener)
  return () => slotListeners.delete(listener)
}
const emitSlot = (slot: number, change: 'saved' | 'deleted') => slotListeners.forEach((l) => l(slot, change))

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
    player: selectPlayerPersisted(usePlayerCareerStore.getState()),
    phone: selectPhonePersisted(usePhoneStore.getState()),
    ultras: selectUltrasPersisted(useUltrasStore.getState()),
    tutorial: selectTutorialPersisted(useTutorialStore.getState()),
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
  const player = isRecord(save.player) ? (save.player as unknown as PlayerCareerPersistedState) : null
  if (player?.profile) {
    let tier = ''
    try {
      tier = getCareerTier(player.tier).short
    } catch {
      tier = ''
    }
    parts.push(`${player.profile.nickname}${tier ? ` (${tier}, ${player.profile.age} anos)` : ''}`)
  }
  const ultras = isRecord(save.ultras) ? (save.ultras as unknown as UltrasPersistedState) : null
  if (ultras?.group) parts.push(`${ultras.group.name} (torcida, T${ultras.season})`)
  return parts.length ? parts.join(' · ') : 'Sem carreiras iniciadas'
}

export const downloadSaveFile = async (): Promise<ImportResult> => {
  if (isProgressTampered()) return { ok: false, error: TAMPERED_PROGRESS_ERROR }
  const save = await signSave(buildSaveFile())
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
  return { ok: true }
}

export type ImportResult = { ok: true; warning?: string } | { ok: false; error: string }

const UNSIGNED_ERROR =
  'Save sem selo de integridade. Desde a versão com cloud save, só são aceitos saves exportados pelo próprio jogo (assinados com SHA-256).'

/** Valida estrutura, limites e selo de um save já convertido de JSON. Não aplica nada. */
export const checkSave = async (parsed: unknown): Promise<{ ok: true; status: IntegrityStatus } | { ok: false; error: string }> => {
  const valid = validateImportedData(parsed)
  if (!valid.ok) return { ok: false, error: `Save recusado: ${valid.error}` }
  if (!isRecord(parsed) || parsed.game !== 'bastidores-fc') return { ok: false, error: 'Este arquivo não é um save do Bastidores FC.' }
  const status = await verifySave(parsed)
  if (status === 'tampered') {
    return { ok: false, error: 'Save adulterado: o selo de integridade não bate com o conteúdo. Saldos e atributos editados à mão não são aceitos.' }
  }
  return { ok: true, status }
}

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
  const player = isRecord(parsed.player) ? parsed.player : {}
  const phone = isRecord(parsed.phone) ? parsed.phone : {}
  const ultras = isRecord(parsed.ultras) ? parsed.ultras : {}
  // Saves anteriores ao tutorial: quem já tem carreira iniciada não precisa do tour.
  const tutorial = isRecord(parsed.tutorial)
    ? parsed.tutorial
    : { hasCompletedAgentTutorial: isRecord(agent) && Boolean(agent.profile), hasCompletedPresidentTutorial: isRecord(president) && Boolean(president.profile) }
  const tutorialLegacy = { player: Boolean(player.profile), ultras: Boolean(ultras.group) }
  const presidentData = { ...PRESIDENT_DEFAULTS, ...president } as PresidentPersistedState
  // Saves da v1 não tinham calendário: a gestão do presidente precisa recomeçar.
  if (!Array.isArray(presidentData.fixtures) || presidentData.fixtures.length === 0) presidentData.profile = null

  useSharedStore.getState().hydrateShared({ ...SHARED_DEFAULTS, ...shared, screen: 'hub' } as SharedPersistedState)
  useAgentStore.getState().hydrateAgent({ ...AGENT_DEFAULTS, ...agent } as AgentPersistedState)
  usePresidentStore.getState().hydratePresident(presidentData)
  usePlayerCareerStore.getState().hydratePlayer({ ...PLAYER_DEFAULTS, ...player } as PlayerCareerPersistedState)
  useUltrasStore.getState().hydrateUltras({ ...ULTRAS_DEFAULTS, ...ultras } as UltrasPersistedState)
  usePhoneStore.getState().hydratePhone({ ...PHONE_DEFAULTS, ...phone } as typeof PHONE_DEFAULTS)
  useTutorialStore.getState().hydrateTutorial(normalizeTutorial(tutorial, tutorialLegacy))
  clearTamper()
  return { ok: true }
}

export const TAMPERED_PROGRESS_ERROR =
  'O progresso deste navegador foi alterado fora do jogo. Carregue um save íntegro (slot, nuvem ou JSON) ou recomece para voltar a salvar.'

/** Lê um texto JSON de save com todas as defesas (tamanho, Prototype Pollution, limites, selo). */
export const parseSaveJson = async (
  raw: string,
): Promise<{ ok: true; save: SaveFile; status: IntegrityStatus } | { ok: false; error: string }> => {
  if (raw.length > MAX_IMPORT_CHARS) return { ok: false, error: 'Arquivo grande demais para ser um save.' }
  let parsed: unknown
  try {
    parsed = safeJsonParse(raw)
  } catch (err) {
    const msg = err instanceof Error && err.message.startsWith('Chave proibida') ? err.message : 'O arquivo não é um JSON válido.'
    return { ok: false, error: msg }
  }
  const check = await checkSave(parsed)
  if (!check.ok) return check
  if (check.status !== 'valid') return { ok: false, error: UNSIGNED_ERROR }
  return { ok: true, save: parsed as SaveFile, status: check.status }
}

export const applySaveJson = async (raw: string): Promise<ImportResult> => {
  const parsed = await parseSaveJson(raw)
  if (!parsed.ok) return parsed
  return applySave(parsed.save)
}

const LEGACY_SIGNED_KEY = 'bastidores-fc:slots-signed'

/**
 * Migração única: slots gravados antes do selo de integridade ganham assinatura na primeira
 * abertura desta versão. Depois disso, slot sem selo é tratado como adulterado.
 */
export const signLegacySlots = async (): Promise<void> => {
  try {
    if (localStorage.getItem(LEGACY_SIGNED_KEY) === '1') return
    for (let slot = 1; slot <= SLOT_COUNT; slot++) {
      const save = readSlotSave(slot)
      if (!save || save.integrity) continue
      if (!validateImportedData(save).ok) continue
      writeSlotSave(slot, await signSave(save))
    }
    localStorage.setItem(LEGACY_SIGNED_KEY, '1')
  } catch {
    // Sem armazenamento: nada a migrar.
  }
}

/** Aplica um save que já passou por `checkSave` (cópia vinda da nuvem). */
export const applyCheckedSave = (save: SaveFile): ImportResult => applySave(save)

export interface SlotInfo {
  slot: number
  savedAt: string | null
  summary: string
  integrity: IntegrityStatus | 'empty'
}

/** Save de um slot como está gravado (sem aplicar). */
export const readSlotSave = (slot: number): SaveFile | null => {
  try {
    const raw = localStorage.getItem(slotKey(slot))
    if (!raw) return null
    const parsed = safeJsonParse(raw)
    return isRecord(parsed) && parsed.game === 'bastidores-fc' ? (parsed as unknown as SaveFile) : null
  } catch {
    return null
  }
}

/** Grava um save já assinado num slot (usado ao baixar da nuvem). */
export const writeSlotSave = (slot: number, save: SaveFile): ImportResult => {
  try {
    localStorage.setItem(slotKey(slot), JSON.stringify(save))
    return { ok: true }
  } catch {
    return { ok: false, error: 'Sem espaço no navegador para salvar.' }
  }
}

export const listSlots = async (): Promise<SlotInfo[]> =>
  Promise.all(
    Array.from({ length: SLOT_COUNT }, async (_, i): Promise<SlotInfo> => {
      const slot = i + 1
      const hasRaw = (() => {
        try {
          return localStorage.getItem(slotKey(slot)) !== null
        } catch {
          return false
        }
      })()
      if (!hasRaw) return { slot, savedAt: null, summary: 'Vazio', integrity: 'empty' }
      const save = readSlotSave(slot)
      if (!save) return { slot, savedAt: null, summary: 'Slot corrompido', integrity: 'tampered' }
      return { slot, savedAt: save.exportedAt, summary: describeSave(save), integrity: await verifySave(save) }
    }),
  )

export const saveToSlot = async (slot: number): Promise<ImportResult> => {
  if (isProgressTampered()) return { ok: false, error: TAMPERED_PROGRESS_ERROR }
  const signed = await signSave(buildSaveFile())
  const result = writeSlotSave(slot, signed)
  if (result.ok) emitSlot(slot, 'saved')
  return result
}

export const loadFromSlot = async (slot: number): Promise<ImportResult> => {
  let raw: string | null = null
  try {
    raw = localStorage.getItem(slotKey(slot))
  } catch {
    raw = null
  }
  if (!raw) return { ok: false, error: 'Slot vazio.' }
  return applySaveJson(raw)
}

export const deleteSlot = (slot: number, notify = true): void => {
  try {
    localStorage.removeItem(slotKey(slot))
  } catch {
    // Sem armazenamento: nada a apagar.
  }
  if (notify) emitSlot(slot, 'deleted')
}

/** Apaga do navegador tudo o que é do jogo (carreiras, slots, conquistas, selo). Usado na exclusão de conta. */
export const wipeLocalGameData = (): void => {
  resetAllProgress()
  for (let slot = 1; slot <= SLOT_COUNT; slot++) deleteSlot(slot, false)
}

export const resetAllProgress = (): void => {
  useAgentStore.getState().resetCareer()
  usePresidentStore.getState().resetCareer()
  usePlayerCareerStore.getState().resetCareer()
  useUltrasStore.getState().resetGroup()
  usePhoneStore.getState().resetPhone()
  useTutorialStore.getState().resetTutorial()
  useSharedStore.getState().hydrateShared({ ...SHARED_DEFAULTS })
  clearTamper()
}
