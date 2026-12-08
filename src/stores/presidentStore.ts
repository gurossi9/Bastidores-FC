import { DEFAULT_FORM, normalizeTraits, updateForm } from '../lib/football'
import {
  createLiveMatch,
  resumeSecondHalf,
  setMentality as setLiveMentality,
  simulateToEnd,
  stepMinute,
  substitute,
  type LiveMatch,
  type Mentality,
} from '../lib/matchEngine'
import { fieldValue, type NegotiationStatus } from '../lib/negotiation'
import { arrayOr, at, finiteOr, intInRange, mergeNumbers, recordOr } from '../lib/safe'
import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import { buildRivals, divisionSeeds, isDerby, LIBERTADORES_CLUBS, realClubColors } from '../data/president/clubs'
import { derbyName, getRealClub } from '../data/realClubs'
import { clubStartFor } from '../lib/realClubSetup'
import {
  ALICIAR_STRENGTH,
  BET_ODDS,
  BET_SHARE,
  CRIMINAL_LAWYER,
  DELATION_CHANCE,
  DELATION_HEADLINES,
  FIX_EDGE,
  getScheme,
  INVESTIGATION_DECAY_PER_ROUND,
  JUSTICE_STAGES,
  MALA_EDGE,
  OPERATION_NAMES,
  PF_CONFISCATION,
  PF_SCHEME_BLOCK_ROUNDS,
  STJD_POINTS,
  THROW_EDGE,
  type SchemeId,
} from '../data/president/schemes'
import { CUP_ORDER, CUPS, cupOpponent, cupPrize, newCupState, seasonCups } from '../data/president/cups'
import { CRISES, getCrisis } from '../data/president/crises'
import {
  DEBT_INTEREST_PER_ROUND,
  DIVISION_SCALE,
  getDivision,
  IMPEACHMENT_THRESHOLD,
  LEAGUE_ORDER,
  LEAGUE_RULES,
  POLITICAL_ENERGY_PER_ROUND,
  PRESIDENT_STARTING_RESOURCES,
  ROUNDS_PER_SEASON,
  STARTING_DEBT,
} from '../data/president/divisions'
import {
  getSponsor,
  LOAN_BASE,
  LOAN_OPTIONS,
  MEMBERSHIP_LEVELS,
  STADIUM_LEVELS,
  TRAINING_CENTER_LEVELS,
} from '../data/president/infrastructure'
import {
  FLAVOR_EVENTS,
  fillPresidentTemplate,
  MATCH_HEADLINES,
  STAR_SIGNING_HEADLINES,
  type MatchOutcome,
} from '../data/president/headlines'
import { getPoliticalAction } from '../data/president/politics'
import {
  COACHES,
  generateMarket,
  generateSquadPlayer,
  generateStartingSquad,
  getCoach,
  MAX_SQUAD,
  MIN_SQUAD,
  transferValue,
} from '../data/president/squadPool'
import { buildRealSquad, realMarketPlayers } from '../lib/realSquad'
import { clamp, formatMoney } from '../lib/format'
import {
  applyResult,
  autoLineup,
  BONUS_BASE,
  effectiveStarters,
  emptyRow,
  expectedAttendance,
  matchRating,
  isAvailable,
  isWindowOpen,
  repairLineup,
  fanBaseFor,
  formPoints,
  generateFixtures,
  HOME_ADVANTAGE,
  membershipRevenuePerRound,
  REFEREE_EDGE,
  simulateScore,
  sortTable,
  teamStrength,
  ticketPrice,
  USER_CLUB_ID,
  wagesPerRound,
} from '../lib/presidentEngine'
import { chance, pick, randInt, uid, weightedPick } from '../lib/random'
import { sanitizeText, sanitizeTextOr } from '../utils/saveSecurity'
import type {
  ActiveCrisis,
  IncomingOffer,
  BonusLevel,
  ClubColors,
  CrisisDef,
  CrisisEffects,
  CrisisTrigger,
  Fixture,
  GameOverReason,
  LeagueDivisionId,
  CupId,
  CupResult,
  CupState,
  PendingSchemes,
  MatchReport,
  PresidentNews,
  PresidentProfile,
  PresidentResources,
  PresidentStats,
  RivalClub,
  RoundFinance,
  SquadPlayer,
  TableRow,
} from '../types/president'

export interface OpResult {
  ok: boolean
  message: string
}

/** Resultado de uma partida jogada ao vivo, aplicado na rodada. */
export interface ForcedResult {
  gf: number
  ga: number
  goals: { playerId: string; minute: number }[]
  played: string[]
  sentOff: string[]
  injured: string[]
}

export interface SeasonSummary {
  season: number
  division: LeagueDivisionId
  position: number
  outcome: 'campeao' | 'acesso' | 'rebaixado' | 'manteve'
  nextDivision: LeagueDivisionId
  prize: number
  libertadoresQualified: boolean
}

export interface PresidentPersistedState {
  profile: PresidentProfile | null
  resources: PresidentResources
  division: LeagueDivisionId
  season: number
  round: number
  totalRounds: number
  rivals: RivalClub[]
  fixtures: Fixture[]
  table: TableRow[]
  squad: SquadPlayer[]
  market: SquadPlayer[]
  coachId: string
  stadiumLevel: number
  ctLevel: number
  membershipLevel: number
  sponsorId: string | null
  sponsorRoundsLeft: number
  debt: number
  debtInterest: number
  fanBase: number
  bonusLevel: BonusLevel
  refereeRounds: number
  losingStreak: number
  crises: ActiveCrisis[]
  politicsCooldowns: Record<string, number>
  safOfferedSeason: number
  bonusClaimedSeason: number
  /** Atletas que não aceitam conversar até a rodada global indicada. */
  talksBlocked: Record<string, number>
  /** Propostas de outros clubes pelos seus atletas. */
  offers: IncomingOffer[]
  /** Partida ao vivo em andamento (salva para retomar). */
  liveMatch: LiveMatch | null
  nearImpeachment: boolean
  /** Copas da temporada (Estadual, Copa do Brasil e, se classificado, Libertadores). */
  cups: Partial<Record<CupId, CupState>>
  qualifiedLibertadores: boolean
  /** Esquemas armados para a rodada atual. */
  pendingSchemes: PendingSchemes
  /** Rodada global em que cada esquema (e o criminalista) volta a ficar disponível. */
  schemeCooldowns: Record<string, number>
  /** Patamar da investigação já disparado (0 a 3). */
  justiceLevel: number
  /** Esquemas travados até a rodada global indicada (depois de operação da PF). */
  schemesBlockedUntil: number
  lastReport: MatchReport | null
  finances: RoundFinance[]
  news: PresidentNews[]
  stats: PresidentStats
  gameOver: GameOverReason | null
  seasonSummary: SeasonSummary | null
}

interface PresidentState extends PresidentPersistedState {
  startCareer: (
    input: { presidentName: string; clubName: string; clubShort: string; colors: ClubColors; realClubId?: string },
    keepWealth?: number,
  ) => void
  resetCareer: () => void
  hydratePresident: (data: PresidentPersistedState) => void
  playRound: (forced?: ForcedResult) => OpResult
  startLiveMatch: () => OpResult
  liveAdvance: (minutes: number) => void
  liveResume: () => void
  liveMentality: (mentality: Mentality) => void
  liveSubstitute: (outId: string, inId: string) => void
  liveSimulateToEnd: () => void
  finishLiveMatch: () => OpResult
  toggleStarter: (playerId: string) => OpResult
  autoPick: () => void
  signFromMarket: (playerId: string, fee: Record<string, number>, contract: Record<string, number>) => OpResult
  acceptOffer: (offerId: string, fee?: number, kickback?: number) => OpResult
  rejectOffer: (offerId: string) => OpResult
  promoteYouth: () => OpResult
  /** Recebe um atleta comprado da sua própria agência (modo Empresário). */
  receiveFromAgency: (player: SquadPlayer, fee: number, agencyName: string) => OpResult
  sellPlayer: (playerId: string) => OpResult
  hireCoach: (coachId: string) => OpResult
  setBonusLevel: (level: BonusLevel) => void
  doPolitics: (actionId: string) => OpResult
  resolveCrisis: (crisisUid: string, optionIndex: number) => OpResult
  upgradeStadium: () => OpResult
  upgradeCT: () => OpResult
  upgradeMembership: () => OpResult
  signSponsor: (sponsorId: string) => OpResult
  takeLoan: (loanId: string) => OpResult
  payDebt: () => OpResult
  divertFunds: () => OpResult
  claimBonus: () => OpResult
  injectPersonal: () => OpResult
  dismissSeasonSummary: () => void
  renewContract: (playerId: string, values: Record<string, number>) => OpResult
  negotiationFailed: (playerId: string, status: NegotiationStatus, illegal: boolean) => void
  dismissReport: () => void
  restartSmallerClub: () => void
  runScheme: (id: SchemeId) => OpResult
  hireCriminalLawyer: () => OpResult
}

const emptyStats = (): PresidentStats => ({
  wins: 0,
  draws: 0,
  losses: 0,
  promotions: 0,
  relegations: 0,
  titles: 0,
  libertadores: 0,
  estaduais: 0,
  copasDoBrasil: 0,
  crisesSolved: 0,
  diverted: 0,
  impeachmentsSurvived: 0,
  seasonsCompleted: 0,
  schemesDone: 0,
  raids: 0,
  pointsDeducted: 0,
})

const fail = (message: string): OpResult => ({ ok: false, message })

const noSchemes = (): PendingSchemes => ({ fixRound: null, betRound: null, betStake: 0, malaRound: null, malaClubId: null })

/** Adversário da rodada atual (id). */
export const currentOpponentId = (s: Pick<PresidentPersistedState, 'fixtures' | 'round'>): string | null => {
  const f = s.fixtures.find((x) => x.round === s.round && (x.home === USER_CLUB_ID || x.away === USER_CLUB_ID))
  if (!f) return null
  return f.home === USER_CLUB_ID ? f.away : f.home
}

/** Concorrente direto: o clube logo acima na tabela (ou o vice, se você lidera), sem contar o adversário da rodada. */
export const directRivalId = (s: Pick<PresidentPersistedState, 'fixtures' | 'round' | 'table'>): string | null => {
  const opp = currentOpponentId(s)
  const sorted = sortTable(s.table).filter((r) => r.clubId !== opp)
  const idx = sorted.findIndex((r) => r.clubId === USER_CLUB_ID)
  if (idx < 0) return null
  const target = idx > 0 ? sorted[idx - 1] : sorted[idx + 1]
  return target?.clubId ?? null
}

const tierOf = (division: LeagueDivisionId): number => getDivision(division).tier

/** Torcida de clube real escala com o prestígio (clube próprio = 1). */
const prestigeFanFactor = (realClubId: string | undefined): number => {
  const real = getRealClub(realClubId)
  return real ? 0.6 + real.prestige / 100 : 1
}

const scaleOf = (division: LeagueDivisionId): number => DIVISION_SCALE[division]

const buildSeason = (division: LeagueDivisionId, season: number, userRealId?: string | null) => {
  const rivals = buildRivals(division, season, userRealId)
  const ids = [USER_CLUB_ID, ...rivals.map((r) => r.id)]
  return { rivals, fixtures: generateFixtures(ids), table: ids.map(emptyRow) }
}

const blankState = (): PresidentPersistedState => ({
  profile: null,
  resources: { ...PRESIDENT_STARTING_RESOURCES },
  division: 'serie-d',
  season: 1,
  round: 1,
  totalRounds: 0,
  rivals: [],
  fixtures: [],
  table: [],
  squad: [],
  market: [],
  coachId: 'interino',
  stadiumLevel: 0,
  ctLevel: 0,
  membershipLevel: 0,
  sponsorId: null,
  sponsorRoundsLeft: 0,
  debt: 0,
  debtInterest: DEBT_INTEREST_PER_ROUND,
  fanBase: fanBaseFor(4, 0),
  bonusLevel: 1,
  refereeRounds: 0,
  losingStreak: 0,
  crises: [],
  politicsCooldowns: {},
  safOfferedSeason: 0,
  bonusClaimedSeason: 0,
  talksBlocked: {},
  offers: [],
  liveMatch: null,
  nearImpeachment: false,
  cups: {},
  qualifiedLibertadores: false,
  pendingSchemes: noSchemes(),
  schemeCooldowns: {},
  justiceLevel: 0,
  schemesBlockedUntil: 0,
  lastReport: null,
  finances: [],
  news: [],
  stats: emptyStats(),
  gameOver: null,
  seasonSummary: null,
})

export const PRESIDENT_DEFAULTS: PresidentPersistedState = blankState()

const isLiveMatch = (v: unknown): v is LiveMatch => {
  if (typeof v !== 'object' || v === null) return false
  const m = v as Partial<LiveMatch>
  return (
    Array.isArray(m.onField) &&
    Array.isArray(m.bench) &&
    Array.isArray(m.events) &&
    typeof m.minute === 'number' &&
    typeof m.opponentId === 'string'
  )
}

const normalizeSquadPlayer = (p: SquadPlayer): SquadPlayer => ({
  ...normalizeTraits(p, transferValue(p)),
  contractYears: intInRange((p as Partial<SquadPlayer>).contractYears, 0, 6, 2),
  suspendedRounds: intInRange((p as Partial<SquadPlayer>).suspendedRounds, 0, 10, 0),
})

const sanitizeSchemes = (raw: unknown): PendingSchemes => {
  const d = recordOr<unknown>(raw)
  const roundOrNull = (v: unknown) =>
    typeof v === 'number' && Number.isFinite(v) ? intInRange(v, 1, ROUNDS_PER_SEASON, 1) : null
  return {
    fixRound: roundOrNull(d.fixRound),
    betRound: roundOrNull(d.betRound),
    betStake: Math.max(0, finiteOr(d.betStake, 0)),
    malaRound: roundOrNull(d.malaRound),
    malaClubId: typeof d.malaClubId === 'string' ? d.malaClubId : null,
  }
}

/** Normaliza um estado salvo (versão antiga, editado ou corrompido) para valores sempre válidos. */
export const sanitizePresident = (raw: unknown): PresidentPersistedState => {
  const base = blankState()
  const data = recordOr<unknown>(raw) as Partial<PresidentPersistedState>
  const fixtures = arrayOr<Fixture>(data.fixtures)
  if (!data.profile || fixtures.length === 0) return base
  const division = LEAGUE_ORDER.includes(data.division as LeagueDivisionId) ? (data.division as LeagueDivisionId) : base.division
  // Copas: saves antigos tinham só a Libertadores num campo próprio.
  const legacy = (data as { libertadores?: unknown }).libertadores
  const rawCups = recordOr<unknown>(data.cups)
  if (legacy && !rawCups.libertadores) rawCups.libertadores = legacy
  const cups: Partial<Record<CupId, CupState>> = {}
  for (const id of CUP_ORDER) {
    const c = rawCups[id]
    if (typeof c !== 'object' || c === null) continue
    const cs = c as Partial<CupState>
    cups[id] = {
      active: Boolean(cs.active),
      stageIndex: intInRange(cs.stageIndex, 0, CUPS[id].stages.length, 0),
      eliminated: Boolean(cs.eliminated),
      champion: Boolean(cs.champion),
      results: arrayOr<CupResult>(cs.results).map((r, i) => ({
        stageIndex: typeof r.stageIndex === 'number' ? r.stageIndex : i,
        opponent: String(r.opponent ?? '?'),
        goalsFor: finiteOr(r.goalsFor, 0),
        goalsAgainst: finiteOr(r.goalsAgainst, 0),
        won: Boolean(r.won),
        penalties: Boolean(r.penalties),
      })),
    }
  }
  // Save anterior às copas nacionais: entra nas que ainda não começaram nesta temporada.
  if (data.cups === undefined) {
    const round = finiteOr(data.round, 1)
    if (round <= CUPS.estadual.rounds[0]!) cups.estadual = newCupState()
    if (round <= CUPS['copa-do-brasil'].rounds[0]!) cups['copa-do-brasil'] = newCupState()
  }
  const rawProfile = data.profile as PresidentProfile
  return {
    ...base,
    ...data,
    profile: {
      ...rawProfile,
      presidentName: sanitizeTextOr(rawProfile.presidentName, 'Presidente', 32),
      clubName: sanitizeTextOr(rawProfile.clubName, 'Clube', 40),
      clubShort: sanitizeText(rawProfile.clubShort, 3).replace(/[^A-Za-zÀ-ÿ0-9]/g, '').toUpperCase() || 'CLB',
    },
    division,
    fixtures,
    rivals: arrayOr(data.rivals),
    table: arrayOr(data.table),
    squad: arrayOr<SquadPlayer>(data.squad).map(normalizeSquadPlayer),
    market: arrayOr<SquadPlayer>(data.market).map(normalizeSquadPlayer),
    crises: arrayOr(data.crises),
    finances: arrayOr(data.finances),
    news: arrayOr(data.news),
    politicsCooldowns: recordOr(data.politicsCooldowns),
    talksBlocked: recordOr(data.talksBlocked),
    offers: arrayOr<IncomingOffer>(data.offers),
    liveMatch: isLiveMatch(data.liveMatch) ? data.liveMatch : null,
    resources: mergeNumbers(base.resources, data.resources),
    stats: mergeNumbers(base.stats, data.stats),
    season: intInRange(data.season, 1, 9999, 1),
    round: intInRange(data.round, 1, ROUNDS_PER_SEASON, 1),
    totalRounds: intInRange(data.totalRounds, 0, 1e7, 0),
    stadiumLevel: intInRange(data.stadiumLevel, 0, STADIUM_LEVELS.length - 1, 0),
    ctLevel: intInRange(data.ctLevel, 0, TRAINING_CENTER_LEVELS.length - 1, 0),
    membershipLevel: intInRange(data.membershipLevel, 0, MEMBERSHIP_LEVELS.length - 1, 0),
    bonusLevel: intInRange(data.bonusLevel, 0, 3, 1) as BonusLevel,
    coachId: COACHES.some((c) => c.id === data.coachId) ? (data.coachId as string) : base.coachId,
    sponsorId: data.sponsorId && getSponsor(data.sponsorId) ? data.sponsorId : null,
    sponsorRoundsLeft: intInRange(data.sponsorRoundsLeft, 0, 100, 0),
    debt: Math.max(0, finiteOr(data.debt, base.debt)),
    debtInterest: finiteOr(data.debtInterest, base.debtInterest),
    fanBase: Math.max(1000, finiteOr(data.fanBase, base.fanBase)),
    refereeRounds: intInRange(data.refereeRounds, 0, 100, 0),
    losingStreak: intInRange(data.losingStreak, 0, 1000, 0),
    cups,
    pendingSchemes: sanitizeSchemes(data.pendingSchemes),
    schemeCooldowns: recordOr(data.schemeCooldowns),
    justiceLevel: intInRange(data.justiceLevel, 0, 3, 0),
    schemesBlockedUntil: intInRange(data.schemesBlockedUntil, 0, 1e7, 0),
    gameOver: data.gameOver === 'impeachment' || data.gameOver === 'saf' || data.gameOver === 'prisao' ? data.gameOver : null,
  }
}

const makeNews = (s: { round: number; season: number }, headline: string, tone: PresidentNews['tone']): PresidentNews => ({
  id: uid('pnews'),
  round: s.round,
  season: s.season,
  headline,
  tone,
})

/**
 * Separação estrita de narrativa: notícias de ilícitos (aposta, manipulação, inquérito, prisão) nunca
 * citam o nome de um clube real. Quando o personagem preside um clube real, o texto fala só do
 * personagem fictício e da consultoria de fachada dele.
 */
const crimeClubRef = (s: PresidentPersistedState): string =>
  s.profile?.realClubId ? `o time presidido por ${s.profile.presidentName}` : `o ${s.profile?.clubName ?? 'clube'}`

const clubName = (s: PresidentPersistedState, id: string): string =>
  id === USER_CLUB_ID ? (s.profile?.clubName ?? 'Seu clube') : (s.rivals.find((r) => r.id === id)?.name ?? id)

/** Aplica efeitos de crise/política nos recursos. */
const applyEffects = (
  s: PresidentPersistedState,
  e: CrisisEffects,
  scale: number,
): Pick<PresidentPersistedState, 'resources' | 'squad' | 'refereeRounds'> => {
  const r = { ...s.resources }
  if (e.vault) r.clubVault += e.vault * scale
  if (e.personal) r.personalWealth = Math.max(0, r.personalWealth + e.personal * scale)
  if (e.approval) r.approval = clamp(r.approval + e.approval, 0, 100)
  if (e.pressure) r.mediaPressure = clamp(r.mediaPressure + e.pressure, 0, 100)
  if (e.energy) r.politicalEnergy = clamp(r.politicalEnergy + e.energy, 0, r.maxPoliticalEnergy)
  let squad = s.squad
  if (e.morale) squad = squad.map((p) => ({ ...p, morale: clamp(p.morale + (e.morale ?? 0), 0, 100) }))
  if (e.squadOverall) squad = squad.map((p) => ({ ...p, overall: clamp(p.overall + (e.squadOverall ?? 0), 30, 95) }))
  if (e.removeStar) {
    const star = [...squad].filter((p) => p.isStar).sort((a, b) => b.fame - a.fame)[0]
    if (star) squad = squad.filter((p) => p.id !== star.id)
  }
  return { resources: r, squad, refereeRounds: s.refereeRounds + (e.refereeRounds ?? 0) }
}

const pickCrisis = (trigger: CrisisTrigger, tier: number, active: ActiveCrisis[]): CrisisDef | null => {
  const activeIds = new Set(active.map((c) => c.crisisId))
  const pool = CRISES.filter((c) => c.trigger === trigger && tier <= c.minTier && !activeIds.has(c.id))
  return pool.length ? weightedPick(pool) : null
}

/** Garoto da base: barato, cru e com contrato curto. */
const youthPlayer = (division: LeagueDivisionId): SquadPlayer => {
  const base = generateSquadPlayer(division, pick(['ZAG', 'LAT', 'VOL', 'MEI', 'PNT', 'ATA'] as const), -6)
  return {
    ...base,
    age: randInt(17, 19),
    contractYears: 2,
    fame: 0,
    fromClub: 'Base do clube',
    salary: Math.round(base.salary * 0.5),
  }
}

/** O jogo desta rodada é clássico? (pipoqueiros sentem, raçudos crescem) */
const nextIsBigGame = (s: PresidentPersistedState): boolean => {
  const f = s.fixtures.find((x) => x.round === s.round && (x.home === USER_CLUB_ID || x.away === USER_CLUB_ID))
  if (!f) return false
  return isDerby(s.rivals, f.home === USER_CLUB_ID ? f.away : f.home)
}

const SCORER_WEIGHT: Record<string, number> = { ATA: 5, PNT: 4, MEI: 3, VOL: 1, LAT: 1, ZAG: 1, GOL: 0 }

const pickScorer = (starters: SquadPlayer[]): SquadPlayer | null => {
  const weighted = starters.map((p) => ({ p, weight: (SCORER_WEIGHT[p.position] ?? 1) * (p.overall / 50) * (p.form / 6.5) }))
  const valid = weighted.filter((w) => w.weight > 0)
  return valid.length ? weightedPick(valid).p : null
}

export const usePresidentStore = create<PresidentState>()(
  persist(
    (set, get) => ({
      ...blankState(),

      startCareer: ({ presidentName, clubName: name, clubShort, colors, realClubId }, keepWealth) => {
        const real = getRealClub(realClubId)
        const base = blankState()
        if (real) {
          const start = clubStartFor(real)
          const profile: PresidentProfile = {
            presidentName: sanitizeTextOr(presidentName, 'Presidente', 32),
            clubName: real.name,
            clubShort: real.short,
            colors: realClubColors(real),
            startedAt: Date.now(),
            realClubId: real.id,
            city: real.city,
            state: real.state,
            stadiumName: real.stadium,
            stadiumCapacity: real.capacity,
          }
          set({
            ...base,
            ...buildSeason(start.division, 1, real.id),
            division: start.division,
            profile,
            squad: autoLineup(buildRealSquad(real.id, start.division, start.squadBonus) ?? generateStartingSquad(start.division, start.squadBonus)),
            debt: start.debt,
            debtInterest: start.debtInterest,
            stadiumLevel: start.stadiumLevel,
            ctLevel: start.ctLevel,
            membershipLevel: start.membershipLevel,
            fanBase: start.fanBase,
            market: [...generateMarket(start.division, 1, [], real.id), ...realMarketPlayers(start.division, 1, real.id)],
            cups: seasonCups(false),
            resources: {
              ...base.resources,
              clubVault: start.clubVault,
              approval: start.approval,
              mediaPressure: start.mediaPressure,
              personalWealth: keepWealth ?? base.resources.personalWealth,
            },
            news: [
              makeNews(
                { round: 1, season: 1 },
                `${profile.presidentName} toma posse: ${start.headline} Dívida de ${formatMoney(start.debt)}.`,
                'neutral',
              ),
            ],
          })
          return
        }
        const season = buildSeason('serie-d', 1)
        const squad = autoLineup(generateStartingSquad())
        const profile: PresidentProfile = {
          presidentName: sanitizeTextOr(presidentName, 'Presidente', 32),
          clubName: sanitizeTextOr(name, 'Clube', 40),
          clubShort: sanitizeText(clubShort, 3).replace(/[^A-Za-zÀ-ÿ0-9]/g, '').toUpperCase() || 'CLB',
          colors,
          startedAt: Date.now(),
        }
        set({
          ...base,
          ...season,
          profile,
          squad,
          debt: STARTING_DEBT,
          market: generateMarket('serie-d', 1, []),
          cups: seasonCups(false),
          resources: {
            ...base.resources,
            personalWealth: keepWealth ?? base.resources.personalWealth,
          },
          news: [
            makeNews(
              { round: 1, season: 1 },
              `${profile.presidentName} toma posse no ${profile.clubName} com dívida de ${formatMoney(STARTING_DEBT)}, estádio caindo aos pedaços e promessa de "choque de gestão".`,
              'neutral',
            ),
          ],
        })
      },

      resetCareer: () => set({ ...blankState() }),

      hydratePresident: (data) => set(sanitizePresident(data)),

      playRound: (forced) => {
        const s = get()
        if (!s.profile) return fail('Nenhuma gestão em andamento.')
        if (s.gameOver) return fail('Sua gestão terminou.')
        if (s.crises.length > 0) return fail('Resolva as crises do gabinete antes da próxima rodada.')
        // Faltando gente apta, o clube sobe garotos da base para completar o time (nunca trava a temporada).
        const fitCount = s.squad.filter(isAvailable).length
        if (fitCount < 11 || s.squad.length < MIN_SQUAD) {
          const needed = Math.max(11 - fitCount, MIN_SQUAD - s.squad.length)
          const youth = Array.from({ length: needed }, () => youthPlayer(s.division))
          const promoted = { ...s, squad: autoLineup([...s.squad, ...youth]) }
          set({
            squad: promoted.squad,
            news: [
              makeNews(
                s,
                `Sem gente para escalar, o ${s.profile.clubName} sobe ${needed} garoto(s) da base. As mães já estão no grupo da família.`,
                'neutral',
              ),
              ...s.news,
            ].slice(0, 50),
          })
          return get().playRound(forced)
        }

        const rules = LEAGUE_RULES[s.division]
        const tier = tierOf(s.division)
        const scale = scaleOf(s.division)
        const round = s.round
        const news: PresidentNews[] = []
        const ctx = { round, season: s.season }
        const strength = teamStrength(s.squad, s.coachId, s.bonusLevel, nextIsBigGame(s))
        const starters = forced ? s.squad.filter((p) => forced.played.includes(p.id)) : effectiveStarters(s.squad)
        const ref = s.refereeRounds > 0 ? REFEREE_EDGE : 0
        const ps = s.pendingSchemes

        // ── Rodada da liga
        let table = s.table
        let userFixture: Fixture | null = null
        const fixtures = s.fixtures.map((f) => {
          if (f.round !== round) return f
          const strengthOf = (id: string) =>
            id === USER_CLUB_ID ? strength.total : (s.rivals.find((r) => r.id === id)?.strength ?? 50)
          let edge = strengthOf(f.home) - strengthOf(f.away) + HOME_ADVANTAGE
          if (f.home === USER_CLUB_ID) edge += ref
          if (f.away === USER_CLUB_ID) edge -= ref
          // Esquemas da rodada: jogo combinado, jogo entregue e mala branca no concorrente.
          const schemeEdge = (ps.fixRound === round ? FIX_EDGE : 0) - (ps.betRound === round ? THROW_EDGE : 0)
          if (f.home === USER_CLUB_ID) edge += schemeEdge
          if (f.away === USER_CLUB_ID) edge -= schemeEdge
          if (ps.malaRound === round && ps.malaClubId) {
            if (f.home === ps.malaClubId) edge -= MALA_EDGE
            if (f.away === ps.malaClubId) edge += MALA_EDGE
          }
          const isUser = f.home === USER_CLUB_ID || f.away === USER_CLUB_ID
          const [hg, ag] =
            isUser && forced ? (f.home === USER_CLUB_ID ? [forced.gf, forced.ga] : [forced.ga, forced.gf]) : simulateScore(edge)
          table = applyResult(table, f.home, f.away, hg, ag)
          const played = { ...f, homeGoals: hg, awayGoals: ag }
          if (f.home === USER_CLUB_ID || f.away === USER_CLUB_ID) userFixture = played
          return played
        })
        if (!userFixture) return fail('Calendário inválido.')
        const uf = userFixture as Fixture
        const home = uf.home === USER_CLUB_ID
        const opponentId = home ? uf.away : uf.home
        const gf = (home ? uf.homeGoals : uf.awayGoals) ?? 0
        const ga = (home ? uf.awayGoals : uf.homeGoals) ?? 0
        const derby = isDerby(s.rivals, opponentId)
        const result: 'W' | 'D' | 'L' = gf > ga ? 'W' : gf === ga ? 'D' : 'L'

        const highlights: string[] = []
        const goals = forced
          ? forced.goals.map((g) => ({ minute: g.minute, scorer: s.squad.find((p) => p.id === g.playerId) ?? null }))
          : Array.from({ length: gf }, () => ({ minute: randInt(1, 90), scorer: pickScorer(starters) })).sort(
              (a, b) => a.minute - b.minute,
            )
        const goalsBy: Record<string, number> = {}
        for (const g of goals) {
          if (g.scorer) goalsBy[g.scorer.id] = (goalsBy[g.scorer.id] ?? 0) + 1
          highlights.push(`⚽ ${g.scorer?.nickname ?? 'Gol contra'} ${g.minute}'`)
        }
        if (ref > 0 && chance(0.5)) highlights.push('🟨 Arbitragem "caseira" ajudou em lances capitais')
        if (derby) {
          const label = derbyName(s.profile.realClubId, s.rivals.find((r) => r.id === opponentId)?.realId)
          highlights.push(label ? `🔥 Clássico: ${label}` : '🔥 Clássico regional')
        }

        // ── Copas no meio da semana (Estadual, Copa do Brasil, Libertadores)
        const cups: Partial<Record<CupId, CupState>> = { ...s.cups }
        let cupPrizes = 0
        const cupLines: string[] = []
        const cupTitles: CupId[] = []
        for (const id of CUP_ORDER) {
          const cup = cups[id]
          const def = CUPS[id]
          if (!cup || !cup.active || cup.eliminated || cup.champion) continue
          if (def.rounds[cup.stageIndex] !== round) continue
          const stage = def.stages[cup.stageIndex] ?? ''
          const opp = cupOpponent(id, cup.stageIndex, s.division, {
            userRealId: s.profile.realClubId ?? null,
            state: s.profile.state ?? null,
          })
          const cupStrength = teamStrength(
            s.squad,
            s.coachId,
            s.bonusLevel,
            def.bigGame && cup.stageIndex >= def.stages.length - 2,
          ).total
          const [a, b] = simulateScore(
            // Jogo único: quando o seu time é o azarão, a diferença técnica pesa menos (zebra).
            (cupStrength < opp.strength ? (cupStrength - opp.strength) * def.upset : cupStrength - opp.strength) +
              ref * 0.5 +
              (chance(0.5) ? HOME_ADVANTAGE / 2 : -HOME_ADVANTAGE / 2),
          )
          const penalties = a === b
          const won = a > b || (penalties && chance(0.5))
          const lastStage = cup.stageIndex === def.stages.length - 1
          const prize = won ? cupPrize(id, cup.stageIndex, s.division) : 0
          cupPrizes += prize
          cups[id] = {
            ...cup,
            results: [
              ...cup.results,
              { stageIndex: cup.stageIndex, opponent: opp.name, goalsFor: a, goalsAgainst: b, won, penalties },
            ],
            stageIndex: won && !lastStage ? cup.stageIndex + 1 : cup.stageIndex,
            eliminated: !won,
            champion: won && lastStage,
          }
          if (won && lastStage) cupTitles.push(id)
          cupLines.push(
            `🏆 ${def.short} (${stage}) ${a} × ${b} ${opp.name}${penalties ? ` · ${won ? 'classificado' : 'eliminado'} nos pênaltis` : won ? ' · classificado' : ' · eliminado'}`,
          )
          news.push(
            makeNews(
              ctx,
              won
                ? lastStage
                  ? id === 'libertadores'
                    ? `CAMPEÃO DA AMÉRICA! ${s.profile.clubName} vence o ${opp.name} e conquista a Libertadores!`
                    : `É CAMPEÃO! ${s.profile.clubName} vence o ${opp.name} e levanta a taça da ${def.name}!`
                  : `${def.short}: ${s.profile.clubName} passa pelo ${opp.name} (${stage}) e embolsa ${formatMoney(prize)}.`
                : `${def.short}: ${s.profile.clubName} cai para o ${opp.name} na ${stage.toLowerCase()}${penalties ? ', nos pênaltis' : ''}.`,
              won ? 'good' : 'bad',
            ),
          )
        }

        // ── Finanças da rodada
        const userRow = table.find((r) => r.clubId === USER_CLUB_ID) ?? emptyRow(USER_CLUB_ID)
        const starFame = s.squad.filter((p) => p.isStar).reduce((sum, p) => sum + p.fame, 0)
        const attendance = home
          ? expectedAttendance({
              fanBase: s.fanBase,
              approval: s.resources.approval,
              formPoints: formPoints(userRow.form),
              stadiumLevel: s.stadiumLevel,
              starFame,
              derby,
            })
          : 0
        const sponsor = s.sponsorId && s.sponsorRoundsLeft > 0 ? getSponsor(s.sponsorId) : undefined
        const finance: RoundFinance = {
          round,
          tickets: attendance * ticketPrice(s.division),
          members: membershipRevenuePerRound(s.fanBase, s.membershipLevel, s.resources.approval),
          tv: rules.tvPerRound,
          sponsor: sponsor?.perRound ?? 0,
          wages: wagesPerRound(s.squad, s.coachId),
          maintenance: at(STADIUM_LEVELS, s.stadiumLevel).maintenance + at(TRAINING_CENTER_LEVELS, s.ctLevel).maintenance,
          interest: Math.round(s.debt * s.debtInterest),
          bonuses: result === 'W' ? s.bonusLevel * BONUS_BASE[s.division] * 11 : 0,
          other: cupPrizes,
          net: 0,
        }
        finance.net =
          finance.tickets +
          finance.members +
          finance.tv +
          finance.sponsor +
          finance.other -
          finance.wages -
          finance.maintenance -
          finance.interest -
          finance.bonuses

        const res = { ...s.resources }
        res.clubVault += finance.net
        res.politicalEnergy = Math.min(res.maxPoliticalEnergy, res.politicalEnergy + POLITICAL_ENERGY_PER_ROUND)
        res.mediaPressure = clamp(res.mediaPressure - 2, 0, 100)

        // ── Efeitos do resultado
        let moraleDelta = 0
        const stats = { ...s.stats }
        let losingStreak = s.losingStreak
        if (result === 'W') {
          stats.wins += 1
          res.approval += 3 + (derby ? 3 : 0)
          moraleDelta = 4 + s.bonusLevel * 2
          losingStreak = 0
        } else if (result === 'D') {
          stats.draws += 1
          moraleDelta = s.bonusLevel > 0 ? -1 : -2
        } else {
          stats.losses += 1
          res.approval -= 3 + (derby ? 3 : 0) + (ga - gf >= 3 ? 3 : 0)
          res.mediaPressure += 3
          moraleDelta = -5
          losingStreak += 1
        }
        for (const id of cupTitles) {
          if (id === 'libertadores') stats.libertadores += 1
          if (id === 'copa-do-brasil') stats.copasDoBrasil += 1
          if (id === 'estadual') stats.estaduais += 1
          res.approval += CUPS[id].titleApproval
          moraleDelta += 12
        }

        // ── Salários atrasados
        const late = res.clubVault < 0
        if (late) {
          moraleDelta -= 8
          res.mediaPressure += 8
          res.approval -= 3
          news.push(
            makeNews(
              ctx,
              `Salários atrasados no ${s.profile.clubName}. Elenco posta foto de braços cruzados com a legenda "foco".`,
              'bad',
            ),
          )
        }

        // ── Elenco: moral, evolução no CT, lesões
        const ct = at(TRAINING_CENTER_LEVELS, s.ctLevel)
        const coach = getCoach(s.coachId)
        const starterIds = new Set(starters.map((p) => p.id))
        const bigGame = derby
        let bestRating = { name: '', rating: 0 }
        let squad = s.squad.map((p) => {
          const played = starterIds.has(p.id)
          const injuredRounds = p.injuredRounds > 0 ? p.injuredRounds - 1 : chance(played ? 0.03 : 0.015) ? randInt(1, 4) : 0
          const grows = p.age <= 27 && chance(ct.growthChance * (played ? 1.2 : 0.8))
          const target = 65 + ct.moraleBonus + coach.moraleBonus
          const volatility = p.personality === 'baladeiro' ? (Math.random() - 0.5) * 8 : 0
          let form = p.form
          if (played) {
            const rating = matchRating(p, result, goalsBy[p.id] ?? 0, bigGame)
            form = updateForm(p.form, rating)
            if (rating > bestRating.rating) bestRating = { name: p.nickname, rating }
          } else {
            form = p.form + (DEFAULT_FORM - p.form) * 0.15
          }
          return {
            ...p,
            injuredRounds,
            suspendedRounds: Math.max(0, (p.suspendedRounds ?? 0) - 1),
            form,
            overall: grows ? Math.min(92, p.overall + 1) : p.overall,
            morale: clamp(p.morale + moraleDelta + volatility + (target - p.morale) * 0.05, 0, 100),
          }
        })
        if (bestRating.name) highlights.push(`⭐ Melhor em campo: ${bestRating.name} (nota ${bestRating.rating.toFixed(1)})`)
        if (forced) {
          // Expulsos ficam fora da próxima rodada; machucados em campo vão para o departamento médico.
          squad = squad.map((p) => ({
            ...p,
            suspendedRounds: forced.sentOff.includes(p.id) ? 1 : p.suspendedRounds,
            injuredRounds: forced.injured.includes(p.id) ? Math.max(p.injuredRounds, randInt(1, 3)) : p.injuredRounds,
          }))
          const reds = squad.filter((p) => forced.sentOff.includes(p.id)).map((p) => p.nickname)
          if (reds.length) highlights.push(`🟥 Expulso: ${reds.join(', ')} (fora da próxima rodada)`)
        }
        const newInjuries = squad.filter((p, i) => p.injuredRounds > 0 && s.squad[i]?.injuredRounds === 0)
        if (newInjuries.length) highlights.push(`🚑 Lesão: ${newInjuries.map((p) => p.nickname).join(', ')}`)
        squad = repairLineup(squad)

        // ── Patrocínio
        const sponsorRoundsLeft = sponsor ? s.sponsorRoundsLeft - 1 : 0
        const sponsorId = sponsorRoundsLeft > 0 ? s.sponsorId : null
        if (sponsor && sponsorRoundsLeft === 0) news.push(makeNews(ctx, `Contrato com ${sponsor.name} chegou ao fim.`, 'neutral'))

        // A torcida esquece aos poucos: aprovação volta devagar para 50%
        res.approval += (50 - res.approval) * 0.04
        res.approval = clamp(res.approval, 0, 100)
        res.mediaPressure = clamp(res.mediaPressure, 0, 100)

        // ── Notícia do jogo (manchete sorteada conforme o resultado)
        const oppName = clubName(s, opponentId)
        const outcome: MatchOutcome = derby
          ? result === 'W'
            ? 'derbyWin'
            : result === 'L'
              ? 'derbyLoss'
              : 'draw'
          : result === 'W'
            ? gf - ga >= 3
              ? 'bigWin'
              : 'win'
            : result === 'L'
              ? ga - gf >= 3
                ? 'bigLoss'
                : 'loss'
              : 'draw'
        const headlineVars = { club: s.profile.clubName, opp: oppName, gf, ga, president: s.profile.presidentName }
        news.push(
          makeNews(
            ctx,
            fillPresidentTemplate(pick(MATCH_HEADLINES[outcome]), headlineVars),
            result === 'W' ? 'good' : result === 'L' ? 'bad' : 'neutral',
          ),
        )

        // ── Plantão de fofocas (cerca de 1 rodada a cada 3)
        if (chance(0.35)) {
          const pool = FLAVOR_EVENTS.filter((e) => tier <= e.minTier)
          if (pool.length > 0) {
            const flavor = weightedPick(pool)
            const fx = flavor.effect
            if (fx.approval) res.approval = clamp(res.approval + fx.approval, 0, 100)
            if (fx.pressure) res.mediaPressure = clamp(res.mediaPressure + fx.pressure, 0, 100)
            if (fx.vault) res.clubVault += fx.vault * scale
            if (fx.morale) squad = squad.map((p) => ({ ...p, morale: clamp(p.morale + (fx.morale ?? 0), 0, 100) }))
            news.push(makeNews(ctx, fillPresidentTemplate(flavor.headline, headlineVars), flavor.tone))
          }
        }

        // ── Mercado: propostas por atletas do seu elenco (só com a janela aberta)
        let offers = s.offers.filter((o) => o.expiresAt > s.totalRounds && squad.some((p) => p.id === o.playerId))
        if (isWindowOpen(round) && chance(0.5) && squad.length > MIN_SQUAD) {
          const idx = LEAGUE_ORDER.indexOf(s.division)
          const buyerDivision = at(LEAGUE_ORDER, idx + (chance(0.6) ? 1 : 0))
          const buyerPool =
            s.division === 'serie-a' && chance(0.5) ? LIBERTADORES_CLUBS : divisionSeeds(buyerDivision, s.profile.realClubId)
          const buyer = pick(buyerPool).name
          const candidates = squad
            .filter((p) => !offers.some((o) => o.playerId === p.id))
            .map((p) => ({ p, weight: Math.pow(Math.max(1, p.overall - 35), 2) * (p.form / 6.5) * (p.age <= 27 ? 1.4 : 0.8) }))
          const target = candidates.length > 0 ? weightedPick(candidates).p : null
          if (target) {
            const fee = Math.round((transferValue(target) * (0.8 + Math.random() * 0.7) * (target.form / 6.5)) / 1000) * 1000
            if (fee >= target.clauses.releaseClause) {
              // Multa rescisória paga: o atleta sai e você só recebe a multa.
              squad = repairLineup(squad.filter((p) => p.id !== target.id))
              offers = offers.filter((o) => o.playerId !== target.id)
              res.clubVault += target.clauses.releaseClause
              res.approval = clamp(res.approval - (target.isStar ? 6 : 3), 0, 100)
              news.push(
                makeNews(
                  ctx,
                  `MULTA PAGA: o ${buyer} deposita ${formatMoney(target.clauses.releaseClause)} e leva ${target.nickname}. Ninguém leu a cláusula na assinatura.`,
                  'bad',
                ),
              )
            } else {
              offers = [...offers, { id: uid('offer'), playerId: target.id, club: buyer, fee, expiresAt: s.totalRounds + 3 }]
              news.push(
                makeNews(ctx, `Proposta na mesa: ${buyer} oferece ${formatMoney(fee)} por ${target.nickname}.`, 'neutral'),
              )
            }
          }
        }

        // ── Crises
        const crises = [...s.crises]
        const addCrisis = (def: CrisisDef | null) => {
          if (!def || crises.length >= 2) return
          crises.push({ uid: uid('crisis'), crisisId: def.id, round, scale })
          news.push(makeNews(ctx, `CRISE: ${def.title}.`, 'scandal'))
        }
        if (late && res.clubVault < -wagesPerRound(squad, s.coachId)) addCrisis(pickCrisis('salary-late', tier, crises))
        if (losingStreak >= 3 && losingStreak % 3 === 0) addCrisis(pickCrisis('losing-streak', tier, crises))
        const nextFixture = fixtures.find((f) => f.round === round + 1 && (f.home === USER_CLUB_ID || f.away === USER_CLUB_ID))
        if (nextFixture && isDerby(s.rivals, nextFixture.home === USER_CLUB_ID ? nextFixture.away : nextFixture.home) && chance(0.4)) {
          addCrisis(pickCrisis('derby', tier, crises))
        }
        if (res.mediaPressure >= 65 && chance(0.3)) addCrisis(pickCrisis('high-pressure', tier, crises))
        let safOfferedSeason = s.safOfferedSeason
        if (tier <= 3 && s.season >= 2 && s.safOfferedSeason < s.season && chance(0.1)) {
          safOfferedSeason = s.season
          addCrisis(pickCrisis('saf', tier, crises))
        }
        if (chance(0.12)) addCrisis(pickCrisis('random', tier, crises))

        // ── Aposta contra o próprio time
        if (ps.betRound === round && ps.betStake > 0) {
          if (result === 'L') {
            const payout = Math.round(ps.betStake * BET_ODDS)
            res.personalWealth += payout
            news.push(
              makeNews(
                ctx,
                `Derrota "inexplicável" d${crimeClubRef(s)}. Uma casa de apostas fictícia de Curaçao registra prejuízo atípico.`,
                'neutral',
              ),
            )
            highlights.push(`💰 A aposta pagou ${formatMoney(payout)} para o seu bolso`)
          } else {
            highlights.push(`💸 O time não perdeu e a aposta de ${formatMoney(ps.betStake)} virou pó`)
          }
        }

        // ── Justiça: investigação, delação e consequências por patamar
        let justiceLevel = s.justiceLevel
        let schemesBlockedUntil = s.schemesBlockedUntil
        let jailed = false
        res.investigation = Math.max(0, res.investigation - INVESTIGATION_DECAY_PER_ROUND)
        if (justiceLevel >= 2 && res.investigation > 0 && chance(DELATION_CHANCE)) {
          res.investigation = clamp(res.investigation + 10, 0, 100)
          news.push(makeNews(ctx, `DELAÇÃO: ${pick(DELATION_HEADLINES)}`, 'scandal'))
        }
        const nextStage = JUSTICE_STAGES.find((st) => st.level === justiceLevel + 1)
        if (nextStage && res.investigation >= nextStage.threshold) {
          justiceLevel = nextStage.level
          if (nextStage.level === 1) {
            res.mediaPressure = clamp(res.mediaPressure + 8, 0, 100)
            news.push(
              makeNews(
                ctx,
                s.profile.realClubId
                  ? `INQUÉRITO: Ministério Público investiga as contas pessoais de ${s.profile.presidentName} e da consultoria de fachada ligada a ele. Ele diz estar "à disposição da Justiça".`
                  : `INQUÉRITO: Ministério Público investiga as contas do ${s.profile.clubName}. ${s.profile.presidentName} diz estar "à disposição da Justiça".`,
                'scandal',
              ),
            )
          } else if (nextStage.level === 2) {
            const seized = Math.round(Math.max(0, res.personalWealth) * PF_CONFISCATION)
            res.personalWealth -= seized
            res.approval = clamp(res.approval - 12, 0, 100)
            res.mediaPressure = clamp(res.mediaPressure + 15, 0, 100)
            schemesBlockedUntil = s.totalRounds + 1 + PF_SCHEME_BLOCK_ROUNDS
            stats.raids += 1
            news.push(
              makeNews(
                ctx,
                `${pick(OPERATION_NAMES).toUpperCase()}: PF faz busca na casa de ${s.profile.presidentName} às 6h e apreende ${formatMoney(seized)}. Acharam dinheiro até na caixa do aquecedor.`,
                'scandal',
              ),
            )
          } else if (nextStage.level === 3) {
            table = table.map((r) => (r.clubId === USER_CLUB_ID ? { ...r, points: r.points - STJD_POINTS } : r))
            res.approval = clamp(res.approval - 10, 0, 100)
            stats.pointsDeducted += STJD_POINTS
            news.push(
              makeNews(
                ctx,
                s.profile.realClubId
                  ? `STJD: ${s.profile.presidentName} é denunciado e ${crimeClubRef(s)} perde ${STJD_POINTS} pontos. O advogado promete recorrer "até a última instância e um pouco além".`
                  : `STJD: ${s.profile.clubName} perde ${STJD_POINTS} pontos por manipulação. O advogado promete recorrer "até a última instância e um pouco além".`,
                'scandal',
              ),
            )
          }
        }
        if (res.investigation >= 100) {
          jailed = true
          res.personalWealth = Math.round(Math.max(0, res.personalWealth) * 0.3)
          news.push(
            makeNews(
              ctx,
              `PRESO: ${s.profile.presidentName} deixa a sede ${s.profile.realClubId ? 'do clube' : `do ${s.profile.clubName}`} algemado. Na saída, pediu respeito "à instituição".`,
              'scandal',
            ),
          )
        } else {
          // Investigação esfriando: o patamar volta e pode disparar de novo no futuro.
          const current = JUSTICE_STAGES.find((st) => st.level === justiceLevel)
          if (current && res.investigation < current.threshold - 20) justiceLevel -= 1
        }

        // ── Impeachment
        let nearImpeachment = s.nearImpeachment
        if (res.approval < 25) nearImpeachment = true
        if (nearImpeachment && res.approval >= 45) {
          nearImpeachment = false
          stats.impeachmentsSurvived += 1
          news.push(
            makeNews(
              ctx,
              `${s.profile.presidentName} sobrevive ao impeachment por 3 votos e comemora com churrasco para os 3.`,
              'good',
            ),
          )
        }
        let gameOver: GameOverReason | null = jailed ? 'prisao' : null
        if (!gameOver && res.approval < IMPEACHMENT_THRESHOLD) {
          gameOver = 'impeachment'
          news.push(
            makeNews(
              ctx,
              `IMPEACHMENT: conselho afasta ${s.profile.presidentName}, que sai dizendo deixar o clube "melhor do que encontrou".`,
              'scandal',
            ),
          )
        }

        const reportHighlights = [...highlights, ...cupLines]
        const report: MatchReport = {
          round,
          opponent: oppName,
          home,
          goalsFor: gf,
          goalsAgainst: ga,
          competition: 'liga',
          attendance,
          revenue: finance.net,
          highlights: reportHighlights,
        }

        // ── Fim de temporada
        let next: Partial<PresidentPersistedState> = {}
        let seasonSummary: SeasonSummary | null = null
        if (round >= ROUNDS_PER_SEASON && !gameOver) {
          const sorted = sortTable(table)
          const position = sorted.findIndex((r) => r.clubId === USER_CLUB_ID) + 1
          const idx = LEAGUE_ORDER.indexOf(s.division)
          let nextDivision = s.division
          let outcome: SeasonSummary['outcome'] = 'manteve'
          if (position <= rules.promote && idx < LEAGUE_ORDER.length - 1) {
            nextDivision = at(LEAGUE_ORDER, idx + 1)
            outcome = 'acesso'
            stats.promotions += 1
            res.approval += 15
          } else if (rules.relegate > 0 && position > table.length - rules.relegate) {
            nextDivision = at(LEAGUE_ORDER, idx - 1)
            outcome = 'rebaixado'
            stats.relegations += 1
            res.approval -= 25
            res.mediaPressure += 20
          }
          let prize = 0
          if (position === 1) {
            outcome = 'campeao'
            prize = rules.championPrize
            stats.titles += 1
            res.approval += 10
          }
          const qualified = s.division === 'serie-a' && position <= rules.libertadoresSpots
          res.clubVault += prize
          res.personalWealth += Math.round(prize * 0.02)
          res.approval = clamp(res.approval, 0, 100)
          res.mediaPressure = clamp(res.mediaPressure, 0, 100)
          stats.seasonsCompleted += 1
          seasonSummary = {
            season: s.season,
            division: s.division,
            position,
            outcome,
            nextDivision,
            prize,
            libertadoresQualified: qualified,
          }
          const newSeason = buildSeason(nextDivision, s.season + 1, s.profile.realClubId)
          const leaving = squad.filter((p) => p.contractYears <= 1)
          const staying = squad.filter((p) => p.contractYears > 1)
          // Se a saída deixaria o elenco abaixo do mínimo, os mais baratos ficam com contrato de 1 ano (tampão).
          const keepers =
            staying.length < MIN_SQUAD
              ? [...leaving].sort((a, b) => a.salary - b.salary).slice(0, MIN_SQUAD - staying.length)
              : []
          const gone = leaving.filter((p) => !keepers.includes(p))
          for (const p of gone)
            news.push(
              makeNews(ctx, `${p.nickname} chega ao fim do contrato e sai de graça. Já postou foto com outra camisa.`, 'bad'),
            )
          squad = autoLineup(
            [...staying, ...keepers.map((p) => ({ ...p, contractYears: 2 }))].map((p) => ({
              ...p,
              age: p.age + 1,
              contractYears: Math.max(0, p.contractYears - 1),
              overall: p.age + 1 >= 31 ? Math.max(35, p.overall - randInt(0, 3)) : p.overall,
              injuredRounds: 0,
              suspendedRounds: 0,
            })),
          )
          next = {
            ...newSeason,
            division: nextDivision,
            season: s.season + 1,
            round: 1,
            market: [
              ...generateMarket(
                nextDivision,
                s.season + 1,
                squad.filter((p) => p.isStar).map((p) => p.name),
                s.profile.realClubId,
              ),
              ...realMarketPlayers(
                nextDivision,
                s.season + 1,
                s.profile.realClubId,
                squad.flatMap((p) => (p.realId ? [p.realId] : [])),
              ),
            ],
            fanBase: Math.round(
              fanBaseFor(tierOf(nextDivision), stats.titles + stats.libertadores + stats.copasDoBrasil + stats.estaduais) *
                prestigeFanFactor(s.profile.realClubId),
            ),
            offers: [],
            cups: seasonCups(qualified),
            qualifiedLibertadores: qualified,
          }
          news.push(
            makeNews(
              ctx,
              outcome === 'campeao'
                ? `CAMPEÃO! ${s.profile.clubName} conquista a ${getDivision(s.division).short}!`
                : outcome === 'acesso'
                  ? `ACESSO! ${s.profile.clubName} sobe para a ${getDivision(nextDivision).short}.`
                  : outcome === 'rebaixado'
                    ? `REBAIXADO. ${s.profile.clubName} cai para a ${getDivision(nextDivision).short}.`
                    : `${s.profile.clubName} termina a temporada em ${position}º lugar.`,
              outcome === 'rebaixado' ? 'bad' : outcome === 'manteve' ? 'neutral' : 'good',
            ),
          )
        }

        set({
          fixtures,
          table,
          squad,
          resources: res,
          stats,
          losingStreak,
          cups,
          pendingSchemes: noSchemes(),
          justiceLevel,
          schemesBlockedUntil,
          refereeRounds: Math.max(0, s.refereeRounds - 1),
          sponsorId,
          sponsorRoundsLeft,
          crises,
          offers,
          safOfferedSeason,
          nearImpeachment,
          gameOver,
          lastReport: report,
          finances: [finance, ...s.finances].slice(0, 12),
          news: [...news.reverse(), ...s.news].slice(0, 50),
          round: round + 1,
          totalRounds: s.totalRounds + 1,
          seasonSummary,
          ...next,
        })
        return { ok: true, message: `${result === 'W' ? 'Vitória' : result === 'D' ? 'Empate' : 'Derrota'}: ${gf} × ${ga}` }
      },

      startLiveMatch: () => {
        const s = get()
        if (!s.profile) return fail('Nenhuma gestão em andamento.')
        if (s.gameOver) return fail('Sua gestão terminou.')
        if (s.liveMatch) return { ok: true, message: 'Partida em andamento.' }
        if (s.crises.length > 0) return fail('Resolva as crises do gabinete antes da próxima rodada.')
        const fitCount = s.squad.filter(isAvailable).length
        let squad = s.squad
        if (fitCount < 11 || squad.length < MIN_SQUAD) {
          const needed = Math.max(11 - fitCount, MIN_SQUAD - squad.length)
          squad = autoLineup([...squad, ...Array.from({ length: needed }, () => youthPlayer(s.division))])
        }
        const fixture = s.fixtures.find((f) => f.round === s.round && (f.home === USER_CLUB_ID || f.away === USER_CLUB_ID))
        if (!fixture) return fail('Calendário inválido.')
        const home = fixture.home === USER_CLUB_ID
        const opponentId = home ? fixture.away : fixture.home
        const rival = s.rivals.find((r) => r.id === opponentId)
        const starters = effectiveStarters(squad).map((p) => p.id)
        const bench = squad.filter((p) => isAvailable(p) && !starters.includes(p.id)).map((p) => p.id)
        const strength = teamStrength(squad, s.coachId, s.bonusLevel, isDerby(s.rivals, opponentId))
        const edge =
          strength.coach +
          s.bonusLevel * 0.6 +
          (home ? HOME_ADVANTAGE : 0) +
          (s.refereeRounds > 0 ? REFEREE_EDGE : 0) +
          (s.pendingSchemes.fixRound === s.round ? FIX_EDGE : 0) -
          (s.pendingSchemes.betRound === s.round ? THROW_EDGE : 0) +
          strength.form * 0.3
        set({
          squad,
          liveMatch: createLiveMatch({
            round: s.round,
            opponentId,
            opponentName: rival?.name ?? 'Adversário',
            opponentShort: rival?.short ?? 'ADV',
            home,
            derby: isDerby(s.rivals, opponentId),
            oppStrength: rival?.strength ?? 50,
            edge,
            starters,
            bench,
          }),
        })
        return { ok: true, message: 'Rola a bola!' }
      },

      liveAdvance: (minutes) => {
        const s = get()
        let m = s.liveMatch
        if (!m) return
        for (let i = 0; i < minutes && m.status !== 'halftime' && m.status !== 'finished'; i++) m = stepMinute(m, s.squad)
        set({ liveMatch: m })
      },

      liveResume: () => set((s) => (s.liveMatch ? { liveMatch: resumeSecondHalf(s.liveMatch) } : s)),

      liveMentality: (mentality) => set((s) => (s.liveMatch ? { liveMatch: setLiveMentality(s.liveMatch, mentality) } : s)),

      liveSubstitute: (outId, inId) =>
        set((s) => (s.liveMatch ? { liveMatch: substitute(s.liveMatch, outId, inId, s.squad) } : s)),

      liveSimulateToEnd: () => set((s) => (s.liveMatch ? { liveMatch: simulateToEnd(s.liveMatch, s.squad) } : s)),

      finishLiveMatch: () => {
        const s = get()
        const m = s.liveMatch
        if (!m) return fail('Nenhuma partida em andamento.')
        const done = m.status === 'finished' ? m : simulateToEnd(m, s.squad)
        const played = Array.from(
          new Set([...done.onField, ...done.sentOff, ...done.injured, ...done.goals.map((g) => g.playerId)]),
        )
        const subsIn = done.events.filter((e) => e.kind === 'sub').length
        set({ liveMatch: null })
        const result = get().playRound({
          gf: done.scoreUser,
          ga: done.scoreOpp,
          goals: done.goals,
          played: subsIn > 0 ? Array.from(new Set([...played, ...s.squad.filter((p) => p.starter).map((p) => p.id)])) : played,
          sentOff: done.sentOff,
          injured: done.injured,
        })
        if (!result.ok) set({ liveMatch: done })
        return result
      },

      toggleStarter: (playerId) => {
        const s = get()
        const player = s.squad.find((p) => p.id === playerId)
        if (!player) return fail('Atleta não encontrado.')
        if (player.injuredRounds > 0) return fail('Atleta lesionado.')
        const count = s.squad.filter((p) => p.starter).length
        if (!player.starter && count >= 11) return fail('Já há 11 titulares. Tire alguém antes.')
        set({ squad: s.squad.map((p) => (p.id === playerId ? { ...p, starter: !p.starter } : p)) })
        return { ok: true, message: player.starter ? `${player.nickname} foi para o banco.` : `${player.nickname} é titular.` }
      },

      autoPick: () => set((s) => ({ squad: autoLineup(s.squad) })),

      signFromMarket: (playerId, feeValues, contract) => {
        const s = get()
        const player = s.market.find((p) => p.id === playerId)
        if (!player || !s.profile) return fail('Atleta não está mais disponível.')
        if (!isWindowOpen(s.round)) return fail('A janela de transferências está fechada.')
        if (s.squad.length >= MAX_SQUAD) return fail(`Elenco cheio (${MAX_SQUAD}).`)
        const fee = fieldValue(feeValues, 'fee')
        const bribe = fieldValue(feeValues, 'bribe')
        const bonus = fieldValue(contract, 'signingBonus')
        const underTable = fieldValue(contract, 'underTable')
        const kickback = fieldValue(contract, 'kickback')
        if (s.resources.clubVault < fee + bonus) return fail('O cofre não cobre passe e luvas.')
        if (s.resources.personalWealth < bribe + underTable) return fail('Seu bolso não cobre os pagamentos por fora.')
        const res = { ...s.resources }
        res.clubVault -= fee + bonus
        res.personalWealth = res.personalWealth - bribe - underTable + kickback
        const crimes = [bribe, underTable, kickback].filter((v) => v > 0).length
        if (crimes > 0) res.investigation = clamp(res.investigation + crimes * 7, 0, 100)
        const news: PresidentNews[] = []
        if (player.isStar) {
          res.approval = clamp(res.approval + 8, 0, 100)
          res.mediaPressure = clamp(res.mediaPressure - 5, 0, 100)
          news.push(
            makeNews(
              s,
              fillPresidentTemplate(pick(STAR_SIGNING_HEADLINES), {
                club: s.profile.clubName,
                player: player.nickname,
                age: player.age,
              }),
              'good',
            ),
          )
        } else {
          news.push(
            makeNews(
              s,
              `${player.nickname} chega do ${player.fromClub ?? 'mercado'} e diz que "sempre sonhou" com o ${s.profile.clubName}.`,
              'good',
            ),
          )
        }
        const signed: SquadPlayer = {
          ...player,
          starter: false,
          salary: fieldValue(contract, 'salary'),
          contractYears: fieldValue(contract, 'years'),
          morale: clamp(player.morale + 10, 0, 100),
          clauses: {
            ...player.clauses,
            signingBonus: bonus,
            releaseClause: fieldValue(contract, 'releaseClause'),
            goalBonus: fieldValue(contract, 'goalBonus'),
            imageRights: fieldValue(contract, 'imageRights'),
            sellOnPercent: 0,
            underTable,
            kickback,
          },
        }
        set({
          squad: [...s.squad, signed],
          market: s.market.filter((p) => p.id !== playerId),
          resources: res,
          news: [...news, ...s.news].slice(0, 50),
        })
        return { ok: true, message: `${player.nickname} assinou: ${formatMoney(fee)} de passe e ${formatMoney(bonus)} de luvas.` }
      },

      acceptOffer: (offerId, feeOverride, kickback = 0) => {
        const s = get()
        const offer = s.offers.find((o) => o.id === offerId)
        const player = offer ? s.squad.find((p) => p.id === offer.playerId) : undefined
        if (!offer || !player || !s.profile) return fail('A proposta não está mais de pé.')
        if (s.squad.length <= MIN_SQUAD) return fail(`O elenco precisa de pelo menos ${MIN_SQUAD} atletas.`)
        const fee = feeOverride ?? offer.fee
        const res = {
          ...s.resources,
          clubVault: s.resources.clubVault + fee,
          personalWealth: s.resources.personalWealth + kickback,
        }
        if (kickback > 0) res.investigation = clamp(res.investigation + 9, 0, 100)
        const best = Math.max(...s.squad.map((p) => p.overall))
        if (player.isStar || player.overall >= best) res.approval = clamp(res.approval - 6, 0, 100)
        set({
          squad: repairLineup(s.squad.filter((p) => p.id !== player.id)),
          offers: s.offers.filter((o) => o.playerId !== player.id),
          resources: res,
          news: [
            makeNews(
              s,
              `${player.nickname} é vendido ao ${offer.club} por ${formatMoney(fee)}. A torcida já desenhou a faixa "mercenário".`,
              'neutral',
            ),
            ...s.news,
          ].slice(0, 50),
        })
        return {
          ok: true,
          message: `${player.nickname} vendido por ${formatMoney(fee)}${kickback > 0 ? ` (+ ${formatMoney(kickback)} no seu bolso)` : ''}.`,
        }
      },

      receiveFromAgency: (player, fee, agencyName) => {
        const s = get()
        if (!s.profile) return fail('Nenhuma gestão em andamento.')
        if (s.squad.length >= MAX_SQUAD) return fail(`Elenco cheio (${MAX_SQUAD}).`)
        if (s.resources.clubVault < fee) return fail('O cofre não cobre a compra.')
        set({
          squad: [...s.squad, player],
          resources: {
            ...s.resources,
            clubVault: s.resources.clubVault - fee,
            investigation: clamp(s.resources.investigation + 12, 0, 100),
            mediaPressure: clamp(s.resources.mediaPressure + 6, 0, 100),
          },
          news: [
            makeNews(
              s,
              `${player.nickname} chega da ${agencyName} por ${formatMoney(fee)}. Coincidência: o dono da agência é o presidente.`,
              'scandal',
            ),
            ...s.news,
          ].slice(0, 50),
        })
        return { ok: true, message: `${player.nickname} assinou com o ${s.profile.clubName}.` }
      },

      promoteYouth: () => {
        const s = get()
        if (!s.profile) return fail('Nenhuma gestão em andamento.')
        if (s.squad.length >= MAX_SQUAD) return fail(`Elenco cheio (${MAX_SQUAD}).`)
        const kid = youthPlayer(s.division)
        set({
          squad: [...s.squad, kid],
          news: [
            makeNews(
              s,
              `${kid.nickname}, ${kid.age} anos, sobe da base. Promete "honrar o manto" na primeira entrevista.`,
              'good',
            ),
            ...s.news,
          ].slice(0, 50),
        })
        return { ok: true, message: `${kid.nickname} (${kid.position}, overall ${kid.overall}) subiu da base.` }
      },

      rejectOffer: (offerId) => {
        const s = get()
        const offer = s.offers.find((o) => o.id === offerId)
        const player = offer ? s.squad.find((p) => p.id === offer.playerId) : undefined
        if (!offer || !player) return fail('A proposta não está mais de pé.')
        const hit =
          player.personality === 'mercenario' ? 18 : player.personality === 'racudo' || player.personality === 'lider' ? 3 : 8
        set({
          offers: s.offers.filter((o) => o.id !== offerId),
          squad: s.squad.map((p) => (p.id === player.id ? { ...p, morale: clamp(p.morale - hit, 0, 100) } : p)),
          resources: { ...s.resources, approval: clamp(s.resources.approval + (player.isStar ? 3 : 1), 0, 100) },
        })
        return {
          ok: true,
          message:
            player.personality === 'mercenario'
              ? `${player.nickname} recebeu a recusa e curtiu a foto do ${offer.club} no Instagram.`
              : `Proposta recusada. ${player.nickname} segue no clube.`,
        }
      },

      sellPlayer: (playerId) => {
        const s = get()
        const player = s.squad.find((p) => p.id === playerId)
        if (!player) return fail('Atleta não encontrado.')
        if (!isWindowOpen(s.round)) return fail('A janela de transferências está fechada.')
        if (s.squad.length <= MIN_SQUAD) return fail(`O elenco precisa de pelo menos ${MIN_SQUAD} atletas.`)
        const fee = Math.round(transferValue(player) * 0.85)
        const res = { ...s.resources, clubVault: s.resources.clubVault + fee }
        if (player.isStar || player.overall >= Math.max(...s.squad.map((p) => p.overall))) {
          res.approval = clamp(res.approval - 5, 0, 100)
        }
        set({
          squad: repairLineup(s.squad.filter((p) => p.id !== playerId)),
          offers: s.offers.filter((o) => o.playerId !== playerId),
          resources: res,
        })
        return { ok: true, message: `${player.nickname} vendido por ${formatMoney(fee)}.` }
      },

      hireCoach: (coachId) => {
        const s = get()
        const coach = COACHES.find((c) => c.id === coachId)
        if (!coach) return fail('Técnico desconhecido.')
        if (s.coachId === coachId) return fail('Ele já é o seu técnico.')
        const cost = coach.hireCost
        if (s.resources.clubVault < cost) return fail('Cofre insuficiente para as luvas.')
        set({
          coachId,
          resources: {
            ...s.resources,
            clubVault: s.resources.clubVault - cost,
            approval: clamp(s.resources.approval + Math.round(coach.quality / 2), 0, 100),
          },
          news: [makeNews(s, `${coach.name} é o novo técnico do ${s.profile?.clubName ?? 'clube'}.`, 'neutral'), ...s.news].slice(
            0,
            50,
          ),
        })
        return { ok: true, message: `${coach.name} assumiu o comando.` }
      },

      setBonusLevel: (level) => set({ bonusLevel: level }),

      doPolitics: (actionId) => {
        const s = get()
        const action = getPoliticalAction(actionId)
        if (!action || !s.profile) return fail('Ação indisponível.')
        if (s.gameOver) return fail('Sua gestão terminou.')
        const tier = tierOf(s.division)
        if (tier > action.minTier) return fail('Ainda não há espaço político para isso nesta divisão.')
        const readyAt = s.politicsCooldowns[actionId] ?? 0
        if (s.totalRounds < readyAt) return fail(`Disponível em ${readyAt - s.totalRounds} rodada(s).`)
        const scale = scaleOf(s.division)
        const vaultCost = action.vaultCost * scale
        const personalCost = action.personalCost * scale
        if (s.resources.politicalEnergy < action.energyCost) return fail('Energia política insuficiente.')
        if (vaultCost > 0 && s.resources.clubVault < vaultCost) return fail('Cofre insuficiente.')
        if (personalCost > 0 && s.resources.personalWealth < personalCost) return fail('Patrimônio pessoal insuficiente.')

        const scandal = chance(action.scandalChance + s.resources.mediaPressure / 500)
        const res = { ...s.resources }
        res.politicalEnergy -= action.energyCost
        res.clubVault -= vaultCost
        res.personalWealth -= personalCost
        res.approval = clamp(res.approval + action.approval + (scandal ? action.scandalApproval : 0), 0, 100)
        res.mediaPressure = clamp(res.mediaPressure + action.pressure + (scandal ? action.scandalPressure : 0), 0, 100)
        const squad = action.morale ? s.squad.map((p) => ({ ...p, morale: clamp(p.morale + action.morale, 0, 100) })) : s.squad
        const text = scandal ? `${action.successText} Mas... ${action.scandalText}` : action.successText
        let gameOver: GameOverReason | null = s.gameOver
        if (res.approval < IMPEACHMENT_THRESHOLD) gameOver = 'impeachment'
        set({
          resources: res,
          squad,
          gameOver,
          refereeRounds: s.refereeRounds + (scandal ? 0 : action.refereeRounds),
          politicsCooldowns: { ...s.politicsCooldowns, [actionId]: s.totalRounds + action.cooldownRounds },
          news: [
            makeNews(
              s,
              scandal ? `ESCÂNDALO: ${action.scandalText}` : `Bastidores: ${action.name.toLowerCase()}.`,
              scandal ? 'scandal' : 'neutral',
            ),
            ...s.news,
          ].slice(0, 50),
        })
        return { ok: !scandal, message: text }
      },

      resolveCrisis: (crisisUid, optionIndex) => {
        const s = get()
        const active = s.crises.find((c) => c.uid === crisisUid)
        const def = active ? getCrisis(active.crisisId) : undefined
        const option = def?.options[optionIndex]
        if (!active || !def || !option || !s.profile) return fail('Crise não encontrada.')
        if (s.resources.politicalEnergy < option.energyCost) return fail('Energia política insuficiente.')
        const needsPersonal = (option.success.personal ?? 0) < 0 ? -(option.success.personal ?? 0) * active.scale : 0
        if (needsPersonal > s.resources.personalWealth) return fail('Patrimônio pessoal insuficiente.')
        const success = chance(option.successChance)
        const effects = success ? option.success : (option.failure ?? {})
        const base = { ...s, resources: { ...s.resources, politicalEnergy: s.resources.politicalEnergy - option.energyCost } }
        const applied = applyEffects(base, effects, active.scale)
        const text = success ? option.successText : (option.failureText ?? option.successText)
        let gameOver: GameOverReason | null = s.gameOver
        if (effects.sellClub) gameOver = 'saf'
        if (applied.resources.approval < IMPEACHMENT_THRESHOLD) gameOver = gameOver ?? 'impeachment'
        set({
          ...applied,
          crises: s.crises.filter((c) => c.uid !== crisisUid),
          stats: { ...s.stats, crisesSolved: s.stats.crisesSolved + 1 },
          gameOver,
          news: [makeNews(s, `${def.title}: ${text}`, success ? 'neutral' : 'bad'), ...s.news].slice(0, 50),
        })
        return { ok: success, message: text }
      },

      upgradeStadium: () => {
        const s = get()
        const next = STADIUM_LEVELS[s.stadiumLevel + 1]
        if (!next) return fail('Estádio no nível máximo.')
        if (s.resources.clubVault < next.cost) return fail('Cofre insuficiente.')
        set({
          stadiumLevel: next.level,
          resources: {
            ...s.resources,
            clubVault: s.resources.clubVault - next.cost,
            approval: clamp(s.resources.approval + 6, 0, 100),
          },
          news: [
            makeNews(s, `Obra entregue: ${next.name} (${next.capacity.toLocaleString('pt-BR')} lugares).`, 'good'),
            ...s.news,
          ].slice(0, 50),
        })
        return { ok: true, message: `${next.name} inaugurado.` }
      },

      upgradeCT: () => {
        const s = get()
        const next = TRAINING_CENTER_LEVELS[s.ctLevel + 1]
        if (!next) return fail('CT no nível máximo.')
        if (s.resources.clubVault < next.cost) return fail('Cofre insuficiente.')
        set({
          ctLevel: next.level,
          resources: {
            ...s.resources,
            clubVault: s.resources.clubVault - next.cost,
            approval: clamp(s.resources.approval + 3, 0, 100),
          },
          squad: s.squad.map((p) => ({ ...p, morale: clamp(p.morale + 5, 0, 100) })),
        })
        return { ok: true, message: `${next.name} pronto.` }
      },

      upgradeMembership: () => {
        const s = get()
        const next = MEMBERSHIP_LEVELS[s.membershipLevel + 1]
        if (!next) return fail('Programa no nível máximo.')
        if (s.resources.clubVault < next.cost) return fail('Cofre insuficiente.')
        set({
          membershipLevel: next.level,
          resources: {
            ...s.resources,
            clubVault: s.resources.clubVault - next.cost,
            approval: clamp(s.resources.approval + 4, 0, 100),
          },
        })
        return { ok: true, message: `${next.name} lançado.` }
      },

      signSponsor: (sponsorId) => {
        const s = get()
        const offer = getSponsor(sponsorId)
        if (!offer) return fail('Proposta desconhecida.')
        if (tierOf(s.division) > offer.minTier) return fail('Essa marca só patrocina divisões maiores.')
        if (s.resources.approval < offer.minApproval) return fail(`A marca exige ${offer.minApproval}% de aprovação.`)
        if (s.sponsorId && s.sponsorRoundsLeft > 0) return fail('Já existe um contrato em vigor.')
        set({
          sponsorId,
          sponsorRoundsLeft: offer.rounds,
          resources: {
            ...s.resources,
            clubVault: s.resources.clubVault + offer.signingBonus,
            mediaPressure: clamp(s.resources.mediaPressure + offer.pressure, 0, 100),
          },
          news: [makeNews(s, `${offer.name} fecha patrocínio com o ${s.profile?.clubName ?? 'clube'}.`, 'good'), ...s.news].slice(
            0,
            50,
          ),
        })
        return { ok: true, message: `Contrato assinado. Luvas de ${formatMoney(offer.signingBonus)}.` }
      },

      takeLoan: (loanId) => {
        const s = get()
        const loan = LOAN_OPTIONS.find((l) => l.id === loanId)
        if (!loan) return fail('Opção desconhecida.')
        const amount = LOAN_BASE * loan.multiplier * scaleOf(s.division)
        const limit = LOAN_BASE * 8 * scaleOf(s.division)
        if (s.debt + amount > limit) return fail('Os credores não emprestam mais. Dívida no limite.')
        const totalDebt = s.debt + amount
        const interest = (s.debt * s.debtInterest + amount * loan.interest) / totalDebt
        set({
          debt: totalDebt,
          debtInterest: interest,
          resources: {
            ...s.resources,
            clubVault: s.resources.clubVault + amount,
            mediaPressure: clamp(s.resources.mediaPressure + 3, 0, 100),
          },
        })
        return {
          ok: true,
          message: `${formatMoney(amount)} no cofre. Juros médios de ${(interest * 100).toFixed(1)}% por rodada.`,
        }
      },

      payDebt: () => {
        const s = get()
        if (s.debt <= 0) return fail('O clube não tem dívidas.')
        const amount = Math.min(s.debt, Math.max(0, s.resources.clubVault))
        if (amount <= 0) return fail('Cofre sem saldo para amortizar.')
        set({
          debt: s.debt - amount,
          debtInterest: s.debt - amount <= 0 ? DEBT_INTEREST_PER_ROUND : s.debtInterest,
          resources: {
            ...s.resources,
            clubVault: s.resources.clubVault - amount,
            approval: clamp(s.resources.approval + 3, 0, 100),
          },
        })
        return { ok: true, message: `${formatMoney(amount)} de dívida quitados.` }
      },

      divertFunds: () => {
        const s = get()
        if (s.resources.clubVault <= 0) return fail('Não há o que desviar de um cofre vazio.')
        const amount = Math.round(s.resources.clubVault * 0.1)
        const caught = chance(0.18 + s.resources.mediaPressure / 250)
        const res = {
          ...s.resources,
          clubVault: s.resources.clubVault - amount,
          personalWealth: s.resources.personalWealth + amount,
          investigation: clamp(s.resources.investigation + (caught ? 12 : 6), 0, 100),
        }
        if (caught) {
          res.approval = clamp(res.approval - 14, 0, 100)
          res.mediaPressure = clamp(res.mediaPressure + 22, 0, 100)
        } else {
          res.mediaPressure = clamp(res.mediaPressure + 3, 0, 100)
        }
        set({
          resources: res,
          stats: { ...s.stats, diverted: s.stats.diverted + amount },
          gameOver: res.approval < IMPEACHMENT_THRESHOLD ? 'impeachment' : s.gameOver,
          news: caught
            ? [
                makeNews(s, 'ESCÂNDALO: auditoria encontra "consultorias" pagas a empresa ligada ao presidente.', 'scandal'),
                ...s.news,
              ].slice(0, 50)
            : s.news,
        })
        return caught
          ? { ok: false, message: `Você embolsou ${formatMoney(amount)}, mas a auditoria descobriu.` }
          : { ok: true, message: `${formatMoney(amount)} transferidos para uma "consultoria" sua.` }
      },

      claimBonus: () => {
        const s = get()
        if (s.bonusClaimedSeason >= s.season) return fail('O bônus desta temporada já foi pago.')
        if (s.resources.approval < 50) return fail('O conselho só aprova bônus com 50% de aprovação.')
        const amount = 15000 * scaleOf(s.division) + s.stats.titles * 20000
        set({
          bonusClaimedSeason: s.season,
          resources: {
            ...s.resources,
            clubVault: s.resources.clubVault - amount,
            personalWealth: s.resources.personalWealth + amount,
          },
        })
        return { ok: true, message: `Bônus de gestão de ${formatMoney(amount)} aprovado pelo conselho.` }
      },

      injectPersonal: () => {
        const s = get()
        const amount = Math.round(s.resources.personalWealth * 0.5)
        if (amount < 1000) return fail('Patrimônio pessoal insuficiente.')
        set({
          resources: {
            ...s.resources,
            personalWealth: s.resources.personalWealth - amount,
            clubVault: s.resources.clubVault + amount,
            approval: clamp(s.resources.approval + 5, 0, 100),
          },
        })
        return { ok: true, message: `Aporte de ${formatMoney(amount)} do próprio bolso. A torcida aplaudiu.` }
      },

      renewContract: (playerId, v) => {
        const s = get()
        const player = s.squad.find((p) => p.id === playerId)
        if (!player || !s.profile) return fail('Atleta não encontrado.')
        const bonus = fieldValue(v, 'signingBonus')
        const underTable = fieldValue(v, 'underTable')
        const kickback = fieldValue(v, 'kickback')
        if (underTable > s.resources.personalWealth) return fail('Seu bolso não cobre o pagamento por fora.')
        const res = { ...s.resources }
        res.clubVault -= bonus
        res.personalWealth = res.personalWealth - underTable + kickback
        const crime = underTable + kickback
        if (crime > 0)
          res.investigation = clamp(res.investigation + 6 + Math.min(14, (crime / Math.max(1, player.salary)) * 0.8), 0, 100)
        set({
          resources: res,
          squad: s.squad.map((p) =>
            p.id === playerId
              ? {
                  ...p,
                  salary: fieldValue(v, 'salary'),
                  contractYears: fieldValue(v, 'years'),
                  morale: clamp(p.morale + 12, 0, 100),
                  clauses: {
                    ...p.clauses,
                    signingBonus: bonus,
                    releaseClause: fieldValue(v, 'releaseClause'),
                    goalBonus: fieldValue(v, 'goalBonus'),
                    imageRights: fieldValue(v, 'imageRights'),
                    underTable,
                    kickback,
                  },
                }
              : p,
          ),
          news: [
            makeNews(
              s,
              `${player.nickname} renova com o ${s.profile.clubName} por ${fieldValue(v, 'years')} temporada(s) e posta "aqui é minha casa".`,
              'good',
            ),
            ...s.news,
          ].slice(0, 50),
        })
        return { ok: true, message: `${player.nickname} renovou.` }
      },

      negotiationFailed: (playerId, status, illegal) => {
        const s = get()
        const res = { ...s.resources }
        const news: PresidentNews[] = []
        if (status === 'reported') {
          res.investigation = clamp(res.investigation + 18, 0, 100)
          res.mediaPressure = clamp(res.mediaPressure + 12, 0, 100)
          res.approval = clamp(res.approval - 5, 0, 100)
          news.push(
            makeNews(
              s,
              'DENÚNCIA: staff de atleta acusa a diretoria de oferecer dinheiro por fora. O Ministério Público pediu cópia.',
              'scandal',
            ),
          )
        } else if (status === 'walked' && illegal) {
          res.investigation = clamp(res.investigation + 4, 0, 100)
        }
        set({
          resources: res,
          talksBlocked:
            status === 'walked' || status === 'reported' ? { ...s.talksBlocked, [playerId]: s.totalRounds + 3 } : s.talksBlocked,
          news: news.length ? [...news, ...s.news].slice(0, 50) : s.news,
        })
      },

      dismissSeasonSummary: () => set({ seasonSummary: null, lastReport: null }),

      dismissReport: () => set({ lastReport: null }),

      runScheme: (id) => {
        const s = get()
        const def = getScheme(id)
        if (!def || !s.profile) return fail('Esquema indisponível.')
        if (s.gameOver) return fail('Sua gestão terminou.')
        if (s.liveMatch) return fail('Termine a partida antes.')
        if (s.totalRounds < s.schemesBlockedUntil)
          return fail(`A PF está de olho: esquemas travados por ${s.schemesBlockedUntil - s.totalRounds} rodada(s).`)
        const readyAt = s.schemeCooldowns[id] ?? 0
        if (s.totalRounds < readyAt) return fail(`Disponível em ${readyAt - s.totalRounds} rodada(s).`)
        const ps = s.pendingSchemes
        const round = s.round
        const rivalId = directRivalId(s)
        if (id === 'combinar-resultado' && ps.betRound === round)
          return fail('Você já apostou contra o próprio time nesta rodada.')
        if (id === 'apostar-contra' && ps.fixRound === round) return fail('Você já combinou a vitória nesta rodada.')
        if ((id === 'mala-branca' || id === 'aliciar-rival') && !rivalId) return fail('Não há concorrente direto para atingir.')
        if (id === 'combinar-resultado' && ps.fixRound === round) return fail('Este jogo já está combinado.')
        if (id === 'mala-branca' && ps.malaRound === round) return fail('A mala desta rodada já foi entregue.')
        if (id === 'apostar-contra' && ps.betRound === round) return fail('A aposta desta rodada já está feita.')
        const stake = id === 'apostar-contra' ? Math.round(Math.max(0, s.resources.personalWealth) * BET_SHARE) : 0
        if (id === 'apostar-contra' && stake < 1000) return fail('Seu patrimônio não dá nem para a aposta mínima.')
        const cost = def.personalCost * scaleOf(s.division) + stake
        if (s.resources.personalWealth < cost) return fail(`Você precisa de ${formatMoney(cost)} no próprio bolso.`)

        const res = { ...s.resources }
        res.personalWealth -= cost
        const caught = chance(def.scandalChance + res.mediaPressure / 400 + res.investigation / 500)
        res.investigation = clamp(res.investigation + (caught ? Math.round(def.investigation * 1.6) : def.investigation), 0, 100)
        if (caught) {
          res.approval = clamp(res.approval - 8, 0, 100)
          res.mediaPressure = clamp(res.mediaPressure + 12, 0, 100)
        }
        let pendingSchemes = ps
        let rivals = s.rivals
        if (!caught) {
          if (id === 'combinar-resultado') pendingSchemes = { ...ps, fixRound: round }
          if (id === 'apostar-contra') pendingSchemes = { ...ps, betRound: round, betStake: stake }
          if (id === 'mala-branca') pendingSchemes = { ...ps, malaRound: round, malaClubId: rivalId }
          if (id === 'aliciar-rival')
            rivals = rivals.map((r) => (r.id === rivalId ? { ...r, strength: Math.max(30, r.strength - ALICIAR_STRENGTH) } : r))
        }
        // Alvo real nunca é citado em esquema ilícito: só clubes fictícios aparecem pelo nome.
        const targetRival = rivalId ? s.rivals.find((r) => r.id === rivalId) : undefined
        const target = targetRival?.realId ? 'o concorrente direto' : rivalId ? clubName(s, rivalId) : ''
        set({
          resources: res,
          pendingSchemes,
          rivals,
          schemeCooldowns: { ...s.schemeCooldowns, [id]: s.totalRounds + def.cooldownRounds },
          stats: { ...s.stats, schemesDone: s.stats.schemesDone + 1 },
          gameOver: res.approval < IMPEACHMENT_THRESHOLD ? 'impeachment' : s.gameOver,
          news: caught ? [makeNews(s, `ESCÂNDALO: ${def.scandalText}`, 'scandal'), ...s.news].slice(0, 50) : s.news,
        })
        if (caught) return { ok: false, message: `Deu ruim: ${def.scandalText}` }
        const extra = id === 'mala-branca' || id === 'aliciar-rival' ? ` Alvo: ${target}.` : ''
        return { ok: true, message: `${def.successText}${extra}` }
      },

      hireCriminalLawyer: () => {
        const s = get()
        if (!s.profile || s.gameOver) return fail('Sua gestão terminou.')
        if (s.resources.investigation <= 0) return fail('Não há investigação contra você. Ainda.')
        const readyAt = s.schemeCooldowns.criminalista ?? 0
        if (s.totalRounds < readyAt) return fail(`O doutor volta a atender em ${readyAt - s.totalRounds} rodada(s).`)
        const cost = CRIMINAL_LAWYER.cost * scaleOf(s.division)
        if (s.resources.personalWealth < cost) return fail(`Os honorários são ${formatMoney(cost)}, à vista.`)
        set({
          resources: {
            ...s.resources,
            personalWealth: s.resources.personalWealth - cost,
            investigation: Math.max(0, s.resources.investigation - CRIMINAL_LAWYER.reduction),
          },
          schemeCooldowns: { ...s.schemeCooldowns, criminalista: s.totalRounds + CRIMINAL_LAWYER.cooldownRounds },
        })
        return { ok: true, message: 'O criminalista conseguiu anular duas provas por "vício formal". Investigação esfriou.' }
      },

      restartSmallerClub: () => {
        const s = get()
        if (!s.profile) return
        const keep = s.resources.personalWealth
        const club = pick([
          { name: 'Esporte Clube Vila Esperança', short: 'VES' },
          { name: 'Associação Desportiva Recomeço', short: 'REC' },
          { name: 'Clube Atlético Segunda Chance', short: 'SCH' },
        ])
        const stats = s.stats
        get().startCareer(
          { presidentName: s.profile.presidentName, clubName: club.name, clubShort: club.short, colors: s.profile.colors },
          keep,
        )
        set({
          stats: {
            ...get().stats,
            impeachmentsSurvived: stats.impeachmentsSurvived,
            titles: stats.titles,
            libertadores: stats.libertadores,
            estaduais: stats.estaduais,
            copasDoBrasil: stats.copasDoBrasil,
          },
        })
      },
    }),
    {
      name: 'bastidores-fc:president',
      version: 2,
      storage: createJSONStorage(() => localStorage),
      migrate: (persisted) => sanitizePresident(persisted) as PresidentState,
      merge: (persisted, current) => ({ ...current, ...sanitizePresident(persisted) }),
      partialize: (s): PresidentPersistedState => selectPresidentPersisted(s),
    },
  ),
)

export function selectPresidentPersisted(s: PresidentPersistedState): PresidentPersistedState {
  return {
    profile: s.profile,
    resources: s.resources,
    division: s.division,
    season: s.season,
    round: s.round,
    totalRounds: s.totalRounds,
    rivals: s.rivals,
    fixtures: s.fixtures,
    table: s.table,
    squad: s.squad,
    market: s.market,
    coachId: s.coachId,
    stadiumLevel: s.stadiumLevel,
    ctLevel: s.ctLevel,
    membershipLevel: s.membershipLevel,
    sponsorId: s.sponsorId,
    sponsorRoundsLeft: s.sponsorRoundsLeft,
    debt: s.debt,
    debtInterest: s.debtInterest,
    fanBase: s.fanBase,
    bonusLevel: s.bonusLevel,
    refereeRounds: s.refereeRounds,
    losingStreak: s.losingStreak,
    crises: s.crises,
    politicsCooldowns: s.politicsCooldowns,
    safOfferedSeason: s.safOfferedSeason,
    bonusClaimedSeason: s.bonusClaimedSeason,
    talksBlocked: s.talksBlocked,
    offers: s.offers,
    liveMatch: s.liveMatch,
    nearImpeachment: s.nearImpeachment,
    cups: s.cups,
    qualifiedLibertadores: s.qualifiedLibertadores,
    pendingSchemes: s.pendingSchemes,
    schemeCooldowns: s.schemeCooldowns,
    justiceLevel: s.justiceLevel,
    schemesBlockedUntil: s.schemesBlockedUntil,
    lastReport: s.lastReport,
    finances: s.finances,
    news: s.news,
    stats: s.stats,
    gameOver: s.gameOver,
    seasonSummary: s.seasonSummary,
  }
}
