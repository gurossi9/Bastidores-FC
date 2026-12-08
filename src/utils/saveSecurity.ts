/**
 * Blindagem de saves: assinatura de integridade (SHA-256), validação estrita de JSON importado
 * e sanitização de texto livre do jogador.
 *
 * Limite honesto: o jogo roda no navegador, então quem estudar o código consegue recalcular a
 * assinatura. Ela barra a edição manual trivial (abrir o JSON ou o LocalStorage e trocar o saldo);
 * a fonte confiável de verdade, quando houver login, é a cópia na nuvem protegida por RLS.
 */

/** Versão do formato de assinatura. Mudar o sal invalida saves assinados com o sal antigo. */
const INTEGRITY_SALT = 'bastidores-fc::integridade::v1::nota-de-repudio'

export interface SaveIntegrity {
  alg: 'SHA-256'
  hash: string
  signedAt: string
}

export type IntegrityStatus = 'valid' | 'unsigned' | 'tampered'

// ───────────────────────────── Texto livre (XSS) ─────────────────────────────

const CONTROL_CHARS = /[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u2028-\u202e\u2066-\u2069\ufeff]/g
const HTML_TAG = /<\/?[a-z!?][^>]*>?/gi
const DANGEROUS_SCHEMES = /\b(?:javascript|vbscript|data)\s*:/gi
const EVENT_HANDLER = /\bon[a-z]+\s*=/gi

/**
 * Limpa um texto digitado pelo jogador (nome do empresário, do cartola, da agência, do clube):
 * remove tags HTML, caracteres de controle e invisíveis, `<` e `>`, esquemas de URL perigosos
 * e atributos de evento; normaliza espaços e corta no tamanho máximo.
 */
export const sanitizeText = (value: unknown, maxLength = 40): string => {
  if (typeof value !== 'string') return ''
  return value
    .normalize('NFC')
    .replace(CONTROL_CHARS, ' ')
    .replace(HTML_TAG, ' ')
    .replace(DANGEROUS_SCHEMES, '')
    .replace(EVENT_HANDLER, '')
    .replace(/[<>`]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLength)
    .trim()
}

/** Igual a `sanitizeText`, mas devolve `fallback` se o resultado ficar vazio. */
export const sanitizeTextOr = (value: unknown, fallback: string, maxLength = 40): string => {
  const clean = sanitizeText(value, maxLength)
  return clean.length > 0 ? clean : fallback
}

// ───────────────────────────── Hash SHA-256 ─────────────────────────────

const toHex = (bytes: Uint8Array): string => Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('')

/** SHA-256 em hexadecimal via Web Crypto API (assíncrono). */
export const sha256Hex = async (text: string): Promise<string> => {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text))
  return toHex(new Uint8Array(digest))
}

const K = new Uint32Array([
  0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5, 0xd807aa98, 0x12835b01,
  0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174, 0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc,
  0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da, 0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147,
  0x06ca6351, 0x14292967, 0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
  0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070, 0x19a4c116, 0x1e376c08,
  0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3, 0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208,
  0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
])

/**
 * SHA-256 síncrono (mesmo resultado da Web Crypto). Usado só onde a gravação precisa ser imediata,
 * como o selo do progresso automático, que não pode esperar uma Promise ao fechar a aba.
 */
export const sha256HexSync = (text: string): string => {
  const bytes = new TextEncoder().encode(text)
  const bitLen = bytes.length * 8
  const total = ((bytes.length + 9 + 63) >> 6) << 6
  const msg = new Uint8Array(total)
  msg.set(bytes)
  msg[bytes.length] = 0x80
  const view = new DataView(msg.buffer)
  view.setUint32(total - 8, Math.floor(bitLen / 0x100000000))
  view.setUint32(total - 4, bitLen >>> 0)
  const h = new Uint32Array([0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19])
  const w = new Uint32Array(64)
  const rotr = (x: number, n: number) => (x >>> n) | (x << (32 - n))
  for (let off = 0; off < total; off += 64) {
    for (let i = 0; i < 16; i++) w[i] = view.getUint32(off + i * 4)
    for (let i = 16; i < 64; i++) {
      const a = w[i - 15] ?? 0
      const b = w[i - 2] ?? 0
      const s0 = rotr(a, 7) ^ rotr(a, 18) ^ (a >>> 3)
      const s1 = rotr(b, 17) ^ rotr(b, 19) ^ (b >>> 10)
      w[i] = ((w[i - 16] ?? 0) + s0 + (w[i - 7] ?? 0) + s1) >>> 0
    }
    let a = h[0] ?? 0
    let b = h[1] ?? 0
    let c = h[2] ?? 0
    let d = h[3] ?? 0
    let e = h[4] ?? 0
    let f = h[5] ?? 0
    let g = h[6] ?? 0
    let hh = h[7] ?? 0
    for (let i = 0; i < 64; i++) {
      const S1 = rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25)
      const ch = (e & f) ^ (~e & g)
      const t1 = (hh + S1 + ch + (K[i] ?? 0) + (w[i] ?? 0)) >>> 0
      const S0 = rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22)
      const maj = (a & b) ^ (a & c) ^ (b & c)
      const t2 = (S0 + maj) >>> 0
      hh = g
      g = f
      f = e
      e = (d + t1) >>> 0
      d = c
      c = b
      b = a
      a = (t1 + t2) >>> 0
    }
    h[0] = ((h[0] ?? 0) + a) >>> 0
    h[1] = ((h[1] ?? 0) + b) >>> 0
    h[2] = ((h[2] ?? 0) + c) >>> 0
    h[3] = ((h[3] ?? 0) + d) >>> 0
    h[4] = ((h[4] ?? 0) + e) >>> 0
    h[5] = ((h[5] ?? 0) + f) >>> 0
    h[6] = ((h[6] ?? 0) + g) >>> 0
    h[7] = ((h[7] ?? 0) + hh) >>> 0
  }
  return Array.from(h, (x) => x.toString(16).padStart(8, '0')).join('')
}

// ───────────────────────────── Assinatura de save ─────────────────────────────

/** JSON canônico: chaves em ordem alfabética, para o hash não depender da ordem de gravação. */
export const canonicalJson = (value: unknown): string => {
  if (value === null || typeof value !== 'object') return JSON.stringify(value) ?? 'null'
  if (Array.isArray(value)) return `[${value.map((v) => (v === undefined ? 'null' : canonicalJson(v))).join(',')}]`
  const record = value as Record<string, unknown>
  const keys = Object.keys(record)
    .filter((k) => record[k] !== undefined)
    .sort()
  return `{${keys.map((k) => `${JSON.stringify(k)}:${canonicalJson(record[k])}`).join(',')}}`
}

const withoutIntegrity = (save: object): Record<string, unknown> => {
  const copy: Record<string, unknown> = { ...(save as Record<string, unknown>) }
  delete copy.integrity
  return copy
}

/** Checksum do conteúdo do save (sem o campo `integrity`). */
export const saveChecksum = (save: object): Promise<string> => sha256Hex(`${INTEGRITY_SALT}|${canonicalJson(withoutIntegrity(save))}`)

/** Versão síncrona do checksum (mesmo valor de `saveChecksum`). */
export const saveChecksumSync = (save: object): string => sha256HexSync(`${INTEGRITY_SALT}|${canonicalJson(withoutIntegrity(save))}`)

/** Devolve uma cópia do save com o selo de integridade. */
export const signSave = async <T extends object>(save: T): Promise<T & { integrity: SaveIntegrity }> => {
  const hash = await saveChecksum(save)
  return { ...withoutIntegrity(save), integrity: { alg: 'SHA-256', hash, signedAt: new Date().toISOString() } } as T & {
    integrity: SaveIntegrity
  }
}

const readIntegrity = (save: unknown): SaveIntegrity | null => {
  if (typeof save !== 'object' || save === null) return null
  const raw = (save as { integrity?: unknown }).integrity
  if (typeof raw !== 'object' || raw === null) return null
  const { alg, hash, signedAt } = raw as Record<string, unknown>
  if (alg !== 'SHA-256' || typeof hash !== 'string' || !/^[0-9a-f]{64}$/.test(hash)) return null
  return { alg, hash, signedAt: typeof signedAt === 'string' ? signedAt : '' }
}

/** Confere o selo: válido, sem selo (save antigo) ou adulterado. */
export const verifySave = async (save: unknown): Promise<IntegrityStatus> => {
  if (typeof save !== 'object' || save === null) return 'tampered'
  const integrity = readIntegrity(save)
  if (!integrity) return 'unsigned'
  return (await saveChecksum(save)) === integrity.hash ? 'valid' : 'tampered'
}

/** Hash gravado no selo, se houver. */
export const integrityHashOf = (save: unknown): string | null => readIntegrity(save)?.hash ?? null

// ───────────────────────────── Validação de JSON importado ─────────────────────────────

/** Tamanho máximo de um arquivo de save importado (bytes de texto). */
export const MAX_IMPORT_CHARS = 4_000_000
const MAX_DEPTH = 40
const MAX_NODES = 250_000
const MAX_STRING = 4_000
const MAX_ABS_NUMBER = 1e13
const FORBIDDEN_KEYS = new Set(['__proto__', 'constructor', 'prototype'])
/** Campos de dinheiro: até R$ 1 trilhão para cima ou para baixo (dívidas). */
const MONEY_KEYS = new Set(['cleanCash', 'dirtyCash', 'clubVault', 'personalWealth', 'debt', 'cash', 'balance'])
/** Campos que o jogo sempre mantém entre 0 e 100. */
const PERCENT_KEYS = new Set(['risk', 'approval', 'mediaPressure', 'investigation'])
const HTML_IN_TEXT = /<\s*\/?\s*[a-z!][^>]*>|javascript\s*:|\bon[a-z]+\s*=\s*["']/i

export type ValidationResult = { ok: true } | { ok: false; error: string }

/**
 * Percorre o JSON importado inteiro e recusa: chaves de Prototype Pollution, `NaN`/`Infinity`,
 * números fora de limites lógicos, tags HTML/scripts em textos, profundidade ou volume absurdos.
 */
export const validateImportedData = (value: unknown): ValidationResult => {
  let nodes = 0
  const walk = (node: unknown, depth: number, key: string, path: string): string | null => {
    nodes += 1
    if (nodes > MAX_NODES) return 'O save é grande demais para ser um save legítimo.'
    if (depth > MAX_DEPTH) return 'O save tem aninhamento profundo demais.'
    if (node === null || typeof node === 'boolean') return null
    if (typeof node === 'number') {
      if (!Number.isFinite(node)) return `Número inválido (NaN/Infinity) em ${path}.`
      if (Math.abs(node) > MAX_ABS_NUMBER) return `Número fora do limite em ${path}.`
      if (MONEY_KEYS.has(key) && Math.abs(node) > 1e12) return `Valor de dinheiro impossível em ${path}.`
      if (PERCENT_KEYS.has(key) && (node < -0.5 || node > 100.5)) return `Percentual fora de 0–100 em ${path}.`
      return null
    }
    if (typeof node === 'string') {
      if (node.length > MAX_STRING) return `Texto longo demais em ${path}.`
      if (HTML_IN_TEXT.test(node)) return `Conteúdo HTML/script bloqueado em ${path}.`
      return null
    }
    if (Array.isArray(node)) {
      for (let i = 0; i < node.length; i++) {
        const err = walk(node[i], depth + 1, key, `${path}[${i}]`)
        if (err) return err
      }
      return null
    }
    if (typeof node === 'object') {
      const proto = Object.getPrototypeOf(node)
      if (proto !== Object.prototype && proto !== null) return `Objeto de tipo inesperado em ${path}.`
      for (const k of Object.keys(node)) {
        if (FORBIDDEN_KEYS.has(k)) return `Chave proibida "${k}" em ${path}.`
        const err = walk((node as Record<string, unknown>)[k], depth + 1, k, `${path}.${k}`)
        if (err) return err
      }
      return null
    }
    return `Tipo de dado não suportado em ${path}.`
  }
  const error = walk(value, 0, '', 'save')
  return error ? { ok: false, error } : { ok: true }
}

/** `JSON.parse` que nunca cria as chaves perigosas (defesa extra além da validação). */
export const safeJsonParse = (raw: string): unknown =>
  JSON.parse(raw, function reviver(this: unknown, key: string, value: unknown) {
    if (FORBIDDEN_KEYS.has(key)) throw new Error(`Chave proibida "${key}" no JSON.`)
    return value
  })
