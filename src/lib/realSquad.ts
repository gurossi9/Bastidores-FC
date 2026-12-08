import { getRealClub, realClubsOf } from '../data/realClubs'
import { getPlayersByClub, REAL_DATA_SEASON } from '../data/realPlayers'
import { SQUAD_TEMPLATE, MAX_SQUAD, generateSquadPlayer, salaryFor, transferValue } from '../data/president/squadPool'
import type { Position } from '../types/agent'
import type { RealClubDivision, RealPlayer, RealPlayerPosition } from '../types/clubs'
import type { LeagueDivisionId, SquadPlayer } from '../types/president'
import { DEFAULT_FORM, defaultClauses, personalityFromId } from './football'
import { randFloat, randInt, uid } from './random'

/** Posição detalhada do elenco real → posição do jogo (4-3-3 com VOL, MEI e pontas). */
export const GAME_POSITION: Record<RealPlayerPosition, Position> = {
  GOL: 'GOL',
  ZAG: 'ZAG',
  LD: 'LAT',
  LE: 'LAT',
  VOL: 'VOL',
  MC: 'VOL',
  MEI: 'MEI',
  PD: 'PNT',
  PE: 'PNT',
  ATA: 'ATA',
}

/** Fama de 5 a 95 pelo valor de mercado; medalhões ganham pela idade. */
const fameOf = (p: RealPlayer): number => {
  const byValue = 10 + 20 * Math.log10(Math.max(0.1, p.marketValue / 100_000))
  const veteran = p.age >= 32 ? (p.age - 31) * 3 : 0
  return Math.round(Math.min(95, Math.max(5, byValue + veteran)))
}

/**
 * Converte um jogador real em atleta do elenco do Cartola. O salário segue a escala do jogo
 * (`salaryFor`) para manter a economia balanceada; o salário real estimado fica no banco de dados.
 */
export const realToSquadPlayer = (p: RealPlayer, seasonOffset = 0, fromClub?: string): SquadPlayer => {
  const id = uid('rp')
  const age = p.age + seasonOffset
  const overall = seasonOffset > 0 && age >= 31 ? Math.max(45, p.overall - seasonOffset) : p.overall
  const isStar = overall >= 78
  const salary = salaryFor(overall, isStar)
  const value = transferValue({ overall, age, isStar })
  return {
    id,
    realId: p.id,
    name: p.fullName,
    nickname: p.name,
    age,
    position: GAME_POSITION[p.position],
    overall,
    salary,
    morale: randInt(60, 78),
    workRate: Number((age >= 33 ? randFloat(0.6, 0.85) : randFloat(0.75, 1)).toFixed(2)),
    fame: fameOf(p),
    isStar,
    starter: false,
    injuredRounds: 0,
    contractYears: Math.min(4, Math.max(1, p.contractUntil - REAL_DATA_SEASON - seasonOffset)),
    suspendedRounds: 0,
    personality: personalityFromId(p.id),
    form: DEFAULT_FORM,
    clauses: defaultClauses(salary, value),
    ...(fromClub ? { fromClub } : {}),
  }
}

/** Quantos atletas de cada posição o elenco precisa ter no mínimo (modelo de 18). */
const TEMPLATE_COUNT: Record<Position, number> = SQUAD_TEMPLATE.reduce(
  (acc, pos) => ({ ...acc, [pos]: (acc[pos] ?? 0) + 1 }),
  {} as Record<Position, number>,
)

/**
 * Elenco inicial de um clube real: os jogadores reais cadastrados (até o limite do elenco,
 * priorizando cobrir todas as posições) e, se faltar gente numa posição, atletas gerados.
 * Devolve `null` quando o clube ainda não tem elenco real no banco.
 */
export const buildRealSquad = (clubId: string, division: LeagueDivisionId, fillBonus: number): SquadPlayer[] | null => {
  const real = getPlayersByClub(clubId)
  if (real.length === 0) return null
  const limit = MAX_SQUAD - 2
  const sorted = [...real].sort((a, b) => b.overall - a.overall)
  const chosen: RealPlayer[] = []
  const count: Partial<Record<Position, number>> = {}
  // Primeiro garante o mínimo de cada posição com os melhores dela, depois completa pelo overall.
  for (const pos of Object.keys(TEMPLATE_COUNT) as Position[]) {
    for (const p of sorted.filter((x) => GAME_POSITION[x.position] === pos).slice(0, TEMPLATE_COUNT[pos])) {
      chosen.push(p)
      count[pos] = (count[pos] ?? 0) + 1
    }
  }
  for (const p of sorted) {
    if (chosen.length >= limit) break
    if (!chosen.includes(p)) chosen.push(p)
  }
  const squad = chosen.map((p) => realToSquadPlayer(p))
  for (const pos of Object.keys(TEMPLATE_COUNT) as Position[]) {
    for (let i = count[pos] ?? 0; i < TEMPLATE_COUNT[pos]; i++) squad.push(generateSquadPlayer(division, pos, fillBonus))
  }
  return squad
}

/**
 * De onde vêm os jogadores reais à venda em cada divisão do Cartola:
 * - Série A: elenco da elite inteira e, dos sul-americanos da Libertadores, quem tem overall
 *   até 80 (argentinos, uruguaios e colombianos que topam o Brasileirão);
 * - Série B: elenco da Série B inteira e, da elite, só quem tem overall até 70
 *   (reservas e veteranos que topam descer);
 * - Série C: elenco da Série C inteira e, da Série B, só quem tem overall até 63
 *   (quem perdeu espaço e aceita a terceira divisão);
 * - Série D: elenco da Série D inteira e, da Série C, só quem tem overall até 56 (reservas que
 *   aceitam a quarta divisão).
 */
const REAL_MARKET_SOURCES: Partial<Record<LeagueDivisionId, { from: RealClubDivision; maxOverall: number }[]>> = {
  'serie-a': [
    { from: 'serie-a', maxOverall: 99 },
    { from: 'sul-americano', maxOverall: 80 },
  ],
  'serie-b': [
    { from: 'serie-b', maxOverall: 99 },
    { from: 'serie-a', maxOverall: 70 },
  ],
  'serie-c': [
    { from: 'serie-c', maxOverall: 99 },
    { from: 'serie-b', maxOverall: 63 },
  ],
  'serie-d': [
    { from: 'serie-d', maxOverall: 99 },
    { from: 'serie-c', maxOverall: 56 },
  ],
}

/** Jogadores reais de outros clubes à venda no mercado do Cartola (ver `REAL_MARKET_SOURCES`). */
export const realMarketPlayers = (
  division: LeagueDivisionId,
  season: number,
  userRealId: string | null | undefined,
  ownedRealIds: string[] = [],
  count = 5,
): SquadPlayer[] => {
  const sources = REAL_MARKET_SOURCES[division]
  if (!sources) return []
  const owned = new Set(ownedRealIds)
  const pool = sources.flatMap(({ from, maxOverall }) =>
    realClubsOf(from)
      .filter((c) => c.id !== userRealId)
      .flatMap((c) => getPlayersByClub(c.id))
      .filter((p) => !owned.has(p.id) && p.overall <= maxOverall),
  )
  const picked: RealPlayer[] = []
  const copy = [...pool]
  while (picked.length < count && copy.length > 0) {
    const idx = randInt(0, copy.length - 1)
    const [p] = copy.splice(idx, 1)
    if (p) picked.push(p)
  }
  return picked.map((p) => realToSquadPlayer(p, Math.max(0, season - 1), getRealClub(p.clubId)?.name))
}
