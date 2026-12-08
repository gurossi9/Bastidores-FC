import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import { POSITIONS } from '../data/agent/players'
import {
  CAREER_MAX_AGE,
  CAREER_ORIGINS,
  CAREER_START_AGE,
  ORIGIN_POTENTIAL_BONUS,
  academyClubsFor,
  careerEventCooldownAfter,
  europeanClubRef,
  getCareerAgent,
  getCareerCelebration,
  getCareerDecision,
  getCareerEvent,
  getCareerLifestyleItem,
  getCareerMilestone,
  getCareerNightOut,
  getCareerOrigin,
  getCareerRest,
  getCareerSocialAction,
  getCareerSponsor,
  getCareerTier,
  getCareerTraining,
  getCareerTrial,
  getEuropeanCareerClub,
  getVarzeaTeam,
  isCareerOriginId,
  isCareerTierId,
  NATIONAL_TEAM_ORDER,
  pickCareerEvent,
  realClubRef,
  startingAttributes,
  startingStatus,
  tierAtLeast,
  trialChance,
  varzeaClubRef,
  BASE_CAREER_STATUS,
  referenceSalary,
  expectedRole,
} from '../data/playerCareer'
import { getRealClub } from '../data/realClubs'
import { PERSONALITIES } from '../lib/football'
import {
  MAX_AGENDA,
  academyContract,
  ageDecline,
  applyEffects,
  avgRating,
  buildOffer,
  competitionName,
  contractFromOffer,
  currentClubOf,
  eligibleNationalCall,
  europeanOfferClub,
  freshSeasonStats,
  generateLoanOffers,
  generateOffers,
  isWindowWeek,
  matchExperience,
  nationalLevelIndex,
  overallOf,
  promotionOffer,
  reachedMilestones,
  seasonYear,
  simulateMatch,
  titleChance,
  trainAttributes,
  clampStat,
} from '../lib/playerCareerEngine'
import { chance, pick, randInt, uid } from '../lib/random'
import { arrayOr, finiteOr, intInRange, mergeNumbers, recordOr } from '../lib/safe'
import type { Position } from '../types/agent'
import type { Personality, PlayerAttributes } from '../types/football'
import type {
  CareerClubRef,
  CareerContract,
  CareerDecisionId,
  CareerEventInstance,
  CareerFoot,
  CareerInjury,
  CareerMatchReport,
  CareerNationalTeam,
  CareerNewsItem,
  CareerOffer,
  CareerOriginId,
  CareerProfile,
  CareerRole,
  CareerSeasonStats,
  CareerSponsorship,
  CareerTierId,
  NationalTeamLevel,
  PlayerCareerState,
} from '../types/playerCareer'
import { sanitizeText, sanitizeTextOr } from '../utils/saveSecurity'

export const PLAYER_CAREER_VERSION = 1
const MAX_NEWS = 40
const MAX_HISTORY = 40

export type PlayerCareerPersistedState = PlayerCareerState

export interface ActionResult {
  ok: boolean
  message: string
}

export interface StartCareerInput {
  name: string
  nickname: string
  position: Position
  foot: CareerFoot
  originId: CareerOriginId
  personality: Personality
  varzeaTeamId: string
  shirtNumber: number
}

/** Resultado de um evento resolvido (mostrado uma vez na tela; não é salvo). */
export interface CareerEventOutcome {
  title: string
  text: string
  tone: 'good' | 'bad' | 'neutral'
}

interface PlayerCareerActions {
  lastOutcome: CareerEventOutcome | null
  startCareer: (input: StartCareerInput) => ActionResult
  train: (trainingId: string) => ActionResult
  rest: (restId: string) => ActionResult
  nightOut: (nightId: string) => ActionResult
  social: (actionId: string) => ActionResult
  doTrial: (trialId: string) => ActionResult
  playWeek: () => ActionResult
  resolveEvent: (choiceId: string) => ActionResult
  acceptOffer: (offerId: string) => ActionResult
  rejectOffer: (offerId: string) => ActionResult
  takeDecision: (id: CareerDecisionId) => ActionResult
  hireAgent: (agentId: string) => ActionResult
  signSponsor: (sponsorId: string) => ActionResult
  buyItem: (itemId: string) => ActionResult
  setCelebration: (id: string | null) => ActionResult
  dismissOutcome: () => void
  resetCareer: () => void
  hydratePlayer: (data: PlayerCareerPersistedState) => void
}

export type PlayerCareerStore = PlayerCareerState & PlayerCareerActions

const freshState = (): PlayerCareerState => ({
  version: PLAYER_CAREER_VERSION,
  profile: null,
  attributes: { finalizacao: 20, passe: 20, drible: 20, velocidade: 20, marcacao: 20, fisico: 20, cabeceio: 20, reflexos: 10 },
  potential: 70,
  status: { ...BASE_CAREER_STATUS },
  cash: 0,
  followers: 0,
  season: 1,
  week: 1,
  tier: 'varzea',
  varzeaTeamId: null,
  contract: null,
  agentId: null,
  currentSeason: null,
  history: [],
  injury: null,
  sponsorships: [],
  ownedItems: [],
  offers: [],
  nationalTeam: { level: null, caps: 0, goals: 0, lastCallUpSeason: null, tournaments: [] },
  milestones: [],
  flags: [],
  eventCooldowns: {},
  pendingEvent: null,
  lastMatch: null,
  news: [],
  retired: false,
  totalWeeks: 0,
  weekDone: [],
  trialCooldownUntil: 0,
  decisionCooldowns: {},
})

export const PLAYER_DEFAULTS: PlayerCareerPersistedState = freshState()

// ─── Normalização de saves (migração sem apagar dados) ──────────────────────

const ROLES: CareerRole[] = ['titular', 'rodizio', 'reserva', 'promessa', 'encostado']
const FEET: CareerFoot[] = ['destro', 'canhoto', 'ambidestro']
const PERSONALITY_IDS = Object.keys(PERSONALITIES) as Personality[]
const isRecord = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v)
const str = (v: unknown): string => (typeof v === 'string' ? v : '')

const sanitizeClubRef = (raw: unknown): CareerClubRef | null => {
  if (!isRecord(raw)) return null
  const id = str(raw.id)
  const tier: CareerTierId | undefined = isCareerTierId(raw.tier) ? raw.tier : undefined
  if (raw.kind === 'real') {
    const real = getRealClub(id)
    return real ? realClubRef(real, tier ?? real.division) : null
  }
  const eu = getEuropeanCareerClub(id)
  if (eu) return europeanClubRef(eu)
  const vz = getVarzeaTeam(id)
  return vz ? varzeaClubRef(vz) : null
}

const sanitizeSeason = (raw: unknown): CareerSeasonStats | null => {
  if (!isRecord(raw)) return null
  const base = freshSeasonStats(1, null, 'varzea')
  const nums = mergeNumbers(
    {
      season: base.season,
      matches: 0,
      starts: 0,
      goals: 0,
      assists: 0,
      cleanSheets: 0,
      ratingSum: 0,
      yellowCards: 0,
      redCards: 0,
      injuryWeeks: 0,
    },
    raw,
  )
  return {
    ...base,
    ...nums,
    clubId: sanitizeTextOr(raw.clubId, 'sem-clube', 60),
    clubName: sanitizeTextOr(raw.clubName, 'Sem clube', 60),
    tier: isCareerTierId(raw.tier) ? raw.tier : 'varzea',
    trophies: arrayOr<unknown>(raw.trophies).map((t) => sanitizeText(t, 60)).filter(Boolean),
  }
}

const sanitizeContract = (raw: unknown): CareerContract | null => {
  if (!isRecord(raw)) return null
  const club = sanitizeClubRef(raw.club)
  if (!club) return null
  return {
    club,
    role: ROLES.includes(raw.role as CareerRole) ? (raw.role as CareerRole) : 'reserva',
    salary: Math.max(0, finiteOr(raw.salary, 0)),
    startSeason: intInRange(raw.startSeason, 1, 99, 1),
    untilSeason: intInRange(raw.untilSeason, 1, 120, 1),
    releaseClause: Math.max(0, finiteOr(raw.releaseClause, 0)),
    signingBonus: Math.max(0, finiteOr(raw.signingBonus, 0)),
    goalBonus: Math.max(0, finiteOr(raw.goalBonus, 0)),
    imageRights: intInRange(raw.imageRights, 0, 100, 50),
    loanFrom: sanitizeClubRef(raw.loanFrom),
  }
}

const sanitizeOffer = (raw: unknown): CareerOffer | null => {
  if (!isRecord(raw)) return null
  const club = sanitizeClubRef(raw.club)
  if (!club) return null
  return {
    id: sanitizeTextOr(raw.id, uid('proposta'), 60),
    club,
    role: ROLES.includes(raw.role as CareerRole) ? (raw.role as CareerRole) : 'reserva',
    salary: Math.max(0, finiteOr(raw.salary, 0)),
    seasons: intInRange(raw.seasons, 1, 6, 1),
    signingBonus: Math.max(0, finiteOr(raw.signingBonus, 0)),
    transferFee: Math.max(0, finiteOr(raw.transferFee, 0)),
    loan: raw.loan === true,
    expiresWeek: intInRange(raw.expiresWeek, 0, 60, 0),
  }
}

const sanitizeProfile = (raw: unknown): CareerProfile | null => {
  if (!isRecord(raw) || !isCareerOriginId(raw.originId)) return null
  const name = sanitizeText(raw.name, 32)
  if (name.length < 2) return null
  return {
    name,
    nickname: sanitizeTextOr(raw.nickname, name.split(' ')[0] ?? name, 20),
    age: intInRange(raw.age, CAREER_START_AGE, CAREER_MAX_AGE + 1, CAREER_START_AGE),
    position: POSITIONS.includes(raw.position as Position) ? (raw.position as Position) : 'ATA',
    foot: FEET.includes(raw.foot as CareerFoot) ? (raw.foot as CareerFoot) : 'destro',
    originId: raw.originId,
    personality: PERSONALITY_IDS.includes(raw.personality as Personality) ? (raw.personality as Personality) : 'profissional',
    shirtNumber: intInRange(raw.shirtNumber, 1, 99, 10),
    celebrationId: getCareerCelebration(str(raw.celebrationId)) ? str(raw.celebrationId) : null,
    startedAt: finiteOr(raw.startedAt, Date.now()),
  }
}

const sanitizeMatch = (raw: unknown): CareerMatchReport | null => {
  if (!isRecord(raw)) return null
  const opponent = sanitizeClubRef(raw.opponent)
  if (!opponent) return null
  return {
    id: sanitizeTextOr(raw.id, uid('jogo'), 60),
    season: intInRange(raw.season, 1, 120, 1),
    week: intInRange(raw.week, 1, 60, 1),
    competition: sanitizeTextOr(raw.competition, 'Partida', 60),
    opponent,
    home: raw.home === true,
    goalsFor: intInRange(raw.goalsFor, 0, 20, 0),
    goalsAgainst: intInRange(raw.goalsAgainst, 0, 20, 0),
    minutes: intInRange(raw.minutes, 0, 120, 0),
    rating: Math.min(10, Math.max(0, finiteOr(raw.rating, 6))),
    goals: intInRange(raw.goals, 0, 10, 0),
    assists: intInRange(raw.assists, 0, 10, 0),
    derbyName: typeof raw.derbyName === 'string' ? sanitizeText(raw.derbyName, 40) || null : null,
    highlight: sanitizeText(raw.highlight, 140),
  }
}

/** Normaliza o estado salvo do Modo 3 (LocalStorage, slot, nuvem ou JSON). Nunca apaga a carreira por campo novo. */
export const sanitizePlayerCareer = (raw: unknown): PlayerCareerState => {
  const base = freshState()
  const data = recordOr<unknown>(raw)
  const profile = sanitizeProfile(data.profile)
  if (!profile) return base
  const attributes = mergeNumbers(base.attributes, data.attributes)
  for (const k of Object.keys(attributes) as (keyof PlayerAttributes)[]) attributes[k] = Math.min(99, Math.max(1, attributes[k]))
  const status = mergeNumbers(base.status, data.status)
  for (const k of Object.keys(status) as (keyof typeof status)[]) status[k] = clampStat(status[k])
  const tier = isCareerTierId(data.tier) ? data.tier : 'varzea'
  const nt = recordOr<unknown>(data.nationalTeam)
  const nationalTeam: CareerNationalTeam = {
    level: NATIONAL_TEAM_ORDER.includes(nt.level as NationalTeamLevel) ? (nt.level as NationalTeamLevel) : null,
    caps: intInRange(nt.caps, 0, 999, 0),
    goals: intInRange(nt.goals, 0, 999, 0),
    lastCallUpSeason: typeof nt.lastCallUpSeason === 'number' ? intInRange(nt.lastCallUpSeason, 1, 120, 1) : null,
    tournaments: arrayOr<unknown>(nt.tournaments).map((t) => sanitizeText(t, 60)).filter(Boolean).slice(-30),
  }
  const injuryRaw = recordOr<unknown>(data.injury)
  const injury: CareerInjury | null =
    typeof injuryRaw.weeksLeft === 'number' && injuryRaw.weeksLeft > 0
      ? {
          id: sanitizeTextOr(injuryRaw.id, uid('lesao'), 60),
          name: sanitizeTextOr(injuryRaw.name, 'Lesão', 60),
          weeksLeft: intInRange(injuryRaw.weeksLeft, 1, 52, 1),
          severity: intInRange(injuryRaw.severity, 1, 3, 1) as 1 | 2 | 3,
        }
      : null
  const pendingRaw = recordOr<unknown>(data.pendingEvent)
  const pendingEvent: CareerEventInstance | null = getCareerEvent(str(pendingRaw.eventId))
    ? { eventId: str(pendingRaw.eventId), week: intInRange(pendingRaw.week, 1, 60, 1), season: intInRange(pendingRaw.season, 1, 120, 1) }
    : null
  const cooldowns: Record<string, number> = {}
  for (const [k, v] of Object.entries(recordOr<unknown>(data.eventCooldowns))) if (getCareerEvent(k)) cooldowns[k] = Math.max(0, finiteOr(v, 0))
  const decisionCooldowns: Record<string, number> = {}
  for (const [k, v] of Object.entries(recordOr<unknown>(data.decisionCooldowns))) if (getCareerDecision(k)) decisionCooldowns[k] = Math.max(0, finiteOr(v, 0))
  return {
    version: PLAYER_CAREER_VERSION,
    profile,
    attributes,
    potential: intInRange(data.potential, 30, 99, 70),
    status,
    cash: Math.max(0, finiteOr(data.cash, 0)),
    followers: Math.max(0, Math.round(finiteOr(data.followers, 0))),
    season: intInRange(data.season, 1, 120, 1),
    week: intInRange(data.week, 1, 60, 1),
    tier,
    varzeaTeamId: getVarzeaTeam(str(data.varzeaTeamId)) ? str(data.varzeaTeamId) : null,
    contract: sanitizeContract(data.contract),
    agentId: getCareerAgent(str(data.agentId)) ? str(data.agentId) : null,
    currentSeason: sanitizeSeason(data.currentSeason),
    history: arrayOr<unknown>(data.history)
      .map(sanitizeSeason)
      .filter((x): x is CareerSeasonStats => x !== null)
      .slice(-MAX_HISTORY),
    injury,
    sponsorships: arrayOr<unknown>(data.sponsorships)
      .filter(isRecord)
      .filter((sp) => getCareerSponsor(str(sp.sponsorId)))
      .map((sp): CareerSponsorship => ({
        sponsorId: str(sp.sponsorId),
        monthly: Math.max(0, finiteOr(sp.monthly, 0)),
        untilSeason: intInRange(sp.untilSeason, 1, 120, 1),
      })),
    ownedItems: arrayOr<unknown>(data.ownedItems).map(str).filter((id, i, arr) => getCareerLifestyleItem(id) && arr.indexOf(id) === i),
    offers: arrayOr<unknown>(data.offers)
      .map(sanitizeOffer)
      .filter((o): o is CareerOffer => o !== null)
      .slice(0, 8),
    nationalTeam,
    milestones: arrayOr<unknown>(data.milestones).map(str).filter((id) => getCareerMilestone(id)),
    flags: arrayOr<unknown>(data.flags)
      .map((f) => sanitizeText(f, 40))
      .filter(Boolean)
      .slice(0, 60),
    eventCooldowns: cooldowns,
    pendingEvent,
    lastMatch: sanitizeMatch(data.lastMatch),
    news: arrayOr<unknown>(data.news)
      .filter(isRecord)
      .map(
        (n): CareerNewsItem => ({
          id: sanitizeTextOr(n.id, uid('nota'), 60),
          at: finiteOr(n.at, Date.now()),
          season: intInRange(n.season, 1, 120, 1),
          week: intInRange(n.week, 1, 60, 1),
          tone: n.tone === 'good' || n.tone === 'bad' ? n.tone : 'neutral',
          text: sanitizeText(n.text, 200),
        }),
      )
      .filter((n) => n.text.length > 0)
      .slice(0, MAX_NEWS),
    retired: data.retired === true,
    totalWeeks: intInRange(data.totalWeeks, 0, 10000, 0),
    weekDone: arrayOr<unknown>(data.weekDone)
      .map((w) => sanitizeText(w, 60))
      .filter(Boolean)
      .slice(0, MAX_AGENDA + 2),
    trialCooldownUntil: intInRange(data.trialCooldownUntil, 0, 10000, 0),
    decisionCooldowns,
  }
}

// ─── Ajudantes internos ─────────────────────────────────────────────────────

const persisted = (s: PlayerCareerState): PlayerCareerState => ({
  version: s.version,
  profile: s.profile,
  attributes: s.attributes,
  potential: s.potential,
  status: s.status,
  cash: s.cash,
  followers: s.followers,
  season: s.season,
  week: s.week,
  tier: s.tier,
  varzeaTeamId: s.varzeaTeamId,
  contract: s.contract,
  agentId: s.agentId,
  currentSeason: s.currentSeason,
  history: s.history,
  injury: s.injury,
  sponsorships: s.sponsorships,
  ownedItems: s.ownedItems,
  offers: s.offers,
  nationalTeam: s.nationalTeam,
  milestones: s.milestones,
  flags: s.flags,
  eventCooldowns: s.eventCooldowns,
  pendingEvent: s.pendingEvent,
  lastMatch: s.lastMatch,
  news: s.news,
  retired: s.retired,
  totalWeeks: s.totalWeeks,
  weekDone: s.weekDone,
  trialCooldownUntil: s.trialCooldownUntil,
  decisionCooldowns: s.decisionCooldowns,
})

export const selectPlayerPersisted = (s: PlayerCareerStore): PlayerCareerPersistedState => persisted(s)

const addNews = (s: PlayerCareerState, text: string, tone: CareerNewsItem['tone'] = 'neutral'): PlayerCareerState => ({
  ...s,
  news: [{ id: uid('nota'), at: Date.now(), season: s.season, week: s.week, tone, text }, ...s.news].slice(0, MAX_NEWS),
})

/** Marcos novos viram notícia (a conquista do Hub é dada pelo `gameEvents`). */
const withMilestones = (s: PlayerCareerState): PlayerCareerState => {
  const reached = reachedMilestones(s)
  const fresh = reached.filter((id) => !s.milestones.includes(id))
  if (fresh.length === 0) return s
  let out: PlayerCareerState = { ...s, milestones: [...s.milestones, ...fresh] }
  for (const id of fresh) {
    const m = getCareerMilestone(id)
    if (m) out = addNews(out, `Marco da carreira: ${m.name}. ${m.description}`, 'good')
  }
  return out
}

const fail = (message: string): ActionResult => ({ ok: false, message })

/** Checagens comuns de agenda (carreira ativa, sem evento pendente, slot livre). */
const agendaBlock = (s: PlayerCareerState): string | null => {
  if (!s.profile) return 'Comece uma carreira primeiro.'
  if (s.retired) return 'Carreira encerrada.'
  if (s.pendingEvent) return 'Resolva a situação pendente antes.'
  if (s.weekDone.length >= MAX_AGENDA) return `A agenda da semana está cheia (${MAX_AGENDA} compromissos). Jogue a semana.`
  return null
}

const eventContext = (s: PlayerCareerState) => ({
  tier: s.tier,
  age: s.profile?.age ?? CAREER_START_AGE,
  fame: s.status.fama,
  discipline: s.status.disciplina,
  followers: s.followers,
  personality: s.profile?.personality ?? 'profissional',
  hasContract: s.contract !== null,
  flags: s.flags,
  absoluteWeek: s.totalWeeks,
  cooldowns: s.eventCooldowns,
})

/** Sorteia um evento (opcionalmente só de uma categoria) e deixa pendente. */
const triggerEvent = (s: PlayerCareerState, category?: string): PlayerCareerState => {
  const ctx = eventContext(s)
  let ev = pickCareerEvent(ctx, Math.random())
  if (category) {
    for (let i = 0; i < 8 && ev && ev.category !== category; i++) ev = pickCareerEvent(ctx, Math.random())
    if (ev && ev.category !== category) ev = null
  }
  if (!ev) return s
  return {
    ...s,
    pendingEvent: { eventId: ev.id, week: s.week, season: s.season },
    eventCooldowns: { ...s.eventCooldowns, [ev.id]: careerEventCooldownAfter(ev, s.totalWeeks) },
  }
}

/** Fecha as estatísticas do clube atual e abre a do novo (troca de clube no meio da temporada). */
const switchSeasonStats = (s: PlayerCareerState, club: CareerClubRef): PlayerCareerState => {
  const cur = s.currentSeason
  const history = cur && cur.matches > 0 ? [...s.history, cur].slice(-MAX_HISTORY) : s.history
  return { ...s, history, currentSeason: freshSeasonStats(s.season, club, club.tier) }
}

/** Seleção: convocação por critério esportivo. */
const nationalCallUp = (s: PlayerCareerState): PlayerCareerState => {
  if (!s.profile) return s
  const call = eligibleNationalCall(s)
  if (!call || !chance(0.6)) return s
  const caps = randInt(2, 4)
  const rate = s.profile.position === 'ATA' ? 0.35 : s.profile.position === 'MEI' || s.profile.position === 'PNT' ? 0.2 : 0.05
  let goals = 0
  for (let i = 0; i < caps; i++) if (chance(rate)) goals += 1
  const tournament = `${pick(call.tournaments)} ${seasonYear(s.season)}`
  const prevIdx = nationalLevelIndex(s.nationalTeam.level)
  const idx = NATIONAL_TEAM_ORDER.indexOf(call.level)
  let out: PlayerCareerState = {
    ...s,
    cash: s.cash + call.callUpFee,
    status: { ...s.status, fama: clampStat(s.status.fama + call.fameGain), moral: clampStat(s.status.moral + call.moraleGain) },
    nationalTeam: {
      level: idx > prevIdx ? call.level : s.nationalTeam.level,
      caps: s.nationalTeam.caps + caps,
      goals: s.nationalTeam.goals + goals,
      lastCallUpSeason: s.season,
      tournaments: [...s.nationalTeam.tournaments, tournament].slice(-30),
    },
  }
  out = addNews(
    out,
    `Convocado! ${s.profile.nickname} vai para a ${call.name} (${tournament}): ${caps} jogos${goals > 0 ? ` e ${goals} gol${goals > 1 ? 's' : ''}` : ''}.`,
    'good',
  )
  return out
}

/** Virada de temporada: títulos, histórico, idade, contratos, patrocínios e aposentadoria. */
const endSeason = (input: PlayerCareerState): PlayerCareerState => {
  let s = input
  if (!s.profile) return s
  const club = currentClubOf(s)
  const cur = s.currentSeason ?? freshSeasonStats(s.season, club, s.tier)
  let season = { ...cur }
  if (club && season.matches >= 5 && chance(titleChance(club, avgRating(season)))) {
    const trophy = `${competitionName(club)} ${seasonYear(s.season)}`
    season = { ...season, trophies: [...season.trophies, trophy] }
    s = addNews(s, `É campeão! ${club.name} conquista o ${trophy} com ${s.profile.nickname} no elenco.`, 'good')
    s = { ...s, status: { ...s.status, fama: clampStat(s.status.fama + 5), moral: clampStat(s.status.moral + 10), relacaoTorcida: clampStat(s.status.relacaoTorcida + 8) } }
  }
  s = { ...s, currentSeason: season }
  s = nationalCallUp(s)
  const history = (s.currentSeason && (s.currentSeason.matches > 0 || club) ? [...s.history, s.currentSeason] : s.history).slice(-MAX_HISTORY)
  const age = s.profile!.age + 1
  const nextSeason = s.season + 1
  s = {
    ...s,
    history,
    profile: { ...s.profile!, age },
    attributes: ageDecline(s.attributes, age),
    season: nextSeason,
    week: 1,
    offers: [],
    flags: s.flags.filter((f) => f !== 'testar-mercado' && f !== 'forcou-saida'),
  }
  // Contrato vencido: empréstimo volta para o dono; contrato comum vira passe livre.
  if (s.contract && s.contract.untilSeason < nextSeason) {
    const c = s.contract
    if (c.loanFrom) {
      const role = expectedRole(c.loanFrom.tier, overallOf(s), age)
      s = {
        ...s,
        tier: c.loanFrom.tier,
        contract: { ...c, club: c.loanFrom, loanFrom: null, role, salary: referenceSalary(c.loanFrom.tier, role), startSeason: nextSeason, untilSeason: nextSeason + 1 },
      }
      s = addNews(s, `Fim do empréstimo: ${s.profile!.nickname} se reapresenta no ${c.loanFrom.name}.`)
    } else {
      s = { ...s, contract: null }
      s = addNews(s, `Contrato com o ${c.club.name} acabou. ${s.profile!.nickname} está de passe livre e ouvindo propostas.`, 'neutral')
    }
  }
  // Base que não subiu até os 21 é dispensada.
  if (s.tier === 'base' && age >= 21) {
    const from = s.contract?.club.name ?? 'a base'
    s = { ...s, contract: null, tier: 'serie-d' }
    s = addNews(s, `Dispensado da base do ${from} aos ${age} anos. Hora de rodar pelos clubes de Série D.`, 'bad')
  }
  // Patrocínios vencidos ou com exigência não cumprida caem.
  const kept: CareerSponsorship[] = []
  for (const sp of s.sponsorships) {
    const def = getCareerSponsor(sp.sponsorId)
    if (!def || sp.untilSeason < nextSeason) continue
    const req = def.requirement
    const value = req.kind === 'disciplina' ? s.status.disciplina : req.kind === 'fama' ? s.status.fama : s.followers
    if (value < req.min) {
      s = addNews(s, `${def.brand} rompe o patrocínio: a exigência de ${req.kind} não foi cumprida.`, 'bad')
      continue
    }
    kept.push(sp)
  }
  s = { ...s, sponsorships: kept, currentSeason: freshSeasonStats(nextSeason, currentClubOf(s), s.tier) }
  s = addNews(s, `Começa a temporada ${seasonYear(nextSeason)}. ${s.profile!.nickname} chega aos ${age} anos com overall ${overallOf(s)}.`)
  if (age >= CAREER_MAX_AGE) {
    s = addNews({ ...s, retired: true }, `Aos ${age} anos, o corpo pediu: ${s.profile!.nickname} encerra a carreira.`, 'neutral')
  }
  return s
}

// ─── Store ──────────────────────────────────────────────────────────────────

export const usePlayerCareerStore = create<PlayerCareerStore>()(
  persist(
    (set, get) => {
      const commit = (next: PlayerCareerState): void => {
        set(withMilestones(next))
      }
      const state = (): PlayerCareerState => persisted(get())

      return {
        ...freshState(),
        lastOutcome: null,

        startCareer: (input) => {
          const name = sanitizeText(input.name, 32)
          if (name.length < 2) return fail('Nome muito curto.')
          if (!isCareerOriginId(input.originId) || !POSITIONS.includes(input.position)) return fail('Origem ou posição inválida.')
          const origin = getCareerOrigin(input.originId)
          const team = origin.varzeaTeams.find((t) => t.id === input.varzeaTeamId) ?? origin.varzeaTeams[0]
          if (!team) return fail('Time de várzea inválido.')
          const profile: CareerProfile = {
            name,
            nickname: sanitizeTextOr(input.nickname, name.split(' ')[0] ?? name, 20),
            age: CAREER_START_AGE,
            position: input.position,
            foot: FEET.includes(input.foot) ? input.foot : 'destro',
            originId: origin.id,
            personality: PERSONALITY_IDS.includes(input.personality) ? input.personality : 'profissional',
            shirtNumber: intInRange(input.shirtNumber, 1, 99, 10),
            celebrationId: null,
            startedAt: Date.now(),
          }
          const potential = Math.min(95, 64 + randInt(0, 22) + ORIGIN_POTENTIAL_BONUS[origin.id])
          const club = varzeaClubRef(team)
          let s: PlayerCareerState = {
            ...freshState(),
            profile,
            attributes: startingAttributes(profile.position, origin.id),
            potential,
            status: startingStatus(origin.id),
            cash: origin.startingCash,
            varzeaTeamId: team.id,
            currentSeason: freshSeasonStats(1, club, 'varzea'),
          }
          s = addNews(s, `${profile.nickname}, ${CAREER_START_AGE} anos, estreia no ${team.name} (${team.ground}). O sonho começa no terrão.`, 'good')
          set({ ...s, lastOutcome: null })
          return { ok: true, message: `Bem-vindo ao ${team.name}!` }
        },

        train: (trainingId) => {
          const s = state()
          const block = agendaBlock(s)
          if (block) return fail(block)
          const t = getCareerTraining(trainingId)
          if (!t) return fail('Treino inexistente.')
          if (!tierAtLeast(s.tier, t.minTier)) return fail(`Disponível a partir de ${getCareerTier(t.minTier).short}.`)
          if (s.injury && t.focus !== 'recuperacao') return fail('Lesionado: só dá para fazer recuperação.')
          if (t.energyCost > 0 && s.status.energia < t.energyCost) return fail('Energia insuficiente. Descanse ou jogue a semana.')
          if (s.cash < t.cashCost) return fail('Sem dinheiro para esse treino.')
          if (s.weekDone.includes(`treino:${t.id}`)) return fail('Esse treino já foi feito nesta semana.')
          let next: PlayerCareerState = {
            ...s,
            attributes: trainAttributes(s, t.attributes, t.gain),
            cash: s.cash - t.cashCost,
            weekDone: [...s.weekDone, `treino:${t.id}`],
            status: {
              ...s.status,
              energia: clampStat(s.status.energia - t.energyCost),
              condicao: clampStat(s.status.condicao + t.conditionDelta),
              disciplina: clampStat(s.status.disciplina + t.disciplineDelta),
              moral: clampStat(s.status.moral + t.moraleDelta),
            },
          }
          if (s.injury && t.focus === 'recuperacao' && s.injury.weeksLeft > 1 && chance(0.4)) {
            next = { ...next, injury: { ...s.injury, weeksLeft: s.injury.weeksLeft - 1 } }
          }
          const risk = t.injuryRisk * (next.status.condicao < 40 ? 3 : 1)
          if (!s.injury && chance(risk)) {
            const weeks = randInt(1, 3)
            next = addNews(applyEffects(next, { injuryWeeks: weeks }), `${s.profile!.nickname} sente a coxa no treino e desfalca o time por ${weeks} semana${weeks > 1 ? 's' : ''}.`, 'bad')
            commit(next)
            return fail(`Lesão no treino: ${weeks} semana${weeks > 1 ? 's' : ''} fora.`)
          }
          commit(next)
          return { ok: true, message: `${t.name} concluído.` }
        },

        rest: (restId) => {
          const s = state()
          const block = agendaBlock(s)
          if (block) return fail(block)
          const r = getCareerRest(restId)
          if (!r) return fail('Folga inexistente.')
          if (s.cash < r.cashCost) return fail('Sem dinheiro para isso.')
          if (s.weekDone.includes(`folga:${r.id}`)) return fail('Já feito nesta semana.')
          const next = applyEffects({ ...s, cash: s.cash - r.cashCost, weekDone: [...s.weekDone, `folga:${r.id}`] }, r.effects)
          commit(next)
          return { ok: true, message: r.name }
        },

        nightOut: (nightId) => {
          const s = state()
          const block = agendaBlock(s)
          if (block) return fail(block)
          const n = getCareerNightOut(nightId)
          if (!n) return fail('Rolê inexistente.')
          if (!tierAtLeast(s.tier, n.minTier) || s.status.fama < n.minFame) return fail('Você ainda não entra nesse lugar.')
          if (s.weekDone.some((w) => w.startsWith('balada:'))) return fail('Uma balada por semana já é demais.')
          if (s.status.energia < n.energyCost) return fail('Sem energia para sair.')
          if (s.cash < n.cashCost) return fail('Dinheiro não dá.')
          let next: PlayerCareerState = {
            ...s,
            cash: s.cash - n.cashCost,
            weekDone: [...s.weekDone, `balada:${n.id}`],
            status: {
              ...s.status,
              energia: clampStat(s.status.energia - n.energyCost),
              fama: clampStat(s.status.fama + n.fameGain),
              moral: clampStat(s.status.moral + n.moraleGain),
              condicao: clampStat(s.status.condicao - n.conditionLoss),
              disciplina: clampStat(s.status.disciplina - n.disciplineLoss),
            },
          }
          const scandalRisk = n.scandalChance * (s.profile!.personality === 'baladeiro' ? 1.5 : 1)
          if (chance(scandalRisk)) {
            const withEvent = triggerEvent(next, 'balada')
            if (withEvent.pendingEvent) {
              commit(withEvent)
              return { ok: true, message: 'A noite rendeu… e vai dar o que falar.' }
            }
            next = addNews(
              { ...next, status: { ...next.status, disciplina: clampStat(next.status.disciplina - 5), relacaoTecnico: clampStat(next.status.relacaoTecnico - 4) } },
              `Vídeo de ${s.profile!.nickname} na ${n.name.toLowerCase()} circula nos grupos da torcida. O técnico não gostou.`,
              'bad',
            )
          }
          commit(next)
          return { ok: true, message: n.name }
        },

        social: (actionId) => {
          const s = state()
          const block = agendaBlock(s)
          if (block) return fail(block)
          const a = getCareerSocialAction(actionId)
          if (!a) return fail('Ação inexistente.')
          if (s.followers < a.minFollowers) return fail('Ainda falta público para isso.')
          if (s.weekDone.some((w) => w.startsWith('redes:'))) return fail('Uma ação de redes por semana.')
          if (s.status.energia < a.energyCost) return fail('Sem energia.')
          if (s.cash < a.cashCost) return fail('Sem dinheiro.')
          const boost = 1 + s.status.fama / 40
          let next: PlayerCareerState = {
            ...s,
            cash: s.cash - a.cashCost,
            followers: Math.round(s.followers + a.followersGain * boost),
            weekDone: [...s.weekDone, `redes:${a.id}`],
            status: {
              ...s.status,
              energia: clampStat(s.status.energia - a.energyCost),
              fama: clampStat(s.status.fama + a.fameGain),
              disciplina: clampStat(s.status.disciplina + a.disciplineDelta),
            },
          }
          if (chance(a.backlashChance)) {
            next = addNews(
              {
                ...next,
                followers: Math.round(next.followers * 0.92),
                status: { ...next.status, disciplina: clampStat(next.status.disciplina - 4), relacaoTorcida: clampStat(next.status.relacaoTorcida - 5) },
              },
              `Post de ${s.profile!.nickname} vira polêmica: perfis de fofoca e torcedores cobram "menos internet e mais bola".`,
              'bad',
            )
            commit(next)
            return fail('Deu ruim nas redes: o post virou polêmica.')
          }
          commit(next)
          return { ok: true, message: `${a.name}: +${Math.round(a.followersGain * boost).toLocaleString('pt-BR')} seguidores.` }
        },

        doTrial: (trialId) => {
          const s = state()
          const block = agendaBlock(s)
          if (block) return fail(block)
          const trial = getCareerTrial(trialId)
          if (!trial) return fail('Peneira inexistente.')
          if (s.tier !== 'varzea' || s.contract) return fail('Peneira é para quem ainda está na várzea.')
          if (s.profile!.age > trial.maxAge) return fail(`Só garotos até ${trial.maxAge} anos.`)
          if (trial.id === 'convite-olheiro' && !s.flags.includes('convite-olheiro')) return fail('Nenhum olheiro te convidou (ainda).')
          if (s.totalWeeks < s.trialCooldownUntil) return fail(`Próxima peneira em ${s.trialCooldownUntil - s.totalWeeks} semana(s).`)
          if (s.injury) return fail('Lesionado não faz peneira.')
          if (s.status.energia < trial.energyCost) return fail('Energia insuficiente para a peneira.')
          if (s.cash < trial.cashCost) return fail('Sem dinheiro para a passagem e a inscrição.')
          const clubs = academyClubsFor(s.profile!.originId, trial.divisions).slice(0, 6)
          if (clubs.length === 0) return fail('Nenhum clube com peneira aberta.')
          const real = pick(clubs)
          const ovr = overallOf(s)
          const agentBonus = (getCareerAgent(s.agentId)?.influence ?? 0) * 0.1
          const p = Math.min(0.95, trialChance(trial, ovr, s.profile!.age) + agentBonus)
          let next: PlayerCareerState = {
            ...s,
            cash: s.cash - trial.cashCost,
            weekDone: [...s.weekDone, `peneira:${trial.id}`],
            status: { ...s.status, energia: clampStat(s.status.energia - trial.energyCost) },
            flags: trial.id === 'convite-olheiro' ? s.flags.filter((f) => f !== 'convite-olheiro') : s.flags,
          }
          if (chance(p)) {
            const contract = academyContract(realClubRef(real, 'base'), s.season)
            next = switchSeasonStats({ ...next, contract, tier: 'base', varzeaTeamId: null }, contract.club)
            next = {
              ...next,
              status: { ...next.status, moral: clampStat(next.status.moral + 15), fama: clampStat(next.status.fama + 3), relacaoTecnico: 50, relacaoElenco: 45 },
            }
            next = addNews(next, `Aprovado! ${s.profile!.nickname} passa na ${trial.name.toLowerCase()} e assina com a base do ${real.name}.`, 'good')
            commit(next)
            return { ok: true, message: `Aprovado na base do ${real.name}!` }
          }
          next = {
            ...next,
            trialCooldownUntil: s.totalWeeks + 3,
            status: { ...next.status, moral: clampStat(next.status.moral - 6) },
          }
          next = addNews(next, `Dispensado na peneira do ${real.name}. "Volta ano que vem", disse o preparador.`, 'bad')
          commit(next)
          return fail(`Não passou na peneira do ${real.name} (chance era ${Math.round(p * 100)}%).`)
        },

        playWeek: () => {
          let s = state()
          if (!s.profile) return fail('Comece uma carreira primeiro.')
          if (s.retired) return fail('Carreira encerrada.')
          if (s.pendingEvent) return fail('Resolva a situação pendente antes de seguir.')
          const tier = getCareerTier(s.tier)
          const club = currentClubOf(s)
          let season = s.currentSeason ?? freshSeasonStats(s.season, club, s.tier)
          let played = false
          let report: CareerMatchReport | null = null
          let message = 'Semana sem jogo.'

          // 1) Partida (ou recuperação da lesão)
          if (s.injury) {
            const left = s.injury.weeksLeft - 1
            season = { ...season, injuryWeeks: season.injuryWeeks + 1 }
            s = { ...s, injury: left > 0 ? { ...s.injury, weeksLeft: left } : null, status: { ...s.status, condicao: clampStat(s.status.condicao + 4) } }
            if (left <= 0) s = addNews(s, `${s.profile!.nickname} recebe alta do departamento médico.`, 'good')
            message = left > 0 ? `No departamento médico: ${left} semana(s) para voltar.` : 'Alta médica! De volta aos treinos.'
          } else if (club && (s.contract || s.tier === 'varzea') && chance(Math.min(1, tier.matchesPerSeason / tier.weeksPerSeason))) {
            const role: CareerRole = s.contract?.role ?? 'titular'
            const res = simulateMatch(s, club, role)
            if (res) {
              played = true
              report = res.report
              const r = res.report
              season = {
                ...season,
                matches: season.matches + 1,
                starts: season.starts + (res.started ? 1 : 0),
                goals: season.goals + r.goals,
                assists: season.assists + r.assists,
                cleanSheets: season.cleanSheets + (res.cleanSheet ? 1 : 0),
                ratingSum: Math.round((season.ratingSum + r.rating) * 10) / 10,
                yellowCards: season.yellowCards + (res.yellow ? 1 : 0),
                redCards: season.redCards + (res.red ? 1 : 0),
              }
              const delta = r.rating - 6.5
              const celebration = getCareerCelebration(s.profile!.celebrationId)
              const fameCap = Math.max(tier.fameCap, s.status.fama)
              let fame = s.status.fama + (r.rating >= 7 ? tier.famePerGoodMatch : 0) + (r.goals > 0 && celebration ? celebration.fameBonus * 0.5 : 0)
              fame = Math.min(fameCap, fame)
              s = {
                ...s,
                attributes: matchExperience(s, r.minutes),
                status: {
                  ...s.status,
                  energia: clampStat(s.status.energia - 12),
                  condicao: clampStat(s.status.condicao - (r.minutes >= 60 ? 6 : 2)),
                  moral: clampStat(s.status.moral + delta * 4 + (res.won ? 2 : 0)),
                  fama: clampStat(fame),
                  relacaoTecnico: clampStat(s.status.relacaoTecnico + delta * 2 - (res.red ? 5 : 0)),
                  relacaoTorcida: clampStat(s.status.relacaoTorcida + delta * 3 + r.goals * 2 + (celebration?.provocative && r.goals > 0 ? 1 : 0)),
                  relacaoElenco: clampStat(s.status.relacaoElenco + (res.won ? 1 : 0)),
                  disciplina: clampStat(s.status.disciplina - (res.red ? 4 : 0) - (celebration?.provocative && r.goals > 0 ? 1 : 0)),
                },
              }
              const bonus = s.contract ? s.contract.goalBonus * (s.profile!.position === 'GOL' ? (res.cleanSheet ? 1 : 0) : r.goals) : res.won ? 50 : 0
              if (bonus > 0) s = { ...s, cash: s.cash + bonus }
              if (res.injured) {
                const weeks = randInt(1, 6)
                s = addNews(applyEffects(s, { injuryWeeks: weeks }), `${s.profile!.nickname} sai de campo machucado contra o ${r.opponent.name}: ${weeks} semana(s) fora.`, 'bad')
              }
              if (r.derbyName && r.goals > 0) s = addNews(s, `${s.profile!.nickname} decide o ${r.derbyName}! A torcida já tem um novo xodó.`, 'good')
              else if (r.goals >= 2 || r.rating >= 8) s = addNews(s, `${r.highlight} (${r.goalsFor} x ${r.goalsAgainst} contra o ${r.opponent.name})`, 'good')
              message = `${r.goalsFor} x ${r.goalsAgainst} contra o ${r.opponent.name} · nota ${r.rating.toFixed(1)}`
            } else {
              message = 'Ficou no banco e não entrou.'
              s = { ...s, status: { ...s.status, moral: clampStat(s.status.moral - (s.contract?.role === 'titular' ? 4 : 1)) } }
            }
          } else if (!club) {
            message = 'Sem clube: treinando por conta e esperando propostas.'
            s = { ...s, status: { ...s.status, moral: clampStat(s.status.moral - 2) } }
          }
          s = { ...s, currentSeason: season, lastMatch: report ?? s.lastMatch }

          // 2) Dinheiro da semana (valores mensais / 4)
          const agent = getCareerAgent(s.agentId)
          const salary = (s.contract?.salary ?? 0) / 4
          const fee = (salary * (agent?.feePercent ?? 0)) / 100
          const sponsors = s.sponsorships.reduce((sum, sp) => sum + sp.monthly, 0) / 4
          let upkeep = 0
          let income = 0
          let statusFx: Record<string, number> = {}
          for (const id of s.ownedItems) {
            const item = getCareerLifestyleItem(id)
            if (!item) continue
            upkeep += item.monthlyUpkeep / 4
            income += item.monthlyIncome / 4
            for (const [k, v] of Object.entries(item.statusPerWeek)) statusFx = { ...statusFx, [k]: (statusFx[k] ?? 0) + (v ?? 0) }
          }
          const net = Math.round(salary - fee + sponsors + income - upkeep)
          if (s.cash + net < 0) {
            s = addNews({ ...s, cash: 0, status: { ...s.status, moral: clampStat(s.status.moral - 4) } }, 'Contas atrasadas: o dinheiro do mês não fechou.', 'bad')
          } else s = { ...s, cash: s.cash + net }
          s = applyEffects(s, { status: statusFx })

          // 3) Recuperação e seguidores
          s = {
            ...s,
            status: { ...s.status, energia: clampStat(s.status.energia + 40), condicao: clampStat(s.status.condicao + (played ? 3 : 6)) },
            followers: Math.round(
              s.followers +
                // Teto suave por patamar: quanto mais perto do teto, mais devagar o público cresce (nunca para de vez).
                Math.max(0.03, 1 - s.followers / (Math.max(tier.fameCap, s.status.fama) ** 2 * 600)) *
                  (Math.pow(s.status.fama, 1.6) * 3 + (played && report && report.goals > 0 ? report.goals * 50 * (1 + s.status.fama / 10) : 0)),
            ),
          }

          // 4) Olheiros, janela e propostas
          const ovr = overallOf(s)
          s = { ...s, offers: s.offers.filter((o) => o.expiresWeek > s.week) }
          if (s.tier === 'varzea' && !s.flags.includes('convite-olheiro') && ovr >= 42 && s.profile!.age <= 19 && report && report.rating >= 7 && chance(0.35)) {
            s = addNews({ ...s, flags: [...s.flags, 'convite-olheiro'] }, `Um olheiro viu ${s.profile!.nickname} no ${club?.name ?? 'terrão'} e deixou o cartão: convite para testes no sub-20.`, 'good')
          }
          const window = isWindowWeek(s.tier, s.week)
          const freeAgent = !s.contract && s.tier !== 'varzea'
          if ((window || freeAgent) && s.offers.length < 5) {
            const p = (freeAgent ? 0.55 : 0.3) + (agent?.influence ?? 0) * 0.5 + (s.flags.includes('testar-mercado') ? 0.3 : 0) + s.status.fama / 400
            if (chance(p)) {
              const fresh = generateOffers(s, randInt(1, 2) + (agent && agent.influence >= 0.4 ? 1 : 0))
              if (fresh.length > 0) {
                s = addNews({ ...s, offers: [...s.offers, ...fresh] }, `Proposta na mesa: ${fresh.map((o) => o.club.name).join(', ')} querem ${s.profile!.nickname}.`, 'good')
              }
            }
            if (s.tier === 'base' && s.profile!.age >= 17 && ovr >= 52 && !s.offers.some((o) => o.club.id === s.contract?.club.id) && chance(0.5)) {
              const promo = promotionOffer(s)
              if (promo) s = addNews({ ...s, offers: [...s.offers, promo] }, `O ${promo.club.name} quer subir ${s.profile!.nickname} para o profissional.`, 'good')
            }
            if ((s.tier === 'serie-a' || s.tier === 'sul-americano') && ovr >= 74 && chance(0.25 + (agent?.influence ?? 0) * 0.3)) {
              const club = europeanOfferClub(ovr)
              if (!s.offers.some((o) => o.club.id === club.id)) {
                const euroOffer = buildOffer(s, club, { withFee: true })
                s = addNews({ ...s, offers: [...s.offers, euroOffer] }, `A Europa chama: o ${club.name} (${club.country}) faz proposta por ${s.profile!.nickname}.`, 'good')
              }
            }
          }

          // 5) Seleção no meio da temporada
          if (s.week === Math.floor(tier.weeksPerSeason / 2)) s = nationalCallUp(s)

          // 6) Evento da semana
          const shady = (agent?.shadiness ?? 0) / 400
          if (chance(0.3 + shady)) s = triggerEvent(s)

          // 7) Avança o relógio
          s = { ...s, week: s.week + 1, totalWeeks: s.totalWeeks + 1, weekDone: [] }
          if (s.week > tier.weeksPerSeason) s = endSeason(s)
          commit(s)
          return { ok: true, message }
        },

        resolveEvent: (choiceId) => {
          const s = state()
          if (!s.pendingEvent) return fail('Nada pendente.')
          const ev = getCareerEvent(s.pendingEvent.eventId)
          if (!ev) {
            set({ pendingEvent: null })
            return fail('Situação expirada.')
          }
          const choice = ev.choices.find((c) => c.id === choiceId)
          if (!choice) return fail('Escolha inválida.')
          if (choice.cashCost && s.cash < choice.cashCost) return fail('Dinheiro insuficiente para essa escolha.')
          let next = applyEffects({ ...s, cash: s.cash - (choice.cashCost ?? 0), pendingEvent: null }, choice.effects)
          let text = choice.result
          let tone: CareerEventOutcome['tone'] = 'neutral'
          if (choice.risk && chance(choice.risk.chance)) {
            next = applyEffects(next, choice.risk.effects)
            text = `${choice.result} ${choice.risk.text}`
            tone = 'bad'
          } else {
            const st = choice.effects.status ?? {}
            const sum = Object.values(st).reduce((a, b) => a + (b ?? 0), 0) + (choice.effects.cash ?? 0) / 1000
            tone = sum > 0 ? 'good' : sum < 0 ? 'bad' : 'neutral'
          }
          next = addNews(next, `${ev.title}: ${text}`, tone)
          set({ ...withMilestones(next), lastOutcome: { title: ev.title, text, tone } })
          return { ok: true, message: text }
        },

        acceptOffer: (offerId) => {
          let s = state()
          if (!s.profile || s.retired) return fail('Sem carreira ativa.')
          if (s.pendingEvent) return fail('Resolva a situação pendente antes.')
          const offer = s.offers.find((o) => o.id === offerId)
          if (!offer) return fail('Proposta não existe mais.')
          const previous = currentClubOf(s)
          const leaving = previous && previous.id !== offer.club.id
          const agent = getCareerAgent(s.agentId)
          const bonus = Math.round(offer.signingBonus * (1 - (agent?.feePercent ?? 0) / 100))
          const contract = contractFromOffer(offer, s.season, offer.loan ? (s.contract?.club ?? null) : null)
          if (leaving && s.flags.includes('jurou-amor')) {
            s = addNews(
              { ...s, flags: s.flags.filter((f) => f !== 'jurou-amor'), status: { ...s.status, fama: clampStat(s.status.fama - 3), moral: clampStat(s.status.moral - 5) } },
              `Torcida do ${previous.name} chama ${s.profile.nickname} de traidor: o beijo no escudo durou pouco.`,
              'bad',
            )
          }
          s = leaving ? switchSeasonStats(s, offer.club) : s
          s = {
            ...s,
            contract,
            tier: offer.club.tier,
            varzeaTeamId: null,
            cash: s.cash + bonus,
            offers: [],
            flags: s.flags.filter((f) => f !== 'testar-mercado' && f !== 'forcou-saida'),
            status: leaving
              ? { ...s.status, moral: clampStat(s.status.moral + 10), relacaoTecnico: 50, relacaoElenco: 45, relacaoTorcida: clampStat(40 + s.status.fama / 5) }
              : { ...s.status, moral: clampStat(s.status.moral + 8) },
          }
          if (!leaving && s.currentSeason) s = { ...s, currentSeason: { ...s.currentSeason, tier: offer.club.tier } }
          const how = offer.loan ? 'por empréstimo' : offer.transferFee > 0 ? `numa transferência de ${offer.transferFee.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 })}` : 'sem custo de transferência'
          s = addNews(s, `${s.profile!.nickname} assina com o ${offer.club.name} ${how} (${getCareerTier(offer.club.tier).short}).`, 'good')
          commit(s)
          return { ok: true, message: `Contrato assinado com o ${offer.club.name}!` }
        },

        rejectOffer: (offerId) => {
          const s = state()
          if (!s.offers.some((o) => o.id === offerId)) return fail('Proposta não existe mais.')
          commit({ ...s, offers: s.offers.filter((o) => o.id !== offerId) })
          return { ok: true, message: 'Proposta recusada.' }
        },

        takeDecision: (id) => {
          let s = state()
          if (!s.profile || s.retired) return fail('Sem carreira ativa.')
          if (s.pendingEvent) return fail('Resolva a situação pendente antes.')
          const d = getCareerDecision(id)
          if (!d) return fail('Decisão inexistente.')
          if (d.requiresContract && !s.contract) return fail('Precisa ter contrato com um clube.')
          if (s.profile.age < d.minAge) return fail(`Só a partir dos ${d.minAge} anos.`)
          if (!tierAtLeast(s.tier, d.minTier)) return fail(`Disponível a partir de ${getCareerTier(d.minTier).short}.`)
          const until = s.decisionCooldowns[id] ?? 0
          if (s.totalWeeks < until) return fail(`Aguarde ${until - s.totalWeeks} semana(s) para isso de novo.`)
          const c = s.contract
          const ovr = overallOf(s)
          switch (id) {
            case 'renovar': {
              if (!c || c.loanFrom) return fail('Empréstimo não se renova.')
              if (c.untilSeason - s.season > 1) return fail('Ainda falta tempo de contrato: a diretoria só senta no último ano.')
              if (s.status.relacaoTecnico < 35) return fail('A diretoria não quer renovar com a relação ruim com o técnico.')
              const role = expectedRole(c.club.tier, ovr, s.profile.age)
              const salary = Math.max(Math.round(c.salary * 1.15), referenceSalary(c.club.tier, role))
              s = { ...s, contract: { ...c, role, salary, untilSeason: s.season + (s.profile.age >= 32 ? 1 : 3), releaseClause: Math.max(c.releaseClause, salary * 40) } }
              break
            }
            case 'forcar-saida': {
              if (!c) return fail('Sem contrato.')
              const offers = generateOffers({ ...s, offers: [] }, 3).map((o) => ({ ...o, transferFee: Math.round(c.releaseClause * 0.6) }))
              if (offers.length === 0) return fail('Nenhum clube se interessou.')
              s = { ...s, offers: [...s.offers, ...offers].slice(0, 8), flags: [...s.flags, 'forcou-saida'] }
              break
            }
            case 'pedir-emprestimo': {
              if (!c || c.role === 'titular' || c.loanFrom) return fail('Só para quem não é titular (e não está emprestado).')
              const offers = generateLoanOffers(s, 2)
              if (offers.length === 0) return fail('Nenhum clube pediu empréstimo.')
              s = { ...s, offers: [...s.offers, ...offers].slice(0, 8) }
              break
            }
            case 'aceitar-reserva':
              if (!c || c.role === 'titular') return fail('Você já é titular.')
              break
            case 'testar-mercado': {
              const offers = generateOffers(s, 1 + Math.round((getCareerAgent(s.agentId)?.influence ?? 0) * 3))
              s = { ...s, offers: [...s.offers, ...offers].slice(0, 8), flags: s.flags.includes('testar-mercado') ? s.flags : [...s.flags, 'testar-mercado'] }
              break
            }
            case 'jurar-amor':
              s = { ...s, flags: s.flags.includes('jurou-amor') ? s.flags : [...s.flags, 'jurou-amor'] }
              break
            case 'trocar-empresario': {
              if (!s.agentId) return fail('Você não tem empresário.')
              const penalty = Math.max(200, Math.round((c?.salary ?? 1000) * 0.5))
              if (s.cash < penalty) return fail(`A multa para romper é de R$ ${penalty.toLocaleString('pt-BR')}.`)
              s = { ...s, agentId: null, cash: s.cash - penalty }
              break
            }
            case 'pendurar-chuteiras':
              s = { ...s, retired: true }
              break
          }
          s = applyEffects(s, d.effects)
          s = { ...s, decisionCooldowns: { ...s.decisionCooldowns, [id]: s.totalWeeks + 6 } }
          s = addNews(s, `${d.name}: ${d.outcome}`, id === 'forcar-saida' ? 'bad' : 'neutral')
          commit(s)
          return { ok: true, message: d.outcome }
        },

        hireAgent: (agentId) => {
          let s = state()
          if (!s.profile || s.retired) return fail('Sem carreira ativa.')
          const a = getCareerAgent(agentId)
          if (!a) return fail('Empresário inexistente.')
          if (s.agentId) return fail('Rompa com o empresário atual antes (decisão "Trocar de empresário").')
          if (s.status.fama < a.minFame || !tierAtLeast(s.tier, a.minTier)) return fail(`${a.name} nem atende o telefone ainda.`)
          s = addNews({ ...s, agentId: a.id }, `${s.profile.nickname} fecha com ${a.name} (${a.agency}).`)
          commit(s)
          return { ok: true, message: `${a.name} agora cuida da sua carreira.` }
        },

        signSponsor: (sponsorId) => {
          let s = state()
          if (!s.profile || s.retired) return fail('Sem carreira ativa.')
          const sp = getCareerSponsor(sponsorId)
          if (!sp) return fail('Marca inexistente.')
          if (s.sponsorships.some((x) => x.sponsorId === sp.id)) return fail('Contrato já assinado.')
          if (s.sponsorships.length >= 3) return fail('Máximo de 3 patrocinadores pessoais.')
          if (s.status.fama < sp.minFame || !tierAtLeast(s.tier, sp.minTier)) return fail('A marca ainda não te conhece.')
          const req = sp.requirement
          const value = req.kind === 'disciplina' ? s.status.disciplina : req.kind === 'fama' ? s.status.fama : s.followers
          if (value < req.min) return fail(`Exigência da marca: ${req.kind} mínima de ${req.min.toLocaleString('pt-BR')}.`)
          s = {
            ...s,
            sponsorships: [...s.sponsorships, { sponsorId: sp.id, monthly: sp.monthly, untilSeason: s.season + sp.seasons - 1 }],
            status: { ...s.status, fama: clampStat(s.status.fama + sp.fameBonus), disciplina: clampStat(s.status.disciplina - sp.disciplinePenalty) },
          }
          s = addNews(s, `${s.profile!.nickname} vira garoto-propaganda da ${sp.brand}.`, sp.disciplinePenalty > 0 ? 'bad' : 'good')
          commit(s)
          return { ok: true, message: `Patrocínio da ${sp.brand} assinado.` }
        },

        buyItem: (itemId) => {
          let s = state()
          if (!s.profile || s.retired) return fail('Sem carreira ativa.')
          const item = getCareerLifestyleItem(itemId)
          if (!item) return fail('Item inexistente.')
          if (s.ownedItems.includes(item.id)) return fail('Você já tem isso.')
          if (!tierAtLeast(s.tier, item.minTier)) return fail(`Disponível a partir de ${getCareerTier(item.minTier).short}.`)
          if (s.cash < item.price) return fail('Dinheiro insuficiente.')
          s = {
            ...s,
            cash: s.cash - item.price,
            ownedItems: [...s.ownedItems, item.id],
            status: { ...s.status, fama: clampStat(s.status.fama + item.fameBonus), moral: clampStat(s.status.moral + item.moraleBonus) },
          }
          s = addNews(s, `${s.profile!.nickname} realiza: ${item.name.toLowerCase()}.`, 'good')
          commit(s)
          return { ok: true, message: item.name }
        },

        setCelebration: (id) => {
          const s = state()
          if (!s.profile) return fail('Sem carreira ativa.')
          if (id !== null) {
            const c = getCareerCelebration(id)
            if (!c) return fail('Comemoração inexistente.')
            if (s.status.fama < c.minFame) return fail(`Precisa de ${c.minFame} de fama para essa comemoração pegar.`)
          }
          commit({ ...s, profile: { ...s.profile, celebrationId: id } })
          return { ok: true, message: id ? 'Comemoração escolhida.' : 'Comemoração removida.' }
        },

        dismissOutcome: () => set({ lastOutcome: null }),
        resetCareer: () => set({ ...freshState(), lastOutcome: null }),
        hydratePlayer: (data) => set({ ...sanitizePlayerCareer(data), lastOutcome: null }),
      }
    },
    {
      name: 'bastidores-fc:player',
      version: PLAYER_CAREER_VERSION,
      storage: createJSONStorage(() => localStorage),
      migrate: (p) => sanitizePlayerCareer(p) as PlayerCareerStore,
      merge: (p, current) => ({ ...current, ...sanitizePlayerCareer(p) }),
      partialize: (s): PlayerCareerPersistedState => persisted(s),
    },
  ),
)

/** Origens disponíveis no início de carreira (atalho para a UI). */
export const CAREER_ORIGIN_LIST = CAREER_ORIGINS
