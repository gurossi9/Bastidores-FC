import { DEFAULT_FORM, defaultClauses, personalityFromId } from '../../lib/football'
import { chance, pick, randInt, uid } from '../../lib/random'
import type { AgentPlayer, Position, RegionId, ScoutedPlayer } from '../../types/agent'
import {
  EUROPEAN_FIRST,
  EUROPEAN_LAST,
  FIRST_NAMES,
  LAST_NAMES,
  NICKNAMES,
  SOUTH_AMERICAN_FIRST,
  SOUTH_AMERICAN_LAST,
} from '../shared/names'
import { CLUBS_BY_REGION, getRegion } from './regions'

export const POSITIONS: Position[] = ['GOL', 'ZAG', 'LAT', 'VOL', 'MEI', 'PNT', 'ATA']

export const POSITION_LABELS: Record<Position, string> = {
  GOL: 'Goleiro',
  ZAG: 'Zagueiro',
  LAT: 'Lateral',
  VOL: 'Volante',
  MEI: 'Meia',
  PNT: 'Ponta',
  ATA: 'Atacante',
}

/** Atacantes e meias valem mais no mercado. */
const POSITION_VALUE: Record<Position, number> = {
  GOL: 0.75,
  ZAG: 0.85,
  LAT: 0.9,
  VOL: 0.9,
  MEI: 1.1,
  PNT: 1.15,
  ATA: 1.2,
}

const ageFactor = (age: number): number => {
  if (age <= 19) return 1.35
  if (age <= 22) return 1.2
  if (age <= 26) return 1
  if (age <= 29) return 0.8
  if (age <= 32) return 0.5
  return 0.25
}

/** Valor de mercado do atleta (100% do passe) em R$. */
export const playerMarketValue = (
  p: Pick<AgentPlayer, 'overall' | 'potential' | 'age' | 'position' | 'region' | 'hype' | 'morale'> & { form?: number },
): number => {
  const region = getRegion(p.region)
  const base = 900 * Math.pow(1.17, p.overall - 40)
  const gap = Math.max(0, p.potential - p.overall)
  const potentialFactor = 1 + (gap / 30) * (p.age <= 23 ? 1 : 0.4)
  const hypeFactor = 1 + p.hype / 100
  const moraleFactor = 0.85 + p.morale / 400
  const formFactor = 0.85 + (p.form ?? 6.5) / 43
  return Math.round(
    base * potentialFactor * ageFactor(p.age) * POSITION_VALUE[p.position] * region.valueMultiplier * hypeFactor * moraleFactor * formFactor,
  )
}

/** Salário mensal de mercado do atleta na região. */
export const playerMarketSalary = (overall: number, region: RegionId): number => {
  const r = getRegion(region)
  return Math.round(r.salaryBase * Math.pow(1.06, overall - r.overallRange[0]))
}

const nameFor = (region: RegionId): { name: string; nickname: string } => {
  if (region === 'america-sul') {
    const first = pick(SOUTH_AMERICAN_FIRST)
    const last = pick(SOUTH_AMERICAN_LAST)
    return { name: `${first} ${last}`, nickname: chance(0.4) ? `El ${pick(['Toro', 'Mago', 'Pibe', 'Flaco', 'Colo', 'Chino'])}` : last }
  }
  if (region === 'europa') {
    const first = pick(EUROPEAN_FIRST)
    const last = pick(EUROPEAN_LAST)
    return { name: `${first} ${last}`, nickname: last }
  }
  const first = pick(FIRST_NAMES)
  const last = pick(LAST_NAMES)
  const nickname = chance(0.55) ? pick(NICKNAMES) : chance(0.5) ? `${first}${pick(['zinho', 'ão', ' Paulista', ' Baiano', ' Mineiro'])}` : first
  return { name: `${first} ${last}`, nickname }
}

/**
 * Gera um jovem talento observado numa região.
 * `scoutBonus` (do olheiro e do Olho Clínico) melhora o teto de potencial.
 */
export const generateProspect = (region: RegionId, scoutBonus: number): AgentPlayer => {
  const r = getRegion(region)
  const { name, nickname } = nameFor(region)
  const overall = randInt(r.overallRange[0], r.overallRange[1])
  const age = randInt(r.ageRange[0], r.ageRange[1])
  const youthRoom = Math.max(2, 24 - age) * 2.2
  const potentialRoll = randInt(4, Math.round(youthRoom + 8 + scoutBonus))
  const isGem = chance(0.06 + scoutBonus / 200)
  const potential = Math.min(96, overall + potentialRoll + (isGem ? randInt(6, 12) : 0))
  const id = uid('pl')
  const salary = playerMarketSalary(overall, region)
  const draft = {
    id,
    name,
    nickname,
    age,
    position: pick(POSITIONS),
    overall,
    potential,
    morale: randInt(55, 85),
    ownership: 0,
    salary,
    contractYears: 3,
    club: pick(CLUBS_BY_REGION[region]),
    region,
    trainingXp: 0,
    hype: 0,
    signedAt: 0,
    personality: personalityFromId(id),
    form: DEFAULT_FORM,
  }
  return { ...draft, clauses: defaultClauses(salary, playerMarketValue({ ...draft })) }
}

/** Luvas pedidas pela família/atleta para assinar com a agência. */
export const signingFeeFor = (player: AgentPlayer): number => Math.round(playerMarketValue(player) * 0.12 + 300)

/** Opções de percentual de passe que a agência pode comprar ao assinar. */
export const OWNERSHIP_OPTIONS = [20, 50, 80] as const

export const SCOUTED_LIFETIME_MS = 10 * 60 * 1000

export const createScouted = (region: RegionId, scoutBonus: number, now: number): ScoutedPlayer => {
  const player = generateProspect(region, scoutBonus)
  return { player, signingFee: signingFeeFor(player), expiresAt: now + SCOUTED_LIFETIME_MS }
}

/** Dois garotos já indicados no começo da carreira para o jogador ter com o que trabalhar. */
export const createStartingScouted = (now: number): ScoutedPlayer[] => [
  createScouted('varzea', 4, now),
  createScouted('varzea', 0, now),
]
