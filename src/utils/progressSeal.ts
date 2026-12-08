/**
 * Selo de integridade do progresso automático (as stores gravadas no LocalStorage a cada ação).
 *
 * Este módulo não importa nenhuma store: o `main.tsx` o carrega primeiro, para conferir o selo
 * ANTES de as stores lerem o LocalStorage. Se alguém editar saldos ou atributos direto no navegador
 * com o jogo fechado, o selo não bate e o progresso fica marcado: continua jogável, mas não pode
 * ser gravado em slot, exportado nem enviado à nuvem até carregar um save íntegro ou recomeçar.
 */
import { sha256HexSync } from './saveSecurity'

const SEAL_KEY = 'bastidores-fc:seal'
const SEAL_SALT = 'bastidores-fc::selo-progresso::v1'
/** Chaves dos três primeiros modos: entram sempre no selo (mesmo vazias), como antes do Ciclo 22. */
const LEGACY_SEALED_KEYS = ['bastidores-fc:shared', 'bastidores-fc:agent', 'bastidores-fc:president'] as const
/**
 * Chaves seladas. As novas (Modo 3 em diante) só entram no cálculo quando têm conteúdo, para que o
 * selo de quem ainda não abriu o modo novo continue idêntico ao gravado pela versão anterior.
 */
export const SEALED_KEYS = [...LEGACY_SEALED_KEYS, 'bastidores-fc:player', 'bastidores-fc:phone', 'bastidores-fc:ultras', 'bastidores-fc:tutorial'] as const

interface SealRecord {
  hash: string
  tampered: boolean
}

const readRaw = (key: string): string => {
  try {
    return localStorage.getItem(key) ?? ''
  } catch {
    return ''
  }
}

const sealedEntries = (): string[] =>
  SEALED_KEYS.filter((k) => (LEGACY_SEALED_KEYS as readonly string[]).includes(k) || readRaw(k) !== '').map((k) => `${k}=${readRaw(k)}`)

const currentHash = (): string => sha256HexSync(`${SEAL_SALT}|${sealedEntries().join('\n')}`)

const readSeal = (): SealRecord | null => {
  try {
    const parsed: unknown = JSON.parse(readRaw(SEAL_KEY) || 'null')
    if (typeof parsed !== 'object' || parsed === null) return null
    const { hash, tampered } = parsed as Record<string, unknown>
    return typeof hash === 'string' ? { hash, tampered: tampered === true } : null
  } catch {
    return null
  }
}

let tampered = false
const listeners = new Set<(tampered: boolean) => void>()

const writeSeal = () => {
  try {
    localStorage.setItem(SEAL_KEY, JSON.stringify({ hash: currentHash(), tampered } satisfies SealRecord))
  } catch {
    // Sem armazenamento: não há o que selar.
  }
}

// Conferência na carga do módulo (antes das stores).
;(() => {
  const seal = readSeal()
  const hasProgress = SEALED_KEYS.some((k) => readRaw(k) !== '')
  if (!seal) {
    tampered = false
  } else {
    tampered = seal.tampered || (hasProgress && seal.hash !== currentHash())
  }
})()

/** Progresso local alterado fora do jogo? */
export const isProgressTampered = (): boolean => tampered

export const onTamperChange = (listener: (value: boolean) => void): (() => void) => {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

/** Regrava o selo com o estado atual do LocalStorage (chamado depois de cada gravação das stores). */
export const resealProgress = (): void => writeSeal()

/** Limpa a marca de adulteração: chamado ao carregar um save íntegro ou recomeçar do zero. */
export const clearTamper = (): void => {
  tampered = false
  writeSeal()
  listeners.forEach((l) => l(false))
}
