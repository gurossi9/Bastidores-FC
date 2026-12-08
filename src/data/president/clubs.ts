import { randInt } from '../../lib/random'
import type { RealClub } from '../../types/clubs'
import type { ClubColors, LeagueDivisionId, RivalClub } from '../../types/president'
import { getRealClub, isRealDerby, realClubsOf, SOUTH_AMERICAN_CLUBS } from '../realClubs'
import { LEAGUE_RULES } from './divisions'

/** Semente leve de clube (nome, sigla e cor) usada por copas, mercado e propostas. */
export interface ClubSeed {
  name: string
  short: string
  color: string
  realId?: string
  colors?: ClubColors
}

export const realClubColors = (c: RealClub): ClubColors => ({
  primary: c.primary,
  secondary: c.secondary,
  ...(c.tertiary ? { tertiary: c.tertiary } : {}),
  pattern: c.pattern,
})

export const seedOf = (c: RealClub): ClubSeed => ({
  name: c.name,
  short: c.short,
  color: c.primary,
  realId: c.id,
  colors: realClubColors(c),
})

/** Clubes reais de cada divisão nacional, em formato de semente. */
export const RIVALS_BY_DIVISION: Record<LeagueDivisionId, ClubSeed[]> = {
  'serie-d': realClubsOf('serie-d').map(seedOf),
  'serie-c': realClubsOf('serie-c').map(seedOf),
  'serie-b': realClubsOf('serie-b').map(seedOf),
  'serie-a': realClubsOf('serie-a').map(seedOf),
}

export const LIBERTADORES_CLUBS: ClubSeed[] = SOUTH_AMERICAN_CLUBS.map(seedOf)

/** Sementes de uma divisão sem o clube do usuário. */
export const divisionSeeds = (division: LeagueDivisionId, userRealId?: string | null): ClubSeed[] =>
  RIVALS_BY_DIVISION[division].filter((c) => c.realId !== userRealId)

const shuffle = <T>(list: T[]): T[] => {
  const copy = [...list]
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    const a = copy[i] as T
    copy[i] = copy[j] as T
    copy[j] = a
  }
  return copy
}

/** Força de um clube real dentro da faixa da divisão, pelo prestígio relativo aos colegas. */
const strengthInDivision = (c: RealClub, pool: RealClub[], division: LeagueDivisionId, season: number): number => {
  const [min, max] = LEAGUE_RULES[division].baseStrength
  const prestiges = pool.map((p) => p.prestige)
  const lo = Math.min(...prestiges)
  const hi = Math.max(...prestiges)
  const rel = hi > lo ? (c.prestige - lo) / (hi - lo) : 0.5
  const base = min + (max - min) * (0.15 + rel * 0.7)
  return Math.round(base + randInt(-3, 3) + Math.min(3, Math.floor(season / 4)))
}

/**
 * Cria os 9 rivais de uma divisão para a temporada a partir dos clubes reais.
 * Os rivais históricos do clube do usuário que estiverem na divisão entram primeiro (clássicos).
 * Clube próprio (fictício): o primeiro rival sorteado vira o clássico regional.
 */
export const buildRivals = (division: LeagueDivisionId, season: number, userRealId?: string | null): RivalClub[] => {
  const user = getRealClub(userRealId)
  const pool = realClubsOf(division).filter((c) => c.id !== userRealId)
  const derbies = user ? pool.filter((c) => isRealDerby(user, c)) : []
  const chosenDerbies = shuffle(derbies).slice(0, 3)
  const rest = shuffle(pool.filter((c) => !chosenDerbies.includes(c))).slice(0, 9 - chosenDerbies.length)
  const chosen = [...chosenDerbies, ...rest]
  return chosen.map((c, i) => ({
    id: `rc-${c.id}`,
    name: c.name,
    short: c.short,
    color: c.primary,
    colors: realClubColors(c),
    realId: c.id,
    stadium: c.stadium,
    strength: strengthInDivision(c, pool, division, season),
    derby: user ? isRealDerby(user, c) : i === 0,
  }))
}

/** Clássico? Rivais novos trazem a marca; rivais de saves antigos usam a regra antiga (primeiro da lista). */
export const isDerby = (rivals: RivalClub[], clubId: string): boolean => {
  const rival = rivals.find((r) => r.id === clubId)
  if (rival?.derby !== undefined) return rival.derby
  return clubId.endsWith('-0')
}
