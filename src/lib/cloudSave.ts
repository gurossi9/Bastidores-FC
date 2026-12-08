import type { SaveFile } from '../types/game'
import { integrityHashOf } from '../utils/saveSecurity'
import { supabase } from './supabase'

/** Linha da tabela `game_saves`. */
export interface CloudSaveRow {
  slot_number: number
  save_data: unknown
  checksum: string
  version: number
  updated_at: string
}

export type CloudResult<T> = { ok: true; data: T } | { ok: false; error: string; rateLimited?: boolean }

const offline = <T>(): CloudResult<T> => ({ ok: false, error: 'Nuvem não configurada (modo offline).' })

const fail = <T>(message: string | undefined): CloudResult<T> => {
  const text = message ?? 'Falha de comunicação com a nuvem.'
  return { ok: false, error: text, rateLimited: text.includes('rate_limited') }
}

export const fetchCloudSaves = async (userId: string): Promise<CloudResult<CloudSaveRow[]>> => {
  if (!supabase) return offline()
  const { data, error } = await supabase
    .from('game_saves')
    .select('slot_number, save_data, checksum, version, updated_at')
    .eq('user_id', userId)
    .order('slot_number')
  if (error) return fail(error.message)
  return { ok: true, data: (data ?? []) as CloudSaveRow[] }
}

/** Envia um save JÁ assinado para o slot. O checksum gravado é o do selo do próprio save. */
export const uploadCloudSave = async (userId: string, slot: number, save: SaveFile): Promise<CloudResult<CloudSaveRow>> => {
  if (!supabase) return offline()
  const checksum = integrityHashOf(save)
  if (!checksum) return { ok: false, error: 'Save sem selo de integridade não sobe para a nuvem.' }
  const { data, error } = await supabase
    .from('game_saves')
    .upsert({ user_id: userId, slot_number: slot, save_data: save, checksum }, { onConflict: 'user_id,slot_number' })
    .select('slot_number, save_data, checksum, version, updated_at')
    .single()
  if (error) return fail(error.message)
  return { ok: true, data: data as CloudSaveRow }
}

export const deleteCloudSave = async (userId: string, slot: number): Promise<CloudResult<null>> => {
  if (!supabase) return offline()
  const { error } = await supabase.from('game_saves').delete().eq('user_id', userId).eq('slot_number', slot)
  return error ? fail(error.message) : { ok: true, data: null }
}

export interface CloudProfile {
  username: string | null
  avatar_url: string | null
  accepted_terms_at: string | null
  terms_version: string | null
}

export const fetchProfile = async (userId: string): Promise<CloudResult<CloudProfile | null>> => {
  if (!supabase) return offline()
  const { data, error } = await supabase
    .from('profiles')
    .select('username, avatar_url, accepted_terms_at, terms_version')
    .eq('id', userId)
    .maybeSingle()
  if (error) return fail(error.message)
  return { ok: true, data: (data as CloudProfile | null) ?? null }
}

/** Cria ou atualiza o perfil (ex.: registrar o aceite dos termos depois do login com Google). */
export const upsertProfile = async (userId: string, patch: Partial<CloudProfile>): Promise<CloudResult<null>> => {
  if (!supabase) return offline()
  const { error } = await supabase.from('profiles').upsert({ id: userId, ...patch }, { onConflict: 'id' })
  return error ? fail(error.message) : { ok: true, data: null }
}

/** LGPD: apaga a conta logada e, em cascata, perfil e saves (função `delete_my_account` do schema). */
export const deleteMyAccount = async (): Promise<CloudResult<null>> => {
  if (!supabase) return offline()
  const { error } = await supabase.rpc('delete_my_account')
  return error ? fail(error.message) : { ok: true, data: null }
}
