import { getBusiness } from '../data/agent/businesses'
import { getItem } from '../data/agent/items'
import { playerMarketValue } from '../data/agent/players'
import { getAgentRank, RANK_SCALE } from '../data/agent/ranks'
import { getNextRegion } from '../data/agent/regions'
import { getStaff } from '../data/agent/staff'
import type { AgentAction, AgentAttributes, AgentPlayer, AgentResources } from '../types/agent'
import { clamp } from './format'
import { at } from './safe'

/** Duração do ciclo de mercado (janela + período fechado) em segundos. */
export const WINDOW_CYCLE_SECONDS = 360
/** Quantos segundos do ciclo a janela de transferências fica aberta. */
export const WINDOW_OPEN_SECONDS = 120
export const ENERGY_REGEN_PER_SECOND = 1 / 3
export const BASE_RISK_DECAY_PER_MIN = 0.6
export const MAX_OFFLINE_SECONDS = 2 * 60 * 60
export const MAX_SCOUTED = 6
export const MAX_NEWS = 40
export const MANUAL_LAUNDER_FEE = 0.45
export const MANUAL_LAUNDER_RISK = 6
/** Risco a partir do qual a PF pode fazer operação na agência. */
export const PF_RAID_RISK = 80
/** Chance de operação por minuto com o risco acima do limite. */
export const PF_RAID_CHANCE_PER_MIN = 0.45
/** Depois de uma operação, a PF demora esse tempo (s) para voltar. */
export const PF_RAID_COOLDOWN_SECONDS = 240
/** Parte do dinheiro sujo apreendida numa operação. */
export const PF_RAID_SEIZE = 0.4

export const rosterLimit = (rankIndex: number): number => 4 + rankIndex * 3

export const effectiveAttributes = (base: AgentAttributes, items: string[], staff: string[]): AgentAttributes => {
  const result = { ...base }
  const add = (bonuses: Partial<AgentAttributes>) => {
    for (const key of Object.keys(bonuses) as (keyof AgentAttributes)[]) {
      result[key] += bonuses[key] ?? 0
    }
  }
  for (const id of items) {
    const def = getItem(id)
    if (def) add(def.bonuses)
  }
  for (const id of staff) {
    const def = getStaff(id)
    if (def) add(def.bonuses)
  }
  return result
}

export const effectiveMaxEnergy = (resources: AgentResources, items: string[]): number =>
  resources.maxEnergy + items.reduce((sum, id) => sum + (getItem(id)?.maxEnergyBonus ?? 0), 0)

export const staffTotals = (staff: string[]) =>
  staff.reduce(
    (acc, id) => {
      const def = getStaff(id)
      if (!def) return acc
      acc.successBonus += def.successBonus
      acc.riskDecayPerMin += def.riskDecayPerMin
      acc.scoutBonus += def.scoutBonus
      acc.launderBonus += def.launderBonus
      acc.salaryPerMin += def.salaryPerMin
      return acc
    },
    { successBonus: 0, riskDecayPerMin: 0, scoutBonus: 0, launderBonus: 0, salaryPerMin: 0 },
  )

export const actionSuccessChance = (
  action: AgentAction,
  attrs: AgentAttributes,
  staff: string[],
  prestige: number,
  risk: number,
): number => {
  const rank = getAgentRank(prestige)
  const attrBonus = (attrs[action.attribute] - 5) * 0.012
  const rankBonus = Math.max(0, rank.index - action.minRank) * 0.03
  const riskPenalty = risk > 60 ? (risk - 60) * 0.004 : 0
  return clamp(action.baseChance + attrBonus + rankBonus + staffTotals(staff).successBonus - riskPenalty, 0.05, 0.95)
}

/** Fator de redução do risco ganho, pela Frieza (até 50%). */
export const riskReduction = (frieza: number): number => 1 - clamp((frieza - 5) * 0.01, 0, 0.5)

export const scoutBonusFor = (attrs: AgentAttributes, staff: string[]): number =>
  staffTotals(staff).scoutBonus + Math.max(0, attrs.olhoClinico - 5) * 0.3

export interface WindowStatus {
  open: boolean
  secondsLeft: number
  cycleIndex: number
}

export const windowStatus = (now: number, anchor: number): WindowStatus => {
  const elapsed = Math.max(0, (now - anchor) / 1000)
  const cycleIndex = Math.floor(elapsed / WINDOW_CYCLE_SECONDS)
  const phase = elapsed - cycleIndex * WINDOW_CYCLE_SECONDS
  const open = phase < WINDOW_OPEN_SECONDS
  const secondsLeft = Math.ceil(open ? WINDOW_OPEN_SECONDS - phase : WINDOW_CYCLE_SECONDS - phase)
  return { open, secondsLeft, cycleIndex }
}

/** Número pseudoaleatório estável entre 0 e 1 a partir de uma string. */
export const stableRandom = (seed: string): number => {
  let h = 2166136261
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return ((h >>> 0) % 10000) / 10000
}

/** Oferta (por 100% do passe) que o mercado faz pelo atleta nesta janela. */
export const saleOffer = (player: AgentPlayer, labia: number, cycleIndex: number): number => {
  const roll = 0.85 + stableRandom(`${player.id}:${cycleIndex}`) * 0.4
  return Math.round(playerMarketValue(player) * roll * (1 + Math.max(0, labia - 5) * 0.004))
}

export interface TransferUpInfo {
  possible: boolean
  reason: string
  commission: number
  nextRegionName: string
}

export const transferUpInfo = (player: AgentPlayer, rankIndex: number, labia: number): TransferUpInfo => {
  const next = getNextRegion(player.region)
  if (!next) return { possible: false, reason: 'Já está no topo do mundo.', commission: 0, nextRegionName: '' }
  const minRank = Math.max(0, next.minRank - 1)
  if (rankIndex < minRank) {
    return { possible: false, reason: 'Sua patente ainda não abre portas lá.', commission: 0, nextRegionName: next.short }
  }
  if (player.overall < next.minOverall) {
    return { possible: false, reason: `Precisa de overall ${next.minOverall}.`, commission: 0, nextRegionName: next.short }
  }
  const futureValue = playerMarketValue({ ...player, region: next.id })
  const commission = Math.round(futureValue * 0.1 * (1 + Math.max(0, labia - 5) * 0.005))
  return { possible: true, reason: '', commission, nextRegionName: next.short }
}

export const lawyerCost = (prestige: number, cleanCash: number): number =>
  Math.round(Math.max(5000 * at(RANK_SCALE, getAgentRank(prestige).index), cleanCash * 0.15))

export const suspensionSeconds = (frieza: number): number => Math.round(Math.max(120, 300 - (frieza - 5) * 2))

export const businessPerMinute = (levels: Record<string, number>, launderBonus: number) => {
  let launder = 0
  let income = 0
  let riskReductionPerMin = 0
  let morale = 0
  let weightedFee = 0
  for (const [id, level] of Object.entries(levels)) {
    const def = getBusiness(id)
    if (!def || level <= 0) continue
    const cap = def.launderPerMin * level
    launder += cap
    weightedFee += cap * def.launderFee * (1 - Math.min(0.8, launderBonus))
    income += def.incomePerMin * level
    riskReductionPerMin += def.riskReductionPerMin * level
    morale += def.moralePerMin * level
  }
  return { launder, fee: launder > 0 ? weightedFee / launder : 0, income, riskReductionPerMin, morale }
}

/** Renda passiva de imagem/comissão gerada pela carteira por minuto. */
export const rosterIncomePerMin = (roster: AgentPlayer[]): number =>
  roster.reduce((sum, p) => sum + p.salary * 0.01 * (0.5 + p.ownership / 100), 0)
