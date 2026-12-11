import { realClubColors } from '../data/president/clubs'
import { LEAGUE_RULES } from '../data/president/divisions'
import { estadualName, stateClubsOf, type StateClub } from '../data/president/stateClubs'
import { getRealClub, isRealDerby, realClubsOfState } from '../data/realClubs'
import type { RealClub } from '../types/clubs'
import type { EstadualState, Fixture, KnockoutTie, RivalClub, TableRow } from '../types/president'
import { estadualGroupDay, FINAL_DAY, SEMI_DAY } from './calendar'
import { clamp } from './format'
import { applyResult, emptyRow, generateFixtures, HOME_ADVANTAGE, simulateScore, sortTable, USER_CLUB_ID } from './presidentEngine'
import { chance, randInt } from './random'

/** Clubes por Estadual (o seu + 7): turno único de 7 datas, semifinal e final. */
export const ESTADUAL_SIZE = 8
/** Estado do clube próprio (fictício), que não tem UF cadastrada. */
export const DEFAULT_STATE = 'SP'
/** Grandes poupam titulares na fase de grupos e jogam completos no mata-mata. */
const GIANT_PRESTIGE = 80
const MISTO = 4

const fold = (s: string): string =>
  s
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()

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

const growth = (season: number) => Math.min(3, Math.floor(season / 4))

const realStrength = (c: RealClub, season: number): number => {
  const division = c.division === 'sul-americano' ? 'serie-a' : c.division
  const [min, max] = LEAGUE_RULES[division].baseStrength
  return Math.round(min + (max - min) * clamp((c.prestige - 35) / 60, 0, 1) + randInt(-2, 2) + growth(season))
}

/** Clubes só do Estadual jogam abaixo da Série D. */
const stateStrength = (c: StateClub, season: number): number =>
  Math.round(43 + (c.prestige - 24) * 0.6 + randInt(-2, 2) + growth(season))

const fromReal = (c: RealClub, user: RealClub | undefined, season: number): RivalClub => ({
  id: `est-${c.id}`,
  name: c.name,
  short: c.short,
  color: c.primary,
  colors: realClubColors(c),
  realId: c.id,
  stadium: c.stadium,
  strength: realStrength(c, season),
  derby: user ? isRealDerby(user, c) : false,
  prestige: c.prestige,
})

const fromState = (c: StateClub, season: number): RivalClub => ({
  id: `est-${c.id}`,
  name: c.name,
  short: c.short,
  color: c.colors.primary,
  colors: c.colors,
  strength: stateStrength(c, season),
  derby: false,
  prestige: c.prestige,
})

/** Monta o Estadual da UF: os maiores do estado, os seus clássicos e o resto sorteado. */
export const buildEstadual = (state: string | null | undefined, userRealId: string | null | undefined, season: number): EstadualState => {
  const uf = state || DEFAULT_STATE
  const user = getRealClub(userRealId)
  const reals = realClubsOfState(uf).filter((c) => c.id !== userRealId)
  const names = new Set(reals.map((c) => fold(c.name)))
  const extras = stateClubsOf(uf).filter((c) => !names.has(fold(c.name)))
  const pool: RivalClub[] = [...reals.map((c) => fromReal(c, user, season)), ...extras.map((c) => fromState(c, season))]
  const byPrestige = [...pool].sort((a, b) => (b.prestige ?? 0) - (a.prestige ?? 0))
  const chosen = new Map<string, RivalClub>()
  for (const c of byPrestige.slice(0, 3)) chosen.set(c.id, c)
  for (const c of shuffle(pool.filter((c) => c.derby))) if (chosen.size < 5) chosen.set(c.id, c)
  for (const c of shuffle(pool)) {
    if (chosen.size >= ESTADUAL_SIZE - 1) break
    chosen.set(c.id, c)
  }
  // Clube próprio: o primeiro sorteado depois dos grandes vira o clássico da cidade.
  const clubs = [...chosen.values()]
  if (!user && clubs.length > 3) clubs[3] = { ...(clubs[3] as RivalClub), derby: true }
  const ids = [USER_CLUB_ID, ...clubs.map((c) => c.id)]
  const groupRounds = ids.length - 1 + (ids.length % 2)
  return {
    state: uf,
    name: estadualName(uf),
    clubs,
    fixtures: generateFixtures(ids).filter((f) => f.round <= groupRounds),
    table: ids.map(emptyRow),
    matchday: 1,
    stage: 'grupos',
    knockout: [],
    champion: null,
    userEliminated: false,
  }
}

export const groupRoundsOf = (e: EstadualState): number => e.fixtures.reduce((m, f) => Math.max(m, f.round), 0)

export const estadualClub = (e: EstadualState, id: string): RivalClub | undefined => e.clubs.find((c) => c.id === id)

/** Força efetiva no Estadual: grandes com time misto na fase de grupos. */
const effectiveStrength = (club: RivalClub | undefined, stage: EstadualState['stage']): number => {
  if (!club) return 45
  const misto = stage === 'grupos' && (club.prestige ?? 0) >= GIANT_PRESTIGE ? MISTO : 0
  return club.strength - misto
}

/** Força do adversário do Estadual na fase atual (com o time misto dos grandes nos grupos). */
export const estadualStrength = (e: EstadualState, id: string): number => effectiveStrength(estadualClub(e, id), e.stage)

export interface UserEstadualMatch {
  opponentId: string
  home: boolean
  stage: 'grupos' | 'semi' | 'final'
  /** Dia do calendário. */
  day: number
  label: string
}

/** Próximo jogo do seu clube no Estadual (ou `null` se você já está fora ou o torneio acabou). */
export const userEstadualMatch = (e: EstadualState | null): UserEstadualMatch | null => {
  if (!e || e.userEliminated || e.stage === 'encerrado') return null
  if (e.stage === 'grupos') {
    const f = e.fixtures.find((x) => x.round === e.matchday && (x.home === USER_CLUB_ID || x.away === USER_CLUB_ID))
    if (!f) return null
    return {
      opponentId: f.home === USER_CLUB_ID ? f.away : f.home,
      home: f.home === USER_CLUB_ID,
      stage: 'grupos',
      day: estadualGroupDay(e.matchday),
      label: `${e.matchday}ª rodada`,
    }
  }
  const tie = e.knockout.find((t) => t.stage === e.stage && t.winner === null && (t.home === USER_CLUB_ID || t.away === USER_CLUB_ID))
  if (!tie) return null
  return {
    opponentId: tie.home === USER_CLUB_ID ? tie.away : tie.home,
    home: tie.home === USER_CLUB_ID,
    stage: tie.stage,
    day: tie.stage === 'semi' ? SEMI_DAY : FINAL_DAY,
    label: tie.stage === 'semi' ? 'Semifinal' : 'Final',
  }
}

/** Resultado de um jogo entre dois clubes do Estadual (nenhum deles é o seu). */
const simulateOthers = (e: EstadualState, home: string, away: string): [number, number] =>
  simulateScore(effectiveStrength(estadualClub(e, home), e.stage) - effectiveStrength(estadualClub(e, away), e.stage) + HOME_ADVANTAGE)

const resolveTie = (tie: KnockoutTie, hg: number, ag: number, userWonPenalties?: boolean): KnockoutTie => {
  const penalties = hg === ag
  let winner: string
  if (!penalties) winner = hg > ag ? tie.home : tie.away
  else if (userWonPenalties !== undefined) {
    const userHome = tie.home === USER_CLUB_ID
    winner = userWonPenalties === userHome ? tie.home : tie.away
  } else winner = chance(0.5) ? tie.home : tie.away
  return { ...tie, homeGoals: hg, awayGoals: ag, winner, penalties }
}

export interface EstadualDayResult {
  estadual: EstadualState
  /** O seu clube avançou de fase no mata-mata (undefined na fase de grupos). */
  userAdvanced?: boolean
  penalties: boolean
  userChampion: boolean
  /** Você acabou de ser eliminado (ficou fora do G4 ou caiu no mata-mata). */
  eliminatedNow: boolean
}

/** Joga uma data do Estadual: o seu jogo com o placar dado e os outros simulados. */
export const playEstadualDay = (
  e: EstadualState,
  userGoals: { gf: number; ga: number },
  userWonPenalties: boolean,
): EstadualDayResult => {
  if (e.stage === 'grupos') {
    let table: TableRow[] = e.table
    const fixtures: Fixture[] = e.fixtures.map((f) => {
      if (f.round !== e.matchday) return f
      const isUser = f.home === USER_CLUB_ID || f.away === USER_CLUB_ID
      const [hg, ag] = isUser
        ? f.home === USER_CLUB_ID
          ? [userGoals.gf, userGoals.ga]
          : [userGoals.ga, userGoals.gf]
        : simulateOthers(e, f.home, f.away)
      table = applyResult(table, f.home, f.away, hg, ag)
      return { ...f, homeGoals: hg, awayGoals: ag }
    })
    const matchday = e.matchday + 1
    if (matchday <= groupRoundsOf(e)) {
      return { estadual: { ...e, fixtures, table, matchday }, penalties: false, userChampion: false, eliminatedNow: false }
    }
    const top = sortTable(table).slice(0, 4).map((r) => r.clubId)
    const [a, b, c, d] = top as [string, string, string, string]
    const knockout: KnockoutTie[] = [
      { stage: 'semi', home: a, away: d, homeGoals: null, awayGoals: null, winner: null, penalties: false },
      { stage: 'semi', home: b, away: c, homeGoals: null, awayGoals: null, winner: null, penalties: false },
    ]
    const out = !top.includes(USER_CLUB_ID)
    return {
      estadual: { ...e, fixtures, table, matchday, stage: 'semi', knockout, userEliminated: out },
      penalties: false,
      userChampion: false,
      eliminatedNow: out,
    }
  }

  // Mata-mata: semifinal ou final em jogo único, mando de quem fez a melhor campanha.
  const stage = e.stage
  let userAdvanced: boolean | undefined
  let penalties = false
  const knockout = e.knockout.map((t) => {
    if (t.stage !== stage || t.winner !== null) return t
    const isUser = t.home === USER_CLUB_ID || t.away === USER_CLUB_ID
    if (!isUser) {
      const [hg, ag] = simulateOthers(e, t.home, t.away)
      return resolveTie(t, hg, ag)
    }
    const userHome = t.home === USER_CLUB_ID
    const resolved = resolveTie(t, userHome ? userGoals.gf : userGoals.ga, userHome ? userGoals.ga : userGoals.gf, userWonPenalties)
    userAdvanced = resolved.winner === USER_CLUB_ID
    penalties = resolved.penalties
    return resolved
  })
  if (stage === 'semi') {
    const order = sortTable(e.table).map((r) => r.clubId)
    const winners = knockout.filter((t) => t.stage === 'semi').map((t) => t.winner as string)
    winners.sort((x, y) => order.indexOf(x) - order.indexOf(y))
    const [h, a] = winners as [string, string]
    return {
      estadual: {
        ...e,
        knockout: [...knockout, { stage: 'final', home: h, away: a, homeGoals: null, awayGoals: null, winner: null, penalties: false }],
        stage: 'final',
        userEliminated: e.userEliminated || userAdvanced === false,
      },
      userAdvanced,
      penalties,
      userChampion: false,
      eliminatedNow: userAdvanced === false,
    }
  }
  const final = knockout.find((t) => t.stage === 'final')
  const champion = final?.winner ?? null
  return {
    estadual: { ...e, knockout, stage: 'encerrado', champion, userEliminated: e.userEliminated || userAdvanced === false },
    userAdvanced,
    penalties,
    userChampion: champion === USER_CLUB_ID,
    eliminatedNow: userAdvanced === false,
  }
}

/** Fora do Estadual: as fases restantes acontecem sem você (simuladas de uma vez). */
export const finishEstadualWithoutUser = (e: EstadualState): EstadualState => {
  let cur = e
  let guard = 0
  while (cur.stage !== 'encerrado' && guard++ < 20) {
    // Nenhum jogo envolve o seu clube: o placar passado é ignorado.
    cur = playEstadualDay(cur, { gf: 0, ga: 0 }, false).estadual
  }
  return cur
}

export const estadualClubName = (e: EstadualState | null, id: string | null): string | null => {
  if (!e || !id) return null
  return estadualClub(e, id)?.name ?? null
}
