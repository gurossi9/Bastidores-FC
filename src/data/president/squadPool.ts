import { DEFAULT_FORM, defaultClauses, personalityFromId } from '../../lib/football'
import { chance, pick, randFloat, randInt, uid } from '../../lib/random'
import type { Position } from '../../types/agent'
import type { Coach, LeagueDivisionId, SquadPlayer } from '../../types/president'
import { FIRST_NAMES, LAST_NAMES, NICKNAMES } from '../shared/names'
import { divisionSeeds } from './clubs'
import { LEAGUE_RULES } from './divisions'
import { first } from '../../lib/safe'
import { REAL_PLAYERS } from '../realPlayers'

/** Composição padrão de um elenco de 18 atletas. */
export const SQUAD_TEMPLATE: Position[] = [
  'GOL', 'GOL',
  'ZAG', 'ZAG', 'ZAG',
  'LAT', 'LAT', 'LAT',
  'VOL', 'VOL', 'VOL',
  'MEI', 'MEI', 'MEI',
  'PNT', 'PNT',
  'ATA', 'ATA',
]

/** Formação 4-3-3 usada na escalação automática. */
export const FORMATION: Record<Position, number> = { GOL: 1, ZAG: 2, LAT: 2, VOL: 2, MEI: 1, PNT: 2, ATA: 1 }

export const MAX_SQUAD = 26
export const MIN_SQUAD = 14

/** Salário por rodada em R$, a partir do overall. */
export const salaryFor = (overall: number, isStar = false): number =>
  Math.round(2200 * Math.pow(1.12, overall - 45) * (isStar ? 1.6 : 1))

/** Valor de transferência em R$. */
export const transferValue = (p: Pick<SquadPlayer, 'overall' | 'age' | 'isStar'>): number => {
  const age = p.age <= 21 ? 1.5 : p.age <= 26 ? 1.2 : p.age <= 30 ? 1 : p.age <= 33 ? 0.55 : 0.3
  return Math.round(salaryFor(p.overall) * 22 * age * (p.isStar ? 1.4 : 1))
}

/** Nomes de jogadores reais: atleta gerado (fictício) nunca sai com o nome de um real. */
const REAL_NAMES = new Set(REAL_PLAYERS.flatMap((p) => [p.name.toLowerCase(), p.fullName.toLowerCase()]))

const makeName = () => {
  for (let attempt = 0; ; attempt++) {
    const first = pick(FIRST_NAMES)
    const last = pick(LAST_NAMES)
    const nickname = chance(0.45) ? pick(NICKNAMES) : chance(0.5) ? `${first} ${last}` : first
    const name = `${first} ${last}`
    if (attempt >= 20 || (!REAL_NAMES.has(name.toLowerCase()) && !REAL_NAMES.has(nickname.toLowerCase()))) {
      return { name, nickname }
    }
  }
}

export const generateSquadPlayer = (division: LeagueDivisionId, position: Position, bonus = 0): SquadPlayer => {
  const [min, max] = LEAGUE_RULES[division].baseStrength
  const overall = Math.min(90, randInt(min - 3, max - 2) + bonus)
  const { name, nickname } = makeName()
  const id = uid('sq')
  const salary = salaryFor(overall)
  const age = randInt(18, 33)
  return {
    id,
    name,
    nickname,
    age,
    position,
    overall,
    salary,
    morale: randInt(55, 75),
    workRate: Number(randFloat(0.7, 1).toFixed(2)),
    fame: randInt(5, 35),
    isStar: false,
    starter: false,
    injuredRounds: 0,
    contractYears: randInt(1, 3),
    suspendedRounds: 0,
    personality: personalityFromId(id),
    form: DEFAULT_FORM,
    clauses: defaultClauses(salary, transferValue({ overall, age, isStar: false })),
  }
}

/** Elenco inicial do clube falido: um pouco abaixo da média da Série D. */
export const generateStartingSquad = (division: LeagueDivisionId = 'serie-d', bonus = -2): SquadPlayer[] =>
  SQUAD_TEMPLATE.map((pos) => generateSquadPlayer(division, pos, bonus))

interface StarSeed {
  name: string
  nickname: string
  age: number
  position: Position
  overall: number
  fame: number
  workRate: number
}

/** Medalhões fictícios: vendem camisa, enchem estádio e nem sempre correm. */
export const MEDALHOES: StarSeed[] = [
  { name: 'Ronaldo Imperador Souza', nickname: 'Imperador', age: 36, position: 'ATA', overall: 74, fame: 95, workRate: 0.45 },
  { name: 'Diego Ribas Matador', nickname: 'Matador', age: 35, position: 'ATA', overall: 72, fame: 88, workRate: 0.55 },
  { name: 'Ricardo Kaká Lima', nickname: 'Maestro', age: 34, position: 'MEI', overall: 75, fame: 90, workRate: 0.6 },
  { name: 'Júlio Paredão Santos', nickname: 'Paredão', age: 37, position: 'GOL', overall: 71, fame: 80, workRate: 0.8 },
  { name: 'Adriano Tanque Ferreira', nickname: 'Tanque', age: 34, position: 'ATA', overall: 73, fame: 92, workRate: 0.35 },
  { name: 'Felipe Xerife Monteiro', nickname: 'Xerife', age: 35, position: 'ZAG', overall: 72, fame: 78, workRate: 0.75 },
  { name: 'Marcelo Pé de Ouro', nickname: 'Pé de Ouro', age: 33, position: 'LAT', overall: 74, fame: 84, workRate: 0.6 },
  { name: 'Hernanes Profeta Dias', nickname: 'Profeta', age: 36, position: 'VOL', overall: 71, fame: 76, workRate: 0.65 },
]

export const starToPlayer = (s: StarSeed): SquadPlayer => {
  const id = uid('star')
  const salary = salaryFor(s.overall, true)
  return {
  id,
  name: s.name,
  nickname: s.nickname,
  age: s.age,
  position: s.position,
  overall: s.overall,
  salary,
  morale: 80,
  workRate: s.workRate,
  fame: s.fame,
  isStar: true,
  starter: false,
  injuredRounds: 0,
  contractYears: 2,
  suspendedRounds: 0,
  personality: s.workRate < 0.5 ? 'vaidoso' : personalityFromId(id),
  form: DEFAULT_FORM,
  clauses: defaultClauses(salary, transferValue({ overall: s.overall, age: s.age, isStar: true })),
  }
}

/** Lista de transferências da temporada: apostas baratas, nomes do nível da divisão e um ou dois medalhões. */
export const generateMarket = (
  division: LeagueDivisionId,
  season: number,
  ownedStarNames: string[],
  userRealId?: string | null,
): SquadPlayer[] => {
  const list: SquadPlayer[] = []
  const positions: Position[] = ['GOL', 'ZAG', 'LAT', 'VOL', 'MEI', 'PNT', 'ATA']
  const clubs = divisionSeeds(division, userRealId).map((c) => c.name)
  for (let i = 0; i < 9; i++) {
    const p = generateSquadPlayer(division, pick(positions), randInt(0, 6))
    list.push({ ...p, fromClub: pick(clubs) })
  }
  for (let i = 0; i < 3; i++) {
    const p = generateSquadPlayer(division, pick(positions), -4)
    list.push({ ...p, age: randInt(17, 20), fame: randInt(0, 10), fromClub: `Base do ${pick(clubs)}` })
  }
  const available = MEDALHOES.filter((m) => !ownedStarNames.includes(m.name))
  const starCount = division === 'serie-d' ? 1 : 2
  for (let i = 0; i < starCount && available.length > 0; i++) {
    const idx = (season + i * 3) % available.length
    const star = available.splice(idx, 1)[0]
    if (!star) break
    list.push({
      ...starToPlayer({ ...star, age: star.age + Math.floor(season / 2), overall: Math.max(60, star.overall - Math.floor(season / 2)) }),
      fromClub: pick(STAR_CLUBS),
    })
  }
  return list
}

/** Clubes fictícios de onde vêm os medalhões (aposentadoria dourada no exterior). */
const STAR_CLUBS = ['Al-Riyad FC', 'Doha Stars', 'Shandong Dragões', 'Miami Palmeiras Beach', 'Yokohama Samurais']

export const COACHES: Coach[] = [
  { id: 'interino', name: 'Zé Interino', style: 'Prata da casa', quality: 0, salary: 2000, hireCost: 0, moraleBonus: 0 },
  { id: 'professor', name: 'Professor Ademir', style: 'Retranca disciplinada', quality: 2, salary: 6000, hireCost: 25000, moraleBonus: 2 },
  { id: 'motivador', name: 'Tite Gaúcho', style: 'Motivador de vestiário', quality: 3, salary: 15000, hireCost: 80000, moraleBonus: 6 },
  { id: 'estrategista', name: 'Abel Portuga', style: 'Estrategista europeu', quality: 5, salary: 60000, hireCost: 400000, moraleBonus: 3 },
  { id: 'medalhao-tecnico', name: 'Felipão Sargentão', style: 'Família na concentração', quality: 4, salary: 35000, hireCost: 200000, moraleBonus: 8 },
  { id: 'gringo', name: 'Jorge Mister', style: 'Pressão alta e títulos', quality: 7, salary: 250000, hireCost: 2500000, moraleBonus: 5 },
]

export const getCoach = (id: string): Coach => COACHES.find((c) => c.id === id) ?? first(COACHES)
