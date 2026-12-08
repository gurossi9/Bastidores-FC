import type { RealPlayer } from '../types/clubs'
import { REAL_PLAYERS_SERIE_A } from './realPlayersSerieA'
import { REAL_PLAYERS_SERIE_B } from './realPlayersSerieB'

/**
 * Índice dos jogadores reais. Cobre as Séries A (Ciclo 18B) e B (Ciclo 18C) de 2026; o Ciclo 18D
 * acrescenta aqui as listas das Séries C/D e dos sul-americanos.
 */
export const REAL_PLAYERS: RealPlayer[] = [...REAL_PLAYERS_SERIE_A, ...REAL_PLAYERS_SERIE_B]

/** Temporada de referência dos dados (idade, contrato). */
export const REAL_DATA_SEASON = 2026

const byClub = new Map<string, RealPlayer[]>()
const byId = new Map<string, RealPlayer>()
for (const p of REAL_PLAYERS) {
  byId.set(p.id, p)
  const list = byClub.get(p.clubId)
  if (list) list.push(p)
  else byClub.set(p.clubId, [p])
}

export const getPlayersByClub = (clubId: string | null | undefined): RealPlayer[] =>
  clubId ? (byClub.get(clubId) ?? []) : []

export const getRealPlayer = (id: string | null | undefined): RealPlayer | undefined => (id ? byId.get(id) : undefined)

export const hasRealSquad = (clubId: string | null | undefined): boolean => getPlayersByClub(clubId).length > 0

/** Atletas com contrato terminando na temporada de referência: sondáveis de graça na virada. */
export const getFreeAgents = (): RealPlayer[] => REAL_PLAYERS.filter((p) => p.contractUntil <= REAL_DATA_SEASON)

const fold = (s: string): string =>
  s
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()

/** Busca por nome (sem acento, sem caixa), do maior overall para o menor. */
export const searchRealPlayers = (query: string, limit = 20): RealPlayer[] => {
  const q = fold(query.trim())
  if (!q) return []
  return REAL_PLAYERS.filter((p) => fold(p.name).includes(q) || fold(p.fullName).includes(q))
    .sort((a, b) => b.overall - a.overall)
    .slice(0, Math.max(0, limit))
}
