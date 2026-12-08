import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import { arrayOr, finiteOr, intInRange, recordOr } from '../lib/safe'
import { sanitizeText } from '../utils/saveSecurity'
import { PHONE_MODES } from '../types/phone'
import type {
  PhoneAppId,
  PhoneBaseline,
  PhoneFeedItem,
  PhoneLedgerEntry,
  PhoneMessage,
  PhoneMode,
  PhonePersistedState,
  PhoneReplyOption,
  PhoneThread,
  PhoneTone,
} from '../types/phone'

export const PHONE_VERSION = 1
const MAX_THREADS_PER_MODE = 14
const MAX_MESSAGES = 40
const MAX_FEED = 80
const MAX_LEDGER = 100

const uid = (prefix: string): string => `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`

export const PHONE_DEFAULTS: PhonePersistedState = {
  version: PHONE_VERSION,
  threads: [],
  feed: [],
  ledger: [],
  cooldowns: {},
  baselines: {},
  nextMessageAt: {},
  sent: 0,
}

const isMode = (v: unknown): v is PhoneMode => PHONE_MODES.includes(v as PhoneMode)
const TONES: PhoneTone[] = ['good', 'bad', 'neutral', 'scandal']
const KINDS = ['player', 'club', 'contact', 'crowd'] as const
const FEED_KINDS = ['rumor', 'torcida', 'oficial', 'plantada'] as const

/**
 * O validador de saves exige 0–100 em campos chamados risk/approval/investigation, mas aqui são
 * variações (podem ser negativas). Na gravação esses campos ganham o sufixo "Delta".
 */
const DELTA_KEYS: Record<string, string> = {
  risk: 'riskDelta',
  approval: 'approvalDelta',
  pressure: 'pressureDelta',
  investigation: 'investigationDelta',
}
const DELTA_BACK = Object.fromEntries(Object.entries(DELTA_KEYS).map(([a, b]) => [b, a]))

const encodeEffect = (effect: PhoneReplyOption['effect']): Record<string, number> => {
  const out: Record<string, number> = {}
  for (const [k, v] of Object.entries(effect ?? {})) if (typeof v === 'number') out[DELTA_KEYS[k] ?? k] = v
  return out
}

const sanitizeEffect = (raw: unknown): PhoneReplyOption['effect'] => {
  const src = recordOr<unknown>(raw)
  const out: Record<string, number> = {}
  for (const [k, v] of Object.entries(src)) {
    if (typeof v === 'number' && Number.isFinite(v) && k.length < 24) out[DELTA_BACK[k] ?? k] = Math.max(-1e12, Math.min(1e12, v))
  }
  return out
}

const sanitizeOption = (raw: unknown): PhoneReplyOption | null => {
  const o = recordOr<unknown>(raw)
  const id = sanitizeText(o.id, 40)
  const text = sanitizeText(o.text, 120)
  if (!id || !text) return null
  const call = recordOr<unknown>(o.call)
  const offerId = sanitizeText(call.offerId, 60)
  const option: PhoneReplyOption = {
    id,
    text,
    answer: sanitizeText(o.answer, 220),
    effect: sanitizeEffect(o.effect),
  }
  if (o.scout === true) option.scout = true
  const hint = sanitizeText(o.hint, 60)
  if (hint) option.hint = hint
  if (offerId && (call.type === 'accept-offer' || call.type === 'reject-offer')) option.call = { type: call.type, offerId }
  return option
}

const sanitizeThread = (raw: unknown): PhoneThread | null => {
  const t = recordOr<unknown>(raw)
  const id = sanitizeText(t.id, 60)
  if (!id || !isMode(t.mode)) return null
  const messages = arrayOr<unknown>(t.messages)
    .map((m): PhoneMessage | null => {
      const r = recordOr<unknown>(m)
      const text = sanitizeText(r.text, 300)
      if (!text) return null
      const from = r.from === 'me' || r.from === 'sys' ? r.from : 'them'
      return { id: sanitizeText(r.id, 60) || uid('m'), at: finiteOr(r.at, 0), from, text }
    })
    .filter((m): m is PhoneMessage => m !== null)
    .slice(-MAX_MESSAGES)
  const pend = recordOr<unknown>(t.pending)
  const pendingText = sanitizeText(pend.text, 300)
  const subject = sanitizeText(t.subjectId, 60)
  return {
    id,
    mode: t.mode,
    kind: KINDS.includes(t.kind as (typeof KINDS)[number]) ? (t.kind as PhoneThread['kind']) : 'contact',
    contactName: sanitizeText(t.contactName, 40) || 'Contato',
    role: sanitizeText(t.role, 50),
    initials: sanitizeText(t.initials, 3).toUpperCase() || '?',
    color: /^#[0-9a-fA-F]{6}$/.test(String(t.color)) ? String(t.color) : '#10b981',
    ...(subject ? { subjectId: subject } : {}),
    messages,
    options: arrayOr<unknown>(t.options)
      .map(sanitizeOption)
      .filter((o): o is PhoneReplyOption => o !== null)
      .slice(0, 4),
    pending: pendingText ? { text: pendingText, deliverAt: finiteOr(pend.deliverAt, 0) } : null,
    expiresAt: typeof t.expiresAt === 'number' && Number.isFinite(t.expiresAt) ? t.expiresAt : null,
    unread: intInRange(t.unread, 0, 99, 0),
    updatedAt: finiteOr(t.updatedAt, 0),
  }
}

export const sanitizePhone = (raw: unknown): PhonePersistedState => {
  const data = recordOr<unknown>(raw)
  const threads = arrayOr<unknown>(data.threads)
    .map(sanitizeThread)
    .filter((t): t is PhoneThread => t !== null)
    .slice(0, MAX_THREADS_PER_MODE * PHONE_MODES.length)
  const feed = arrayOr<unknown>(data.feed)
    .map((f): PhoneFeedItem | null => {
      const r = recordOr<unknown>(f)
      const text = sanitizeText(r.text, 260)
      if (!text || !isMode(r.mode)) return null
      return {
        id: sanitizeText(r.id, 60) || uid('f'),
        at: finiteOr(r.at, 0),
        mode: r.mode,
        author: sanitizeText(r.author, 40) || 'Plantão',
        handle: sanitizeText(r.handle, 30),
        text,
        kind: FEED_KINDS.includes(r.kind as (typeof FEED_KINDS)[number]) ? (r.kind as PhoneFeedItem['kind']) : 'rumor',
        tone: TONES.includes(r.tone as PhoneTone) ? (r.tone as PhoneTone) : 'neutral',
        likes: intInRange(r.likes, 0, 9_999_999, 0),
      }
    })
    .filter((f): f is PhoneFeedItem => f !== null)
    .slice(0, MAX_FEED)
  const ledger = arrayOr<unknown>(data.ledger)
    .map((l): PhoneLedgerEntry | null => {
      const r = recordOr<unknown>(l)
      const label = sanitizeText(r.label, 80)
      if (!label || !isMode(r.mode)) return null
      return {
        id: sanitizeText(r.id, 60) || uid('l'),
        at: finiteOr(r.at, 0),
        mode: r.mode,
        label,
        amount: Math.max(-1e12, Math.min(1e12, finiteOr(r.amount, 0))),
        alt: r.alt === true,
      }
    })
    .filter((l): l is PhoneLedgerEntry => l !== null)
    .slice(0, MAX_LEDGER)
  const cooldowns: Record<string, number> = {}
  for (const [k, v] of Object.entries(recordOr<unknown>(data.cooldowns))) {
    if (typeof v === 'number' && Number.isFinite(v) && k.length < 40) cooldowns[k] = v
  }
  const baselines: PhonePersistedState['baselines'] = {}
  const nextMessageAt: PhonePersistedState['nextMessageAt'] = {}
  for (const mode of PHONE_MODES) {
    const b = recordOr<unknown>(recordOr<unknown>(data.baselines)[mode])
    if (typeof b.at === 'number') {
      baselines[mode] = {
        at: finiteOr(b.at, 0),
        main: finiteOr(b.main, 0),
        alt: finiteOr(b.alt, 0),
        approval: finiteOr(b.approval, 0),
        risk: finiteOr(b.risk, 0),
      }
    }
    const n = recordOr<unknown>(data.nextMessageAt)[mode]
    if (typeof n === 'number' && Number.isFinite(n)) nextMessageAt[mode] = n
  }
  return { version: PHONE_VERSION, threads, feed, ledger, cooldowns, baselines, nextMessageAt, sent: intInRange(data.sent, 0, 1_000_000, 0) }
}

export interface ThreadDraft {
  mode: PhoneMode
  kind: PhoneThread['kind']
  contactName: string
  role: string
  initials: string
  color: string
  subjectId?: string
  /** Mensagens iniciais do contato (a primeira chega junto, as demais em sequência). */
  opening: string[]
  options: PhoneReplyOption[]
  /** Tempo de vida das opções, em ms (propostas relâmpago). */
  ttlMs?: number
}

interface PhoneState extends PhonePersistedState {
  /** Estado da tela (não salvo). */
  open: boolean
  app: PhoneAppId
  activeThreadId: string | null
  /** Sobe a cada mensagem nova: faz o ícone vibrar. */
  ring: number
  setOpen: (open: boolean) => void
  toggle: () => void
  setApp: (app: PhoneAppId) => void
  openThread: (id: string | null) => void
  hydratePhone: (data: PhonePersistedState) => void
  resetPhone: () => void
  /** Apaga conversas, feed e extrato de um modo (nova carreira naquele modo). */
  clearMode: (mode: PhoneMode) => void
  /** Cria (ou reaproveita, se `dedupeKey` já existir) uma conversa. Devolve o id. */
  pushThread: (draft: ThreadDraft, dedupeKey?: string) => string
  /** Registra a resposta do jogador e agenda a resposta do contato. */
  recordChoice: (threadId: string, optionId: string, delayMs: number) => PhoneReplyOption | null
  deliverDue: (now: number) => boolean
  addSystemNote: (threadId: string, text: string) => void
  markRead: (threadId: string) => void
  pushFeed: (item: Omit<PhoneFeedItem, 'id' | 'at'> & { at?: number }) => void
  likeFeed: (id: string) => void
  pushLedger: (entry: Omit<PhoneLedgerEntry, 'id' | 'at'> & { at?: number }) => void
  setCooldown: (key: string, until: number) => void
  setBaseline: (mode: PhoneMode, baseline: PhoneBaseline) => void
  setNextMessageAt: (mode: PhoneMode, at: number) => void
  bumpSent: () => void
}

const persistedOf = (s: PhoneState): PhonePersistedState => ({
  version: PHONE_VERSION,
  threads: s.threads.map((t) => ({ ...t, options: t.options.map((o) => ({ ...o, effect: encodeEffect(o.effect) })) })),
  feed: s.feed,
  ledger: s.ledger,
  cooldowns: s.cooldowns,
  baselines: s.baselines,
  nextMessageAt: s.nextMessageAt,
  sent: s.sent,
})

export const selectPhonePersisted = persistedOf

const trimThreads = (threads: PhoneThread[]): PhoneThread[] => {
  const out: PhoneThread[] = []
  const counts: Record<PhoneMode, number> = { agent: 0, president: 0, player: 0, fans: 0 }
  // Mais recentes primeiro; conversas com pendência de resposta sobrevivem ao corte.
  for (const t of [...threads].sort((a, b) => b.updatedAt - a.updatedAt)) {
    if (counts[t.mode] >= MAX_THREADS_PER_MODE && t.options.length === 0) continue
    counts[t.mode] += 1
    out.push(t)
  }
  return out
}

export const usePhoneStore = create<PhoneState>()(
  persist(
    (set, get) => ({
      ...PHONE_DEFAULTS,
      open: false,
      app: 'resumo',
      activeThreadId: null,
      ring: 0,
      setOpen: (open) => set({ open }),
      toggle: () => set((s) => ({ open: !s.open })),
      setApp: (app) => set({ app, activeThreadId: app === 'zap' ? get().activeThreadId : null }),
      openThread: (id) => {
        if (id) get().markRead(id)
        set({ activeThreadId: id, app: id ? 'zap' : get().app })
      },
      hydratePhone: (data) => set({ ...sanitizePhone(data), activeThreadId: null }),
      resetPhone: () => set({ ...PHONE_DEFAULTS, activeThreadId: null, open: false, app: 'resumo' }),

      clearMode: (mode) =>
        set({
          threads: get().threads.filter((t) => t.mode !== mode),
          feed: get().feed.filter((f) => f.mode !== mode),
          ledger: get().ledger.filter((l) => l.mode !== mode),
          baselines: { ...get().baselines, [mode]: undefined },
          nextMessageAt: { ...get().nextMessageAt, [mode]: undefined },
          activeThreadId: null,
        }),

      pushThread: (draft, dedupeKey) => {
        const now = Date.now()
        const state = get()
        const id = dedupeKey ? `th-${dedupeKey}` : uid('th')
        if (dedupeKey && state.threads.some((t) => t.id === id && t.options.length > 0)) return id
        const opening: PhoneMessage[] = draft.opening.map((text, i) => ({ id: uid('m'), at: now + i, from: 'them', text: sanitizeText(text, 300) }))
        const previous = state.threads.find((t) => t.id === id)
        const watching = state.open && state.app === 'zap' && state.activeThreadId === id
        const thread: PhoneThread = {
          id,
          mode: draft.mode,
          kind: draft.kind,
          contactName: draft.contactName,
          role: draft.role,
          initials: draft.initials,
          color: draft.color,
          ...(draft.subjectId ? { subjectId: draft.subjectId } : {}),
          messages: [...(previous?.messages ?? []), ...opening].slice(-MAX_MESSAGES),
          options: draft.options.slice(0, 4),
          pending: null,
          expiresAt: draft.ttlMs ? now + draft.ttlMs : null,
          unread: watching ? 0 : (previous?.unread ?? 0) + opening.length,
          updatedAt: now,
        }
        set({
          threads: trimThreads([thread, ...state.threads.filter((t) => t.id !== id)]),
          ring: state.ring + 1,
        })
        return id
      },

      recordChoice: (threadId, optionId, delayMs) => {
        const now = Date.now()
        const thread = get().threads.find((t) => t.id === threadId)
        const option = thread?.options.find((o) => o.id === optionId)
        if (!thread || !option) return null
        const mine: PhoneMessage = { id: uid('m'), at: now, from: 'me', text: option.text }
        set({
          threads: get().threads.map((t) =>
            t.id === threadId
              ? {
                  ...t,
                  options: [],
                  expiresAt: null,
                  messages: [...t.messages, mine].slice(-MAX_MESSAGES),
                  pending: option.answer ? { text: option.answer, deliverAt: now + delayMs } : null,
                  updatedAt: now,
                }
              : t,
          ),
        })
        return option
      },

      deliverDue: (now) => {
        const state = get()
        let changed = false
        const watchingId = state.open && state.app === 'zap' ? state.activeThreadId : null
        const threads = state.threads.map((t) => {
          let next = t
          if (next.pending && next.pending.deliverAt <= now) {
            const msg: PhoneMessage = { id: uid('m'), at: now, from: 'them', text: next.pending.text }
            next = { ...next, pending: null, messages: [...next.messages, msg].slice(-MAX_MESSAGES), unread: watchingId === next.id ? 0 : next.unread + 1, updatedAt: now }
            changed = true
          }
          if (next.options.length > 0 && next.expiresAt !== null && next.expiresAt <= now) {
            const msg: PhoneMessage = { id: uid('m'), at: now, from: 'sys', text: 'A conversa esfriou: o assunto passou e ninguém respondeu.' }
            next = { ...next, options: [], expiresAt: null, messages: [...next.messages, msg].slice(-MAX_MESSAGES), updatedAt: now }
            changed = true
          }
          return next
        })
        if (changed) set({ threads, ring: state.ring + 1 })
        return changed
      },

      addSystemNote: (threadId, text) =>
        set({
          threads: get().threads.map((t) =>
            t.id === threadId
              ? { ...t, messages: [...t.messages, { id: uid('m'), at: Date.now(), from: 'sys' as const, text: sanitizeText(text, 300) }].slice(-MAX_MESSAGES) }
              : t,
          ),
        }),

      markRead: (threadId) => {
        if (!get().threads.some((t) => t.id === threadId && t.unread > 0)) return
        set({ threads: get().threads.map((t) => (t.id === threadId ? { ...t, unread: 0 } : t)) })
      },

      pushFeed: (item) =>
        set({
          feed: [{ ...item, id: uid('f'), at: item.at ?? Date.now(), text: sanitizeText(item.text, 260) }, ...get().feed].slice(0, MAX_FEED),
        }),
      likeFeed: (id) => set({ feed: get().feed.map((f) => (f.id === id ? { ...f, likes: f.likes + 1 } : f)) }),
      pushLedger: (entry) => {
        if (!Number.isFinite(entry.amount) || Math.abs(entry.amount) < 1) return
        set({ ledger: [{ ...entry, id: uid('l'), at: entry.at ?? Date.now() }, ...get().ledger].slice(0, MAX_LEDGER) })
      },
      setCooldown: (key, until) => set({ cooldowns: { ...get().cooldowns, [key]: until } }),
      setBaseline: (mode, baseline) => set({ baselines: { ...get().baselines, [mode]: baseline } }),
      setNextMessageAt: (mode, at) => set({ nextMessageAt: { ...get().nextMessageAt, [mode]: at } }),
      bumpSent: () => set({ sent: get().sent + 1 }),
    }),
    {
      name: 'bastidores-fc:phone',
      version: PHONE_VERSION,
      storage: createJSONStorage(() => localStorage),
      migrate: (persisted) => sanitizePhone(persisted) as PhoneState,
      merge: (persisted, current) => ({ ...current, ...sanitizePhone(persisted) }),
      partialize: (s): PhonePersistedState => persistedOf(s),
    },
  ),
)

export const unreadFor = (threads: PhoneThread[], mode: PhoneMode): number =>
  threads.reduce((sum, t) => (t.mode === mode ? sum + t.unread : sum), 0)
