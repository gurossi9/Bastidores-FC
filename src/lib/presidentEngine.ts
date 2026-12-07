import { LEAGUE_RULES, STARTING_FAN_BASE } from '../data/president/divisions'
import { MEMBERSHIP_LEVELS, STADIUM_LEVELS } from '../data/president/infrastructure'
import { FORMATION, getCoach } from '../data/president/squadPool'
import type { Position } from '../types/agent'
import type { BonusLevel, Fixture, LeagueDivisionId, SquadPlayer, TableRow } from '../types/president'
import { clamp } from './format'
import { poisson } from './random'
import { at } from './safe'

export const USER_CLUB_ID = 'user'

export const LIBERTADORES_ROUNDS = [4, 8, 12, 16]
export const LIBERTADORES_STAGES = ['oitavas', 'quartas', 'semi', 'final'] as const
export const LIBERTADORES_PRIZES = [2000000, 4000000, 9000000, 25000000]

export const BONUS_LABELS: Record<BonusLevel, string> = {
  0: 'Sem bicho',
  1: 'Bicho modesto',
  2: 'Bicho gordo',
  3: 'Bicho de final',
}
/** Bicho por vitória por atleta titular, em R$, por divisão. */
export const BONUS_BASE: Record<LeagueDivisionId, number> = {
  'serie-d': 800,
  'serie-c': 2500,
  'serie-b': 9000,
  'serie-a': 40000,
}

/** Calendário de turno e returno pelo método do círculo. */
export const generateFixtures = (clubIds: string[]): Fixture[] => {
  const teams = [...clubIds]
  if (teams.length % 2 === 1) teams.push('folga')
  const n = teams.length
  const half: Fixture[] = []
  const rotation = teams.slice(1)
  for (let r = 0; r < n - 1; r++) {
    const current = [teams[0], ...rotation]
    for (let i = 0; i < n / 2; i++) {
      const a = current[i]
      const b = current[n - 1 - i]
      if (a === undefined || b === undefined || a === 'folga' || b === 'folga') continue
      const flip = (r + i) % 2 === 0
      half.push({ round: r + 1, home: flip ? a : b, away: flip ? b : a, homeGoals: null, awayGoals: null })
    }
    rotation.unshift(rotation.pop() as string)
  }
  const second = half.map((f) => ({ ...f, round: f.round + (n - 1), home: f.away, away: f.home }))
  return [...half, ...second]
}

export const emptyRow = (clubId: string): TableRow => ({
  clubId,
  played: 0,
  won: 0,
  drawn: 0,
  lost: 0,
  goalsFor: 0,
  goalsAgainst: 0,
  points: 0,
  form: [],
})

export const sortTable = (rows: TableRow[]): TableRow[] =>
  [...rows].sort(
    (a, b) =>
      b.points - a.points ||
      b.won - a.won ||
      b.goalsFor - b.goalsAgainst - (a.goalsFor - a.goalsAgainst) ||
      b.goalsFor - a.goalsFor,
  )

export const applyResult = (rows: TableRow[], home: string, away: string, hg: number, ag: number): TableRow[] =>
  rows.map((row) => {
    if (row.clubId !== home && row.clubId !== away) return row
    const isHome = row.clubId === home
    const gf = isHome ? hg : ag
    const ga = isHome ? ag : hg
    const result: 'W' | 'D' | 'L' = gf > ga ? 'W' : gf === ga ? 'D' : 'L'
    return {
      ...row,
      played: row.played + 1,
      won: row.won + (result === 'W' ? 1 : 0),
      drawn: row.drawn + (result === 'D' ? 1 : 0),
      lost: row.lost + (result === 'L' ? 1 : 0),
      goalsFor: row.goalsFor + gf,
      goalsAgainst: row.goalsAgainst + ga,
      points: row.points + (result === 'W' ? 3 : result === 'D' ? 1 : 0),
      form: [...row.form, result].slice(-5),
    }
  })

/** Escalação automática no 4-3-3: melhores disponíveis por posição, completando com os melhores restantes. */
export const autoLineup = (squad: SquadPlayer[]): SquadPlayer[] => {
  const available = squad.filter(isAvailable).sort((a, b) => b.overall * b.workRate - a.overall * a.workRate)
  const chosen = new Set<string>()
  for (const pos of Object.keys(FORMATION) as Position[]) {
    available
      .filter((p) => p.position === pos && !chosen.has(p.id))
      .slice(0, FORMATION[pos])
      .forEach((p) => chosen.add(p.id))
  }
  for (const p of available) {
    if (chosen.size >= 11) break
    chosen.add(p.id)
  }
  return squad.map((p) => ({ ...p, starter: chosen.has(p.id) }))
}

/** Tira lesionados do time titular e completa com o melhor reserva apto, de preferência da mesma posição. */
export const repairLineup = (squad: SquadPlayer[]): SquadPlayer[] => {
  const result = squad.map((p) => (p.starter && !isAvailable(p) ? { ...p, starter: false } : p))
  const removed = squad.filter((p) => p.starter && !isAvailable(p))
  for (const out of removed) {
    const bench = result
      .filter((p) => !p.starter && isAvailable(p))
      .sort((a, b) => Number(b.position === out.position) - Number(a.position === out.position) || b.overall - a.overall)[0]
    if (bench) bench.starter = true
  }
  return result
}

/** Apto para jogar: sem lesão e sem suspensão. */
export const isAvailable = (p: SquadPlayer): boolean => p.injuredRounds === 0 && (p.suspendedRounds ?? 0) === 0

/** Titulares efetivos: os marcados e aptos; completa com os melhores aptos se faltar gente. */
export const effectiveStarters = (squad: SquadPlayer[]): SquadPlayer[] => {
  const fit = squad.filter(isAvailable)
  const marked = fit.filter((p) => p.starter).slice(0, 11)
  if (marked.length >= 11) return marked
  const rest = fit.filter((p) => !p.starter).sort((a, b) => b.overall - a.overall)
  return [...marked, ...rest.slice(0, 11 - marked.length)]
}

export interface StrengthBreakdown {
  total: number
  base: number
  coach: number
  morale: number
  effort: number
  /** Forma recente, líderes em campo e pipoqueiros em jogo grande. */
  form: number
}

export const teamStrength = (
  squad: SquadPlayer[],
  coachId: string,
  bonusLevel: BonusLevel,
  bigGame = false,
): StrengthBreakdown => {
  const starters = effectiveStarters(squad)
  if (starters.length === 0) return { total: 30, base: 30, coach: 0, morale: 0, effort: 0, form: 0 }
  const avg = (fn: (p: SquadPlayer) => number) => starters.reduce((s, p) => s + fn(p), 0) / starters.length
  const missing = Math.max(0, 11 - starters.length) * 3
  const base = avg((p) => p.overall) - missing
  const coach = getCoach(coachId).quality
  const morale = (avg((p) => p.morale) - 60) / 8 + bonusLevel * 0.6
  const effort = (avg((p) => p.workRate) - 0.85) * 12
  const leaders = Math.min(2, starters.filter((p) => p.personality === 'lider').length) * 0.6
  const choke = bigGame ? starters.filter((p) => p.personality === 'pipoqueiro').length * -0.7 : 0
  const form = (avg((p) => p.form) - 6.5) * 0.9 + leaders + choke
  return { total: base + coach + morale + effort + form, base, coach, morale, effort, form }
}

/** Simula um placar. `edge` = força mandante − visitante (já com mando e arbitragem). */
export const simulateScore = (edge: number): [number, number] => {
  const lh = clamp(1.35 + edge * 0.075, 0.2, 4.2)
  const la = clamp(1.05 - edge * 0.075, 0.15, 4.2)
  return [poisson(lh), poisson(la)]
}

export const HOME_ADVANTAGE = 2.5
export const REFEREE_EDGE = 3

export const stadiumCapacity = (level: number): number => at(STADIUM_LEVELS, level).capacity

export interface AttendanceInput {
  fanBase: number
  approval: number
  formPoints: number
  stadiumLevel: number
  starFame: number
  derby: boolean
}

export const expectedAttendance = (i: AttendanceInput): number => {
  const formFactor = 0.8 + (i.formPoints / 15) * 0.4
  const demand = i.fanBase * (0.2 + (i.approval / 100) * 0.55) * formFactor * (i.derby ? 1.5 : 1) + i.starFame * 25
  return Math.round(Math.min(stadiumCapacity(i.stadiumLevel), demand))
}

export const membersCount = (fanBase: number, membershipLevel: number, approval: number): number =>
  Math.round(fanBase * at(MEMBERSHIP_LEVELS, membershipLevel).memberMultiplier * (0.5 + approval / 100))

export const membershipRevenuePerRound = (fanBase: number, membershipLevel: number, approval: number): number =>
  Math.round((membersCount(fanBase, membershipLevel, approval) * at(MEMBERSHIP_LEVELS, membershipLevel).monthlyFee) / 4)

export const ticketPrice = (division: LeagueDivisionId): number => LEAGUE_RULES[division].ticketPrice

export const formPoints = (form: ('W' | 'D' | 'L')[]): number => form.reduce((s, r) => s + (r === 'W' ? 3 : r === 'D' ? 1 : 0), 0)

/** Base de torcida cresce com divisão e títulos; usada para público e sócios. */
export const fanBaseFor = (tier: number, titles: number): number =>
  Math.round(STARTING_FAN_BASE * Math.pow(1.9, 4 - tier) * (1 + titles * 0.08))

export const wagesPerRound = (squad: SquadPlayer[], coachId: string): number =>
  squad.reduce((s, p) => s + p.salary, 0) + getCoach(coachId).salary

/** Nota de 3 a 10 de um titular após o jogo (resultado, gols, personalidade e sorte). */
export const matchRating = (p: SquadPlayer, result: 'W' | 'D' | 'L', goals: number, bigGame: boolean): number => {
  let r = 6 + (result === 'W' ? 0.6 : result === 'L' ? -0.6 : 0) + goals * 0.9 + (Math.random() - 0.5) * 2
  if (bigGame && p.personality === 'pipoqueiro') r -= 0.8
  if (bigGame && p.personality === 'racudo') r += 0.4
  if (p.personality === 'baladeiro') r += (Math.random() - 0.5) * 1.6
  return clamp(Math.round(r * 10) / 10, 3, 10)
}

/** Janelas de transferência do Cartola (rodadas, inclusive). */
export const TRANSFER_WINDOWS: [number, number][] = [
  [1, 4],
  [9, 12],
]

export const isWindowOpen = (round: number): boolean => TRANSFER_WINDOWS.some(([a, b]) => round >= a && round <= b)

/** Próxima rodada em que a janela abre (ou a atual, se já estiver aberta). */
export const nextWindowRound = (round: number): number | null => {
  if (isWindowOpen(round)) return round
  const next = TRANSFER_WINDOWS.find(([a]) => a > round)
  return next ? next[0] : null
}
