import type { Position } from './agent'
import type { BadgePattern } from './clubs'
import type { FootballTraits } from './football'

export type LeagueDivisionId = 'serie-d' | 'serie-c' | 'serie-b' | 'serie-a'
export type DivisionId = LeagueDivisionId | 'libertadores'

export interface Division {
  id: DivisionId
  name: string
  short: string
  tier: number
}

export interface LeagueRules {
  id: LeagueDivisionId
  promote: number
  relegate: number
  libertadoresSpots: number
  tvPerRound: number
  ticketPrice: number
  championPrize: number
  baseStrength: [number, number]
}

export interface ClubColors {
  primary: string
  secondary: string
  tertiary?: string
  /** Padrão do escudo vetorial (padrão: diagonal). */
  pattern?: BadgePattern
}

export interface PresidentProfile {
  presidentName: string
  clubName: string
  clubShort: string
  colors: ClubColors
  startedAt: number
  /** Id do clube real assumido (ausente em clube próprio e saves antigos). */
  realClubId?: string
  city?: string
  state?: string
  /** Estádio real do clube (nome e capacidade). */
  stadiumName?: string
  stadiumCapacity?: number
}

export interface PresidentResources {
  clubVault: number
  personalWealth: number
  politicalEnergy: number
  maxPoliticalEnergy: number
  approval: number
  mediaPressure: number
  /** Investigação de 0 a 100: sobe com crimes; consequências no submundo. */
  investigation: number
}

export interface RivalClub {
  id: string
  name: string
  short: string
  strength: number
  color: string
  /** Clube real de origem (saves antigos têm rivais fictícios sem esse campo). */
  realId?: string
  colors?: ClubColors
  stadium?: string
  /** Clássico contra o clube do usuário. */
  derby?: boolean
  /** Prestígio (1–100); no Estadual os grandes poupam titulares na fase de grupos. */
  prestige?: number
}

export interface SquadPlayer extends FootballTraits {
  id: string
  name: string
  nickname: string
  age: number
  position: Position
  overall: number
  salary: number
  morale: number
  workRate: number
  fame: number
  isStar: boolean
  starter: boolean
  injuredRounds: number
  /** Temporadas restantes de contrato (0 = sai de graça na virada). */
  contractYears: number
  /** Rodadas de suspensão por cartão. */
  suspendedRounds: number
  /** Clube de origem (atletas do mercado). */
  fromClub?: string
  /** Id do jogador real (`src/data/realPlayers.ts`) quando o atleta existe de verdade. */
  realId?: string
}

/** Proposta de outro clube por um atleta do seu elenco. */
export interface IncomingOffer {
  id: string
  playerId: string
  club: string
  fee: number
  /** Rodada global em que a proposta expira. */
  expiresAt: number
}

export interface Coach {
  id: string
  name: string
  style: string
  quality: number
  salary: number
  hireCost: number
  moraleBonus: number
}

export type PoliticsCategory = 'conselho' | 'torcida' | 'federacao' | 'imprensa' | 'oposicao'

export interface PoliticalAction {
  id: string
  name: string
  description: string
  category: PoliticsCategory
  minTier: number
  energyCost: number
  vaultCost: number
  personalCost: number
  approval: number
  pressure: number
  refereeRounds: number
  morale: number
  scandalChance: number
  scandalApproval: number
  scandalPressure: number
  cooldownRounds: number
  successText: string
  scandalText: string
}

export interface StadiumLevel {
  level: number
  name: string
  capacity: number
  cost: number
  maintenance: number
}

export interface TrainingCenterLevel {
  level: number
  name: string
  cost: number
  maintenance: number
  growthChance: number
  moraleBonus: number
}

export interface MembershipLevel {
  level: number
  name: string
  cost: number
  memberMultiplier: number
  monthlyFee: number
}

export interface SponsorOffer {
  id: string
  name: string
  minTier: number
  perRound: number
  signingBonus: number
  minApproval: number
  rounds: number
  pressure: number
}

export interface CrisisEffects {
  vault?: number
  personal?: number
  approval?: number
  pressure?: number
  morale?: number
  energy?: number
  refereeRounds?: number
  removeStar?: boolean
  sellClub?: boolean
  squadOverall?: number
}

export interface CrisisOption {
  label: string
  description: string
  energyCost: number
  successChance: number
  success: CrisisEffects
  failure?: CrisisEffects
  successText: string
  failureText?: string
}

export type CrisisTrigger = 'random' | 'salary-late' | 'losing-streak' | 'derby' | 'saf' | 'high-pressure'

export interface CrisisDef {
  id: string
  title: string
  description: string
  trigger: CrisisTrigger
  minTier: number
  weight: number
  options: CrisisOption[]
}

export interface ActiveCrisis {
  uid: string
  crisisId: string
  round: number
  /** Multiplicador de valores em R$ conforme a divisão em que a crise surgiu. */
  scale: number
}

export interface TableRow {
  clubId: string
  played: number
  won: number
  drawn: number
  lost: number
  goalsFor: number
  goalsAgainst: number
  points: number
  form: ('W' | 'D' | 'L')[]
}

export interface Fixture {
  round: number
  home: string
  away: string
  homeGoals: number | null
  awayGoals: number | null
}

export type CupId = 'estadual' | 'copa-do-brasil' | 'libertadores'

export interface CupResult {
  stageIndex: number
  opponent: string
  goalsFor: number
  goalsAgainst: number
  won: boolean
  /** Decidido nos pênaltis. */
  penalties: boolean
}

export interface CupState {
  active: boolean
  stageIndex: number
  eliminated: boolean
  champion: boolean
  results: CupResult[]
}

/** Fase da temporada: o Estadual abre o ano, depois vem o Brasileiro (com as copas no meio da semana). */
export type SeasonPhase = 'estadual' | 'liga'

export type EstadualStage = 'grupos' | 'semi' | 'final' | 'encerrado'

export interface KnockoutTie {
  stage: 'semi' | 'final'
  home: string
  away: string
  homeGoals: number | null
  awayGoals: number | null
  /** Vencedor (inclusive nos pênaltis), quando o jogo já aconteceu. */
  winner: string | null
  penalties: boolean
}

export interface EstadualState {
  /** UF do campeonato. */
  state: string
  name: string
  /** Adversários do Estadual (ids `est-…`). */
  clubs: RivalClub[]
  /** Fase de grupos em turno único (rodada = data do Estadual). */
  fixtures: Fixture[]
  table: TableRow[]
  /** Próxima data da fase de grupos (1…). */
  matchday: number
  stage: EstadualStage
  knockout: KnockoutTie[]
  champion: string | null
  userEliminated: boolean
}

export interface MatchReport {
  round: number
  opponent: string
  home: boolean
  goalsFor: number
  goalsAgainst: number
  competition: 'liga' | 'copa' | 'estadual'
  attendance: number
  revenue: number
  highlights: string[]
}

export interface RoundFinance {
  round: number
  tickets: number
  members: number
  tv: number
  sponsor: number
  wages: number
  maintenance: number
  interest: number
  bonuses: number
  other: number
  net: number
}

export interface PresidentNews {
  id: string
  round: number
  season: number
  headline: string
  tone: 'good' | 'bad' | 'neutral' | 'scandal'
}

export type BonusLevel = 0 | 1 | 2 | 3

export interface PresidentStats {
  wins: number
  draws: number
  losses: number
  promotions: number
  relegations: number
  titles: number
  libertadores: number
  estaduais: number
  copasDoBrasil: number
  crisesSolved: number
  diverted: number
  impeachmentsSurvived: number
  seasonsCompleted: number
  schemesDone: number
  raids: number
  pointsDeducted: number
}

/** Esquemas armados para a próxima rodada. */
export interface PendingSchemes {
  fixRound: number | null
  betRound: number | null
  betStake: number
  malaRound: number | null
  malaClubId: string | null
}

export type GameOverReason = 'impeachment' | 'saf' | 'prisao'
