import type { FootballTraits } from './football'

export type AgentRankId = 'olheiro-varzea' | 'agente-local' | 'empresario-serie-b' | 'tubarao-serie-a' | 'superagente-fifa'

export interface AgentRank {
  id: AgentRankId
  index: number
  name: string
  minPrestige: number
}

export interface AgentAttributes {
  labia: number
  contatos: number
  olhoClinico: number
  frieza: number
}

export type AgentAttributeKey = keyof AgentAttributes

export interface AgentResources {
  cleanCash: number
  dirtyCash: number
  energy: number
  maxEnergy: number
  prestige: number
  risk: number
}

export interface AgentProfile {
  agencyName: string
  agentName: string
  startedAt: number
}

export type RegionId = 'varzea' | 'estadual' | 'serie-b' | 'serie-a' | 'america-sul' | 'europa'

export interface Region {
  id: RegionId
  name: string
  short: string
  description: string
  minRank: number
  valueMultiplier: number
  minOverall: number
  overallRange: [number, number]
  ageRange: [number, number]
  salaryBase: number
  trainingCost: number
}

export type ActionCategory = 'scouting' | 'imprensa' | 'politica' | 'transferencia' | 'esquema'

export type ActionEffect = 'none' | 'discover-player' | 'hype-player' | 'morale-player' | 'cool-risk' | 'soften-risk'

export interface AgentAction {
  id: string
  name: string
  description: string
  category: ActionCategory
  region: RegionId
  minRank: number
  energyCost: number
  cashCost: number
  cooldown: number
  baseChance: number
  attribute: AgentAttributeKey
  cleanReward: [number, number]
  dirtyReward: [number, number]
  prestige: number
  riskOnSuccess: number
  riskOnFail: number
  failCashLoss: number
  effect: ActionEffect
  successText: string
  failText: string
}

export type Position = 'GOL' | 'ZAG' | 'LAT' | 'VOL' | 'MEI' | 'PNT' | 'ATA'

export interface AgentPlayer extends FootballTraits {
  id: string
  /** Vínculo com o banco de jogadores reais (`src/data/realPlayers.ts`); ausente nos atletas gerados. */
  realId?: string
  name: string
  nickname: string
  age: number
  position: Position
  overall: number
  potential: number
  morale: number
  ownership: number
  salary: number
  contractYears: number
  club: string
  region: RegionId
  trainingXp: number
  hype: number
  signedAt: number
}

export interface ScoutedPlayer {
  player: AgentPlayer
  signingFee: number
  expiresAt: number
}

export type BusinessIcon = 'school' | 'newspaper' | 'stethoscope' | 'megaphone' | 'shield'

export interface BusinessDef {
  id: string
  name: string
  description: string
  icon: BusinessIcon
  minRank: number
  baseCost: number
  costGrowth: number
  maxLevel: number
  launderPerMin: number
  launderFee: number
  incomePerMin: number
  riskReductionPerMin: number
  moralePerMin: number
}

export type ItemCategory = 'consumivel' | 'relogio' | 'carro' | 'imovel' | 'aviao'

export interface ItemDef {
  id: string
  name: string
  description: string
  category: ItemCategory
  minRank: number
  price: number
  bonuses: Partial<AgentAttributes>
  energy: number
  maxEnergyBonus: number
}

export interface StaffDef {
  id: string
  name: string
  description: string
  minRank: number
  hireCost: number
  salaryPerMin: number
  successBonus: number
  riskDecayPerMin: number
  scoutBonus: number
  launderBonus: number
  bonuses: Partial<AgentAttributes>
}

export type NewsTone = 'good' | 'bad' | 'neutral' | 'scandal'

export interface NewsItem {
  id: string
  at: number
  headline: string
  tone: NewsTone
}

export interface RandomEventEffect {
  cleanCash?: number
  dirtyCash?: number
  risk?: number
  prestige?: number
  energy?: number
  morale?: number
}

export interface RandomEventDef {
  id: string
  headline: string
  tone: NewsTone
  minRank: number
  weight: number
  effect: RandomEventEffect
}

export interface ActionResult {
  actionId: string
  success: boolean
  text: string
  clean: number
  dirty: number
  prestige: number
  risk: number
  at: number
}

export interface AgentStats {
  actionsDone: number
  actionsFailed: number
  totalEarnedClean: number
  totalEarnedDirty: number
  totalLaundered: number
  playersSigned: number
  playersSold: number
  biggestSale: number
  windowSales: number
  suspensions: number
  raids: number
}

/** Proposta de um clube pelo passe de um atleta da agência. */
export interface AgentOffer {
  id: string
  playerId: string
  club: string
  region: RegionId
  /** Valor pelo passe inteiro (100%). */
  fee: number
  expiresAt: number
  /** Proposta do clube que você preside no Modo Cartola. */
  fromUserClub?: boolean
}
