import type { Session, User } from '@supabase/supabase-js'
import { create } from 'zustand'
import { TERMS_VERSION } from '../data/legal/texts'
import { deleteCloudSave, deleteMyAccount, fetchCloudSaves, fetchProfile, upsertProfile, uploadCloudSave, type CloudSaveRow } from '../lib/cloudSave'
import {
  SLOT_COUNT,
  applyCheckedSave,
  buildSaveFile,
  checkSave,
  describeSave,
  onSlotChange,
  readSlotSave,
  saveToSlot,
  wipeLocalGameData,
  writeSlotSave,
} from '../lib/saveSystem'
import { authRedirectUrl, isCloudConfigured, supabase } from '../lib/supabase'
import type { SaveFile } from '../types/game'
import { isProgressTampered } from '../utils/progressSeal'
import { canonicalJson, integrityHashOf, sanitizeText, sha256HexSync } from '../utils/saveSecurity'
import { useLegalStore } from './legalStore'
import { useToastStore } from './toastStore'

export type AuthStatus = 'offline' | 'loading' | 'guest' | 'signed-in'
export type SyncState = 'idle' | 'syncing' | 'synced' | 'error' | 'blocked'
export type AuthView = 'login' | 'signup' | 'forgot' | 'reset' | 'account'

export interface AuthUser {
  id: string
  email: string
  name: string | null
  avatarUrl: string | null
  provider: string
}

export interface SlotSide {
  savedAt: string | null
  summary: string
}

export interface SlotConflict {
  slot: number
  local: SlotSide
  cloud: SlotSide
  /** Lado mais recente (sugestão pré-marcada). */
  newer: 'local' | 'cloud'
}

export type AuthResult = { ok: true; message?: string } | { ok: false; error: string }

interface AuthState {
  status: AuthStatus
  user: AuthUser | null
  sync: SyncState
  syncError: string | null
  lastSyncAt: number | null
  conflicts: SlotConflict[]
  modalOpen: boolean
  view: AuthView
  /** Slot que recebe o salvamento automático do progresso enquanto logado. */
  activeSlot: number | null
  /** Jogador escolheu jogar como convidado (não reabrir o convite automaticamente). */
  guestChosen: boolean
  init: () => () => void
  openModal: (view?: AuthView) => void
  closeModal: () => void
  setView: (view: AuthView) => void
  continueAsGuest: () => void
  setActiveSlot: (slot: number | null) => void
  signInWithGoogle: () => Promise<AuthResult>
  signInWithEmail: (email: string, password: string) => Promise<AuthResult>
  signUpWithEmail: (email: string, password: string, username: string) => Promise<AuthResult>
  sendPasswordReset: (email: string) => Promise<AuthResult>
  updatePassword: (password: string) => Promise<AuthResult>
  signOut: () => Promise<void>
  deleteAccount: (wipeLocal: boolean) => Promise<AuthResult>
  syncNow: () => Promise<void>
  resolveConflicts: (choices: Record<number, 'local' | 'cloud'>) => Promise<void>
}

// ───────────────────────────── Validação de credenciais ─────────────────────────────

export const EMAIL_PATTERN = /^[^\s@<>()[\]\\,;:"]+@[^\s@<>()[\]\\,;:"]+\.[a-z]{2,}$/i

export const isValidEmail = (email: string): boolean => email.length <= 254 && EMAIL_PATTERN.test(email.trim())

export interface PasswordCheck {
  ok: boolean
  rules: { label: string; ok: boolean }[]
}

/** Senha forte: 8+ caracteres, letra maiúscula, minúscula, número e símbolo. */
export const checkPassword = (password: string): PasswordCheck => {
  const rules = [
    { label: 'Mínimo de 8 caracteres', ok: password.length >= 8 },
    { label: 'Letra maiúscula e minúscula', ok: /[a-z]/.test(password) && /[A-Z]/.test(password) },
    { label: 'Pelo menos um número', ok: /\d/.test(password) },
    { label: 'Pelo menos um símbolo', ok: /[^A-Za-z0-9]/.test(password) },
  ]
  return { ok: rules.every((r) => r.ok) && password.length <= 72, rules }
}

/** Mensagens do Supabase traduzidas para o jogador. */
const translateAuthError = (message: string): string => {
  const m = message.toLowerCase()
  if (m.includes('invalid login credentials')) return 'E-mail ou senha incorretos.'
  if (m.includes('email not confirmed')) return 'Confirme o e-mail pelo link que enviamos antes de entrar.'
  if (m.includes('already registered') || m.includes('already been registered')) return 'Este e-mail já tem conta. Use "Entrar".'
  if (m.includes('rate limit') || m.includes('too many')) return 'Muitas tentativas. Espere alguns minutos e tente de novo.'
  if (m.includes('password')) return 'A senha não atende aos requisitos de segurança.'
  if (m.includes('provider is not enabled')) return 'Login com Google ainda não foi ativado no painel do Supabase.'
  if (m.includes('fetch') || m.includes('network')) return 'Sem conexão com o servidor de login.'
  return 'Não foi possível concluir. Tente de novo em instantes.'
}

// ───────────────────────────── Preferências locais ─────────────────────────────

/** O link de "Esqueci minha senha" volta com `?auth=recovery` (o Supabase acrescenta o `code`). */
const RECOVERY_PARAM = 'auth'
const recoveryRequested = (): boolean => new URLSearchParams(window.location.search).get(RECOVERY_PARAM) === 'recovery'

/** Tira da barra de endereço os parâmetros de retorno do login, depois que a sessão foi trocada. */
const cleanAuthParams = () => {
  const url = new URL(window.location.href)
  let changed = false
  for (const key of [RECOVERY_PARAM, 'code', 'error', 'error_code', 'error_description']) {
    if (url.searchParams.has(key)) {
      url.searchParams.delete(key)
      changed = true
    }
  }
  if (url.hash.includes('access_token') || url.hash.includes('error=')) {
    url.hash = ''
    changed = true
  }
  if (changed) window.history.replaceState(window.history.state, '', `${url.pathname}${url.search}${url.hash}`)
}

const ACTIVE_SLOT_KEY = 'bastidores-fc:active-slot'
const GUEST_KEY = 'bastidores-fc:guest'

const readLocal = (key: string): string | null => {
  try {
    return localStorage.getItem(key)
  } catch {
    return null
  }
}
const writeLocal = (key: string, value: string | null) => {
  try {
    if (value === null) localStorage.removeItem(key)
    else localStorage.setItem(key, value)
  } catch {
    // Sem armazenamento: preferência vale só nesta sessão.
  }
}

const initialActiveSlot = (): number | null => {
  const n = Number(readLocal(ACTIVE_SLOT_KEY))
  return Number.isInteger(n) && n >= 1 && n <= SLOT_COUNT ? n : null
}

const toAuthUser = (user: User): AuthUser => {
  const meta = (user.user_metadata ?? {}) as Record<string, unknown>
  const rawName = meta.username ?? meta.full_name ?? meta.name
  const avatar = typeof meta.avatar_url === 'string' && meta.avatar_url.startsWith('https://') ? meta.avatar_url : null
  return {
    id: user.id,
    email: user.email ?? '',
    name: sanitizeText(rawName, 40) || null,
    avatarUrl: avatar,
    provider: typeof user.app_metadata?.provider === 'string' ? user.app_metadata.provider : 'email',
  }
}

const toast = (kind: 'success' | 'error' | 'info', title: string, message?: string) =>
  useToastStore.getState().push({ kind, title, message })

// ───────────────────────────── Motor de sincronização ─────────────────────────────

/** Intervalo mínimo entre envios do mesmo slot (o servidor exige 10 s). */
const UPLOAD_GAP_MS = 12_000
const AUTOSAVE_MS = 60_000

const lastUploadAt = new Map<number, number>()
const uploadTimers = new Map<number, number>()
/** Cópias da nuvem guardadas enquanto o jogador decide os conflitos. */
const pendingCloud = new Map<number, SaveFile>()
let syncRunning = false
let lastAutosaveHash: string | null = null

const savedAtOf = (save: SaveFile | null): string | null => (save && typeof save.exportedAt === 'string' ? save.exportedAt : null)

const liveProgressHash = (): string => {
  const { shared, agent, president, player, phone, ultras, tutorial } = buildSaveFile()
  const sharedRest = { ...(shared as Record<string, unknown>) }
  delete sharedRest.screen
  return sha256HexSync(canonicalJson({ sharedRest, agent, president, player, phone, ultras, tutorial }))
}

const hasLiveCareer = (): boolean => {
  const save = buildSaveFile()
  const a = save.agent as { profile?: unknown } | null
  const p = save.president as { profile?: unknown } | null
  const j = save.player as { profile?: unknown } | null | undefined
  const u = save.ultras as { group?: unknown } | null | undefined
  return Boolean(a?.profile || p?.profile || j?.profile || u?.group)
}

export const useAuthStore = create<AuthState>()((set, get) => {
  const applySession = (session: Session | null) => {
    if (session?.user) set({ status: 'signed-in', user: toAuthUser(session.user) })
    else set({ status: 'guest', user: null, sync: 'idle', conflicts: [], syncError: null })
  }

  const uploadSlot = async (slot: number): Promise<void> => {
    const user = get().user
    if (!user || get().status !== 'signed-in') return
    if (isProgressTampered()) {
      set({ sync: 'blocked', syncError: 'Progresso alterado fora do jogo: a nuvem não recebe este save.' })
      return
    }
    const save = readSlotSave(slot)
    if (!save) return
    set({ sync: 'syncing' })
    const result = await uploadCloudSave(user.id, slot, save)
    lastUploadAt.set(slot, Date.now())
    if (result.ok) {
      set({ sync: 'synced', syncError: null, lastSyncAt: Date.now() })
    } else if (result.rateLimited) {
      scheduleUpload(slot)
    } else {
      set({ sync: 'error', syncError: result.error })
    }
  }

  const scheduleUpload = (slot: number) => {
    const existing = uploadTimers.get(slot)
    if (existing !== undefined) window.clearTimeout(existing)
    const wait = Math.max(0, UPLOAD_GAP_MS - (Date.now() - (lastUploadAt.get(slot) ?? 0)))
    if (wait > 0) set({ sync: 'syncing' })
    uploadTimers.set(
      slot,
      window.setTimeout(() => {
        uploadTimers.delete(slot)
        void uploadSlot(slot)
      }, wait),
    )
  }

  const syncAll = async (): Promise<void> => {
    const user = get().user
    if (!user || syncRunning) return
    syncRunning = true
    set({ sync: 'syncing', syncError: null })
    try {
      const remote = await fetchCloudSaves(user.id)
      if (!remote.ok) {
        set({ sync: 'error', syncError: remote.error })
        return
      }
      const bySlot = new Map<number, CloudSaveRow>(remote.data.map((r) => [r.slot_number, r]))
      const conflicts: SlotConflict[] = []
      let downloaded = 0
      let uploaded = 0
      let rejected = 0
      pendingCloud.clear()

      for (let slot = 1; slot <= SLOT_COUNT; slot++) {
        const local = readSlotSave(slot)
        const row = bySlot.get(slot)
        let cloud: SaveFile | null = null
        if (row) {
          const check = await checkSave(row.save_data)
          const hash = integrityHashOf(row.save_data)
          if (check.ok && check.status === 'valid' && hash === row.checksum) cloud = row.save_data as SaveFile
          else rejected += 1
        }
        const localHash = local ? integrityHashOf(local) : null
        if (local && !cloud) {
          if (!localHash || (await checkSave(local)).ok === false) continue
          if (!isProgressTampered()) {
            const r = await uploadCloudSave(user.id, slot, local)
            lastUploadAt.set(slot, Date.now())
            if (r.ok) uploaded += 1
          }
        } else if (cloud && !local) {
          writeSlotSave(slot, cloud)
          downloaded += 1
        } else if (cloud && local && localHash !== integrityHashOf(cloud)) {
          pendingCloud.set(slot, cloud)
          const localAt = savedAtOf(local)
          const cloudAt = row?.updated_at ?? savedAtOf(cloud)
          conflicts.push({
            slot,
            local: { savedAt: localAt, summary: describeSave(local) },
            cloud: { savedAt: cloudAt, summary: describeSave(cloud) },
            newer: (localAt ? Date.parse(localAt) : 0) >= (cloudAt ? Date.parse(cloudAt) : 0) ? 'local' : 'cloud',
          })
        }
      }

      // Primeiro login sem nenhum slot: o progresso atual vira o slot 1 e passa a ser salvo sozinho.
      if (!remote.data.length && !conflicts.length && uploaded === 0 && hasLiveCareer() && !isProgressTampered()) {
        const empty = Array.from({ length: SLOT_COUNT }, (_, i) => i + 1).find((s) => !readSlotSave(s))
        if (empty) {
          const r = await saveToSlot(empty)
          if (r.ok) get().setActiveSlot(empty)
        }
      }

      set({
        conflicts,
        sync: conflicts.length ? 'idle' : isProgressTampered() ? 'blocked' : 'synced',
        lastSyncAt: Date.now(),
        syncError: rejected ? `${rejected} save(s) da nuvem com selo inválido foram ignorados.` : null,
      })
      if (uploaded) toast('success', 'Saves enviados para a nuvem', `${uploaded} slot(s) do modo convidado agora estão na sua conta.`)
      if (downloaded) toast('info', 'Saves baixados da nuvem', `${downloaded} slot(s) disponíveis em "Slots de save".`)
    } finally {
      syncRunning = false
    }
  }

  const afterSignIn = async () => {
    const user = get().user
    if (!user) return
    const legal = useLegalStore.getState()
    const profile = await fetchProfile(user.id)
    if (profile.ok && legal.acceptedVersion && profile.data?.terms_version !== legal.acceptedVersion) {
      await upsertProfile(user.id, {
        accepted_terms_at: legal.acceptedAt ?? new Date().toISOString(),
        terms_version: legal.acceptedVersion,
        ...(profile.data ? {} : { username: user.name, avatar_url: user.avatarUrl }),
      })
    }
    await syncAll()
  }

  const autosave = async () => {
    const { status, activeSlot } = get()
    if (status !== 'signed-in' || activeSlot === null || isProgressTampered() || get().conflicts.length) return
    if (!hasLiveCareer()) return
    const hash = liveProgressHash()
    if (hash === lastAutosaveHash) return
    lastAutosaveHash = hash
    await saveToSlot(activeSlot)
  }

  return {
    status: isCloudConfigured ? 'loading' : 'offline',
    user: null,
    sync: 'idle',
    syncError: null,
    lastSyncAt: null,
    conflicts: [],
    modalOpen: false,
    view: 'login',
    activeSlot: initialActiveSlot(),
    guestChosen: readLocal(GUEST_KEY) === '1',

    init: () => {
      const client = supabase
      if (!client) return () => undefined
      let alive = true
      const recovering = recoveryRequested()
      void client.auth.getSession().then(({ data }) => {
        if (!alive) return
        cleanAuthParams()
        applySession(data.session)
        if (data.session && recovering) set({ modalOpen: true, view: 'reset' })
        if (data.session) void afterSignIn()
      })
      const { data: sub } = client.auth.onAuthStateChange((event, session) => {
        if (event === 'INITIAL_SESSION') return
        if (event === 'PASSWORD_RECOVERY') {
          applySession(session)
          set({ modalOpen: true, view: 'reset' })
          return
        }
        const wasSignedIn = get().status === 'signed-in'
        applySession(session)
        if (event === 'SIGNED_IN' && !wasSignedIn) {
          set({ modalOpen: false })
          toast('success', 'Conectado', session?.user.email ?? undefined)
          void afterSignIn()
        }
      })
      const offSlots = onSlotChange((slot, change) => {
        const user = get().user
        if (!user || get().status !== 'signed-in') return
        if (change === 'saved') scheduleUpload(slot)
        else void deleteCloudSave(user.id, slot)
      })
      const timer = window.setInterval(() => void autosave(), AUTOSAVE_MS)
      const onHide = () => {
        if (document.visibilityState === 'hidden') void autosave()
      }
      document.addEventListener('visibilitychange', onHide)
      return () => {
        alive = false
        sub.subscription.unsubscribe()
        offSlots()
        window.clearInterval(timer)
        document.removeEventListener('visibilitychange', onHide)
      }
    },

    openModal: (view) => {
      const signedIn = get().status === 'signed-in'
      set({ modalOpen: true, view: view ?? (signedIn ? 'account' : 'login') })
    },
    closeModal: () => set({ modalOpen: false }),
    setView: (view) => set({ view }),
    continueAsGuest: () => {
      writeLocal(GUEST_KEY, '1')
      set({ guestChosen: true, modalOpen: false })
    },
    setActiveSlot: (slot) => {
      writeLocal(ACTIVE_SLOT_KEY, slot === null ? null : String(slot))
      lastAutosaveHash = null
      set({ activeSlot: slot })
    },

    signInWithGoogle: async () => {
      if (!supabase) return { ok: false, error: 'Login indisponível: nuvem não configurada.' }
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: { redirectTo: authRedirectUrl(), queryParams: { prompt: 'select_account' } },
      })
      return error ? { ok: false, error: translateAuthError(error.message) } : { ok: true }
    },

    signInWithEmail: async (email, password) => {
      if (!supabase) return { ok: false, error: 'Login indisponível: nuvem não configurada.' }
      if (!isValidEmail(email)) return { ok: false, error: 'Digite um e-mail válido.' }
      if (!password) return { ok: false, error: 'Digite a senha.' }
      const { error } = await supabase.auth.signInWithPassword({ email: email.trim().toLowerCase(), password })
      return error ? { ok: false, error: translateAuthError(error.message) } : { ok: true }
    },

    signUpWithEmail: async (email, password, username) => {
      if (!supabase) return { ok: false, error: 'Cadastro indisponível: nuvem não configurada.' }
      if (!isValidEmail(email)) return { ok: false, error: 'Digite um e-mail válido.' }
      if (!checkPassword(password).ok) return { ok: false, error: 'A senha precisa cumprir todos os requisitos.' }
      const legal = useLegalStore.getState()
      if (legal.acceptedVersion !== TERMS_VERSION) return { ok: false, error: 'Aceite os termos para criar a conta.' }
      const cleanName = sanitizeText(username, 40)
      const { data, error } = await supabase.auth.signUp({
        email: email.trim().toLowerCase(),
        password,
        options: {
          emailRedirectTo: authRedirectUrl(),
          data: {
            username: cleanName.length >= 2 ? cleanName : null,
            accepted_terms_at: legal.acceptedAt ?? new Date().toISOString(),
            terms_version: TERMS_VERSION,
          },
        },
      })
      if (error) return { ok: false, error: translateAuthError(error.message) }
      if (!data.session) {
        return { ok: true, message: 'Conta criada! Abra o link de confirmação que enviamos para o seu e-mail para ativar a nuvem.' }
      }
      return { ok: true, message: 'Conta criada e conectada.' }
    },

    sendPasswordReset: async (email) => {
      if (!supabase) return { ok: false, error: 'Recuperação indisponível: nuvem não configurada.' }
      if (!isValidEmail(email)) return { ok: false, error: 'Digite um e-mail válido.' }
      const { error } = await supabase.auth.resetPasswordForEmail(email.trim().toLowerCase(), {
        redirectTo: `${authRedirectUrl()}?${RECOVERY_PARAM}=recovery`,
      })
      if (error) return { ok: false, error: translateAuthError(error.message) }
      // Mesma resposta exista ou não a conta (não revela quais e-mails estão cadastrados).
      return { ok: true, message: 'Se existir uma conta com esse e-mail, o link para criar nova senha chega em instantes.' }
    },

    updatePassword: async (password) => {
      if (!supabase) return { ok: false, error: 'Nuvem não configurada.' }
      if (!checkPassword(password).ok) return { ok: false, error: 'A senha precisa cumprir todos os requisitos.' }
      const { error } = await supabase.auth.updateUser({ password })
      if (error) return { ok: false, error: translateAuthError(error.message) }
      set({ view: 'account' })
      return { ok: true, message: 'Senha atualizada.' }
    },

    signOut: async () => {
      const slot = get().activeSlot
      if (slot !== null) await autosave()
      uploadTimers.forEach((t) => window.clearTimeout(t))
      uploadTimers.clear()
      if (supabase) await supabase.auth.signOut()
      set({ status: isCloudConfigured ? 'guest' : 'offline', user: null, sync: 'idle', conflicts: [], modalOpen: false })
      toast('info', 'Você saiu da conta', 'Os saves continuam neste navegador.')
    },

    deleteAccount: async (wipeLocal) => {
      if (!supabase || !get().user) return { ok: false, error: 'Entre na conta para excluí-la.' }
      uploadTimers.forEach((t) => window.clearTimeout(t))
      uploadTimers.clear()
      const result = await deleteMyAccount()
      if (!result.ok) return { ok: false, error: `Não foi possível excluir: ${result.error}` }
      await supabase.auth.signOut({ scope: 'local' })
      if (wipeLocal) {
        wipeLocalGameData()
        writeLocal(ACTIVE_SLOT_KEY, null)
        writeLocal(GUEST_KEY, null)
      }
      set({ status: 'guest', user: null, sync: 'idle', conflicts: [], modalOpen: false, activeSlot: wipeLocal ? null : get().activeSlot })
      return { ok: true, message: 'Conta, perfil e saves na nuvem foram apagados definitivamente.' }
    },

    syncNow: () => syncAll(),

    resolveConflicts: async (choices) => {
      const user = get().user
      if (!user) return
      const activeSlot = get().activeSlot
      for (const conflict of get().conflicts) {
        const choice = choices[conflict.slot] ?? conflict.newer
        if (choice === 'cloud') {
          const cloud = pendingCloud.get(conflict.slot)
          if (!cloud) continue
          writeSlotSave(conflict.slot, cloud)
          // O slot ativo recebe o salvamento automático: o jogo atual passa a ser a versão da nuvem.
          if (conflict.slot === activeSlot) {
            applyCheckedSave(cloud)
            lastAutosaveHash = null
          }
        } else {
          const local = readSlotSave(conflict.slot)
          if (local) {
            const r = await uploadCloudSave(user.id, conflict.slot, local)
            lastUploadAt.set(conflict.slot, Date.now())
            if (!r.ok && r.rateLimited) scheduleUpload(conflict.slot)
          }
        }
      }
      pendingCloud.clear()
      set({ conflicts: [], sync: 'synced', lastSyncAt: Date.now() })
      toast('success', 'Saves sincronizados', 'As versões escolhidas foram mantidas.')
    },
  }
})
