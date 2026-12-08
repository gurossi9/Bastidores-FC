import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import {
  ULTRAS_CLUB_CHOICES,
  ULTRAS_MASCOTS,
  ULTRAS_ORIGINS,
  ULTRAS_LEADER_STYLES,
  ULTRAS_RANKS,
  ULTRAS_SANCTIONS,
  ULTRAS_STATE_VERSION,
  ULTRAS_WEEKS_PER_SEASON,
  ULTRAS_WINGS,
  actionsAvailable,
  buildUltrasFixtures,
  festaScore,
  getLeaderStyle,
  getTransport,
  getUltrasAction,
  getUltrasChant,
  getUltrasEvent,
  getUltrasFesta,
  getUltrasMaterial,
  getUltrasMilestoneName,
  getUltrasOrigin,
  getUltrasRank,
  getUltrasSanction,
  getUltrasWing,
  isUltrasEventEligible,
  materialsForRank,
  pickUltrasEvent,
  planCaravan as planCaravanData,
  rankAtLeast,
  rankFor,
  rivalsFor,
  sanctionForHeat,
  sectorRequirements,
  startingSectorId,
  startingUltrasStatus,
  stadiumFor,
  transportsFor,
  ultrasCharacterName,
  ultrasEventCooldownAfter,
  weeklyHeatDecay,
  wingUpgradeCost,
  BASE_ULTRAS_STATUS,
} from '../data/ultras'
import { getRealClub } from '../data/realClubs'
import {
  CARAVAN_SUBSIDY,
  NEW_WING_MOOD,
  WEEKLY_ENERGY_RECOVERY,
  applyStatusDelta,
  applyUltrasEffects,
  campaignText,
  clampStat,
  freshSeasonRecord,
  homeAttendanceOfGroup,
  matchAttendance,
  pointsFor,
  reachedUltrasMilestones,
  sectorFestaPerMatch,
  sectorVisibility,
  seasonYear,
  simulateUltrasMatch,
  weeklyExpenses,
  weeklyIncome,
  weeklyRecruits,
  weeklyWingStatus,
} from '../lib/ultrasEngine'
import { chance, uid } from '../lib/random'
import { arrayOr, finiteOr, intInRange, mergeNumbers, recordOr } from '../lib/safe'
import type {
  UltrasActiveSanction,
  UltrasCaravanPlan,
  UltrasFixture,
  UltrasGroupIdentity,
  UltrasLeaderProfile,
  UltrasLeaderStyle,
  UltrasMatchReport,
  UltrasNewsItem,
  UltrasOriginId,
  UltrasRankId,
  UltrasSanctionId,
  UltrasSeasonRecord,
  UltrasSectorTypeId,
  UltrasState,
  UltrasStatus,
  UltrasTransportId,
  UltrasWingId,
  UltrasWingState,
} from '../types/ultras'
import { sanitizeText, sanitizeTextOr } from '../utils/saveSecurity'

const MAX_NEWS = 40
const MAX_HISTORY = 30
/** Quanto do custo de uma festa volta ao cancelar o plano. */
const FESTA_REFUND = 0.5
/** Chance de a semana terminar com um evento de arquibancada. */
const EVENT_CHANCE = 0.55

export type UltrasPersistedState = UltrasState

export interface ActionResult {
  ok: boolean
  message: string
}

export interface StartUltrasInput {
  leaderName: string
  nickname: string
  age: number
  style: UltrasLeaderStyle
  groupName: string
  short: string
  motto: string
  clubId: string
  originId: UltrasOriginId
  mascotId: string
}

/** Resultado de um evento resolvido (mostrado uma vez na tela; não é salvo). */
export interface UltrasEventOutcome {
  title: string
  text: string
  tone: 'good' | 'bad' | 'neutral'
}

interface UltrasActions {
  lastOutcome: UltrasEventOutcome | null
  startGroup: (input: StartUltrasInput) => ActionResult
  doAction: (actionId: string) => ActionResult
  planFesta: (festaId: string | null) => ActionResult
  planCaravan: (transportId: UltrasTransportId, travelers: number) => ActionResult
  cancelCaravan: () => ActionResult
  buyMaterial: (materialId: string, quantity: number) => ActionResult
  foundWing: (wingId: UltrasWingId) => ActionResult
  upgradeWing: (wingId: UltrasWingId) => ActionResult
  rehearseChant: (chantId: string) => ActionResult
  requestSector: (typeId: UltrasSectorTypeId) => ActionResult
  playWeek: () => ActionResult
  resolveEvent: (choiceId: string) => ActionResult
  passLeadership: () => ActionResult
  dismissOutcome: () => void
  resetGroup: () => void
  hydrateUltras: (data: UltrasPersistedState) => void
}

export type UltrasStore = UltrasState & UltrasActions

const emptyTotals = () => ({ caravans: 0, caravanKm: 0, festas: 0, derbyFestas: 0, socialActions: 0, cleanSeasons: 0 })

const freshState = (): UltrasState => ({
  version: ULTRAS_STATE_VERSION,
  leader: null,
  group: null,
  status: { ...BASE_ULTRAS_STATUS },
  cash: 0,
  members: 0,
  rank: 'bonde',
  season: 1,
  week: 1,
  totalWeeks: 0,
  sectorId: null,
  wings: [],
  materials: [],
  chants: [],
  rehearsing: null,
  rivals: [],
  fixtures: [],
  lastMatch: null,
  plannedFestaId: null,
  plannedCaravan: null,
  sanctions: [],
  currentSeason: null,
  teamPoints: 0,
  teamGames: 0,
  history: [],
  totals: emptyTotals(),
  milestones: [],
  flags: [],
  eventCooldowns: {},
  actionCooldowns: {},
  pendingEvent: null,
  weekDone: [],
  news: [],
  retired: false,
})

export const ULTRAS_DEFAULTS: UltrasPersistedState = freshState()

// ─── Normalização de saves (migração sem apagar dados) ──────────────────────

const RANK_IDS = ULTRAS_RANKS.map((r) => r.id)
const STYLE_IDS = ULTRAS_LEADER_STYLES.map((s) => s.id)
const ORIGIN_IDS = ULTRAS_ORIGINS.map((o) => o.id)
const WING_IDS_ALL = ULTRAS_WINGS.map((w) => w.id)
const SANCTION_IDS = ULTRAS_SANCTIONS.map((s) => s.id)
const TRANSPORT_IDS: UltrasTransportId[] = ['vans', 'onibus-fretado', 'comboio', 'aviao-fretado', 'voo-comercial']
const isRecord = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v)
const str = (v: unknown): string => (typeof v === 'string' ? v : '')
const isRank = (v: unknown): v is UltrasRankId => RANK_IDS.includes(v as UltrasRankId)
const isWingId = (v: unknown): v is UltrasWingId => WING_IDS_ALL.includes(v as UltrasWingId)
const isCoords = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v)

const sanitizeCaravan = (raw: unknown): UltrasCaravanPlan | null => {
  if (!isRecord(raw)) return null
  const dest = getRealClub(str(raw.destinationClubId))
  if (!dest || !TRANSPORT_IDS.includes(raw.transportId as UltrasTransportId)) return null
  if (!isCoords(raw.distanceKm) || !isCoords(raw.cost) || !isCoords(raw.travelers)) return null
  return {
    destinationClubId: dest.id,
    destinationCity: dest.city,
    distanceKm: Math.max(0, raw.distanceKm),
    transportId: raw.transportId as UltrasTransportId,
    travelers: intInRange(raw.travelers, 1, 100_000, 1),
    units: intInRange(raw.units, 1, 10_000, 1),
    cost: Math.max(0, Math.round(raw.cost)),
    pricePerTraveler: Math.max(0, finiteOr(raw.pricePerTraveler, 0)),
    hours: Math.max(0, finiteOr(raw.hours, 0)),
    respectGain: Math.max(0, finiteOr(raw.respectGain, 1)),
    incidentChance: Math.min(1, Math.max(0, finiteOr(raw.incidentChance, 0.05))),
    isDerby: raw.isDerby === true,
    derbyName: typeof raw.derbyName === 'string' ? sanitizeText(raw.derbyName, 40) || null : null,
  }
}

const sanitizeMatch = (raw: unknown): UltrasMatchReport | null => {
  if (!isRecord(raw) || !getRealClub(str(raw.opponentClubId))) return null
  return {
    id: sanitizeTextOr(raw.id, uid('jogo'), 80),
    season: intInRange(raw.season, 1, 200, 1),
    week: intInRange(raw.week, 1, 60, 1),
    competition: sanitizeTextOr(raw.competition, 'Partida', 60),
    opponentClubId: str(raw.opponentClubId),
    home: raw.home === true,
    goalsFor: intInRange(raw.goalsFor, 0, 30, 0),
    goalsAgainst: intInRange(raw.goalsAgainst, 0, 30, 0),
    attendance: intInRange(raw.attendance, 0, 400_000, 0),
    ourMembers: intInRange(raw.ourMembers, 0, 400_000, 0),
    festaId: getUltrasFesta(str(raw.festaId)) ? str(raw.festaId) : null,
    festaSuccess: raw.festaSuccess === true,
    festaScore: Math.min(10, Math.max(0, finiteOr(raw.festaScore, 0))),
    caravan: sanitizeCaravan(raw.caravan),
    derbyName: typeof raw.derbyName === 'string' ? sanitizeText(raw.derbyName, 40) || null : null,
    highlight: sanitizeText(raw.highlight, 220),
  }
}

const sanitizeSeasonRecord = (raw: unknown): UltrasSeasonRecord | null => {
  if (!isRecord(raw)) return null
  return {
    season: intInRange(raw.season, 1, 200, 1),
    clubId: sanitizeTextOr(raw.clubId, 'desconhecido', 60),
    rank: isRank(raw.rank) ? raw.rank : 'bonde',
    membersEnd: intInRange(raw.membersEnd, 0, 10_000_000, 0),
    homeMatches: intInRange(raw.homeMatches, 0, 80, 0),
    awayMatches: intInRange(raw.awayMatches, 0, 80, 0),
    caravans: intInRange(raw.caravans, 0, 80, 0),
    caravanKm: Math.max(0, finiteOr(raw.caravanKm, 0)),
    festas: intInRange(raw.festas, 0, 80, 0),
    bestFestaScore: Math.min(10, Math.max(0, finiteOr(raw.bestFestaScore, 0))),
    sanctions: intInRange(raw.sanctions, 0, 80, 0),
    teamCampaign: sanitizeTextOr(raw.teamCampaign, 'Temporada em andamento', 120),
  }
}

const sanitizeLeader = (raw: unknown): UltrasLeaderProfile | null => {
  if (!isRecord(raw)) return null
  const name = sanitizeText(raw.name, 32)
  if (name.length < 2) return null
  return {
    name,
    nickname: sanitizeTextOr(raw.nickname, name.split(' ')[0] ?? name, 20),
    age: intInRange(raw.age, 16, 90, 24),
    style: STYLE_IDS.includes(raw.style as UltrasLeaderStyle) ? (raw.style as UltrasLeaderStyle) : 'carismatico',
    startedAt: finiteOr(raw.startedAt, Date.now()),
  }
}

const sanitizeGroup = (raw: unknown): UltrasGroupIdentity | null => {
  if (!isRecord(raw)) return null
  const club = getRealClub(str(raw.clubId))
  const name = sanitizeText(raw.name, 40)
  if (!club || name.length < 3) return null
  const color = (v: unknown, fallback: string): string => (typeof v === 'string' && /^#[0-9a-fA-F]{3,8}$/.test(v) ? v : fallback)
  return {
    name,
    short: sanitizeTextOr(raw.short, name.slice(0, 3).toUpperCase(), 5).toUpperCase(),
    motto: sanitizeTextOr(raw.motto, 'Cantar até perder a voz.', 80),
    clubId: club.id,
    originId: ORIGIN_IDS.includes(raw.originId as UltrasOriginId) ? (raw.originId as UltrasOriginId) : 'bairro',
    primary: color(raw.primary, club.primary),
    secondary: color(raw.secondary, club.secondary),
    mascotId: ULTRAS_MASCOTS.some((m) => m.id === raw.mascotId) ? str(raw.mascotId) : 'leao',
    foundedSeason: intInRange(raw.foundedSeason, 1, 200, 1),
  }
}

const sanitizeWing = (raw: unknown): UltrasWingState | null => {
  if (!isRecord(raw) || !isWingId(raw.id)) return null
  const def = getUltrasWing(raw.id)
  return {
    id: raw.id,
    level: intInRange(raw.level, 1, def.maxLevel, 1),
    leaderName: sanitizeTextOr(raw.leaderName, ultrasCharacterName(raw.id.length), 40),
    mood: clampStat(finiteOr(raw.mood, NEW_WING_MOOD)),
  }
}

const numberRecord = (raw: unknown, max: number): Record<string, number> => {
  const out: Record<string, number> = {}
  for (const [k, v] of Object.entries(recordOr<unknown>(raw))) {
    if (typeof v === 'number' && Number.isFinite(v) && k.length <= 60) out[k] = Math.min(max, Math.max(0, Math.round(v)))
  }
  return out
}

export const sanitizeUltras = (raw: unknown): UltrasState => {
  const base = freshState()
  const data = recordOr<unknown>(raw)
  const leader = sanitizeLeader(data.leader)
  const group = sanitizeGroup(data.group)
  if (!leader || !group) return base
  const status = mergeNumbers(base.status, data.status)
  for (const k of Object.keys(status) as (keyof UltrasStatus)[]) status[k] = clampStat(status[k])
  const season = intInRange(data.season, 1, 200, 1)
  const members = intInRange(data.members, 0, 10_000_000, 0)
  const rivalsSaved = recordOr<unknown>(data.rivals)
  const tensionById = new Map<string, number>()
  for (const r of arrayOr<unknown>(data.rivals)) {
    if (isRecord(r) && typeof r.id === 'string') tensionById.set(r.id, clampStat(finiteOr(r.tension, 25)))
  }
  void rivalsSaved
  const rivals = rivalsFor(group.clubId).map((r) => ({ ...r, tension: tensionById.get(r.id) ?? r.tension }))
  const fixtures: UltrasFixture[] = buildUltrasFixtures(group.clubId, season)
  const rank = rankFor(members, status.respeito)
  const wings = arrayOr<unknown>(data.wings)
    .map(sanitizeWing)
    .filter((w): w is UltrasWingState => w !== null)
  const seenWings = new Set<string>()
  const uniqueWings = wings.filter((w) => (seenWings.has(w.id) ? false : (seenWings.add(w.id), true)))
  const stadium = stadiumFor(group.clubId)
  const sectorId = typeof data.sectorId === 'string' && stadium?.sectors.some((s) => s.id === data.sectorId) ? data.sectorId : startingSectorId(group.clubId)
  const history = arrayOr<unknown>(data.history)
    .map(sanitizeSeasonRecord)
    .filter((r): r is UltrasSeasonRecord => r !== null)
    .slice(-MAX_HISTORY)
  const current = sanitizeSeasonRecord(data.currentSeason) ?? freshSeasonRecord({ season, rank, members }, group.clubId)
  const totalsRaw = recordOr<unknown>(data.totals)
  const pendingRaw = recordOr<unknown>(data.pendingEvent)
  const sanctions: UltrasActiveSanction[] = arrayOr<unknown>(data.sanctions)
    .map((s) => {
      const r = recordOr<unknown>(s)
      if (!SANCTION_IDS.includes(r.id as UltrasSanctionId)) return null
      return { id: r.id as UltrasSanctionId, weeksLeft: intInRange(r.weeksLeft, 0, 80, 1), reason: sanitizeTextOr(r.reason, 'Calor alto', 140) }
    })
    .filter((s): s is UltrasActiveSanction => s !== null && s.weeksLeft > 0)
  const rehearsalRaw = recordOr<unknown>(data.rehearsing)
  const known = arrayOr<unknown>(data.chants).filter((c): c is string => typeof c === 'string' && Boolean(getUltrasChant(c)))
  return {
    version: ULTRAS_STATE_VERSION,
    leader,
    group,
    status,
    cash: Math.round(finiteOr(data.cash, 0)),
    members,
    rank,
    season,
    week: intInRange(data.week, 1, ULTRAS_WEEKS_PER_SEASON + 1, 1),
    totalWeeks: intInRange(data.totalWeeks, 0, 100_000, 0),
    sectorId,
    wings: uniqueWings,
    materials: arrayOr<unknown>(data.materials)
      .map((m) => {
        const r = recordOr<unknown>(m)
        const def = getUltrasMaterial(str(r.materialId))
        if (!def) return null
        return { materialId: def.id, quantity: intInRange(r.quantity, 0, 100_000, 0), usesLeft: intInRange(r.usesLeft, 0, 1000, def.durability) }
      })
      .filter((m): m is { materialId: string; quantity: number; usesLeft: number } => m !== null && m.quantity > 0),
    chants: [...new Set(known)],
    rehearsing: getUltrasChant(str(rehearsalRaw.chantId)) ? { chantId: str(rehearsalRaw.chantId), weeksLeft: intInRange(rehearsalRaw.weeksLeft, 1, 20, 1) } : null,
    rivals,
    fixtures,
    lastMatch: sanitizeMatch(data.lastMatch),
    plannedFestaId: getUltrasFesta(str(data.plannedFestaId)) ? str(data.plannedFestaId) : null,
    plannedCaravan: sanitizeCaravan(data.plannedCaravan),
    sanctions,
    currentSeason: { ...current, season },
    teamPoints: intInRange(data.teamPoints, 0, 200, 0),
    teamGames: intInRange(data.teamGames, 0, 80, 0),
    history,
    totals: {
      caravans: intInRange(totalsRaw.caravans, 0, 100_000, 0),
      caravanKm: Math.max(0, finiteOr(totalsRaw.caravanKm, 0)),
      festas: intInRange(totalsRaw.festas, 0, 100_000, 0),
      derbyFestas: intInRange(totalsRaw.derbyFestas, 0, 100_000, 0),
      socialActions: intInRange(totalsRaw.socialActions, 0, 100_000, 0),
      cleanSeasons: intInRange(totalsRaw.cleanSeasons, 0, 1000, 0),
    },
    milestones: arrayOr<unknown>(data.milestones).filter((m): m is string => typeof m === 'string' && m.length <= 60).slice(0, 60),
    flags: arrayOr<unknown>(data.flags).map((f) => sanitizeText(f, 40)).filter(Boolean).slice(0, 60),
    eventCooldowns: numberRecord(data.eventCooldowns, 1_000_000),
    actionCooldowns: numberRecord(data.actionCooldowns, 1_000_000),
    pendingEvent: getUltrasEvent(str(pendingRaw.eventId))
      ? { eventId: str(pendingRaw.eventId), week: intInRange(pendingRaw.week, 1, 60, 1), season: intInRange(pendingRaw.season, 1, 200, 1) }
      : null,
    weekDone: arrayOr<unknown>(data.weekDone).map((w) => sanitizeText(w, 60)).filter(Boolean).slice(0, 30),
    news: arrayOr<unknown>(data.news)
      .map((n): UltrasNewsItem | null => {
        const r = recordOr<unknown>(n)
        const text = sanitizeText(r.text, 220)
        if (!text) return null
        return {
          id: sanitizeTextOr(r.id, uid('nota'), 60),
          at: finiteOr(r.at, Date.now()),
          season: intInRange(r.season, 1, 200, 1),
          week: intInRange(r.week, 1, 60, 1),
          tone: r.tone === 'good' || r.tone === 'bad' ? r.tone : 'neutral',
          text,
        }
      })
      .filter((n): n is UltrasNewsItem => n !== null)
      .slice(0, MAX_NEWS),
    retired: data.retired === true,
  }
}

const persisted = (s: UltrasState): UltrasState => ({
  version: s.version,
  leader: s.leader,
  group: s.group,
  status: s.status,
  cash: s.cash,
  members: s.members,
  rank: s.rank,
  season: s.season,
  week: s.week,
  totalWeeks: s.totalWeeks,
  sectorId: s.sectorId,
  wings: s.wings,
  materials: s.materials,
  chants: s.chants,
  rehearsing: s.rehearsing,
  rivals: s.rivals,
  fixtures: s.fixtures,
  lastMatch: s.lastMatch,
  plannedFestaId: s.plannedFestaId,
  plannedCaravan: s.plannedCaravan,
  sanctions: s.sanctions,
  currentSeason: s.currentSeason,
  teamPoints: s.teamPoints,
  teamGames: s.teamGames,
  history: s.history,
  totals: s.totals,
  milestones: s.milestones,
  flags: s.flags,
  eventCooldowns: s.eventCooldowns,
  actionCooldowns: s.actionCooldowns,
  pendingEvent: s.pendingEvent,
  weekDone: s.weekDone,
  news: s.news,
  retired: s.retired,
})

export const selectUltrasPersisted = (s: UltrasStore): UltrasPersistedState => persisted(s)

// ─── Helpers puros sobre o estado ──────────────────────────────────────────

const fail = (message: string): ActionResult => ({ ok: false, message })
const ok = (message: string): ActionResult => ({ ok: true, message })

const addNews = (s: UltrasState, text: string, tone: UltrasNewsItem['tone'] = 'neutral'): UltrasState => ({
  ...s,
  news: [{ id: uid('nota'), at: Date.now(), season: s.season, week: s.week, tone, text }, ...s.news].slice(0, MAX_NEWS),
})

/** Recalcula o patamar e registra os marcos novos. Chamado em todo commit. */
const settle = (s: UltrasState): UltrasState => {
  if (!s.group) return s
  let next = s
  const rank = rankFor(next.members, next.status.respeito)
  if (rank !== next.rank) {
    const up = getUltrasRank(rank).index > getUltrasRank(next.rank).index
    next = addNews(
      { ...next, rank },
      up ? `${next.group?.name} sobe de patamar: agora é ${getUltrasRank(rank).name}.` : `${next.group?.name} perde fôlego e volta a ser ${getUltrasRank(rank).name}.`,
      up ? 'good' : 'bad',
    )
  }
  const reached = reachedUltrasMilestones(next)
  if (reached.length > 0) {
    next = { ...next, milestones: [...next.milestones, ...reached] }
    for (const id of reached) next = addNews(next, `Marco da arquibancada: ${getUltrasMilestoneName(id)}.`, 'good')
  }
  return next
}

const activeSanctions = (s: UltrasState) => s.sanctions.map((x) => getUltrasSanction(x.id))
const blocks = (s: UltrasState, key: 'blocksMaterials' | 'blocksStadium' | 'blocksCaravans'): boolean => activeSanctions(s).some((d) => d[key])

const activeWingIds = (s: UltrasState): UltrasWingId[] => s.wings.map((w) => w.id)

/** Próximo jogo da temporada que ainda vai acontecer (esta semana ou depois). */
export const nextFixtureOf = (s: UltrasState): UltrasFixture | null =>
  s.fixtures.filter((f) => f.season === s.season && f.week >= s.week).sort((a, b) => a.week - b.week)[0] ?? null

const stockOf = (s: UltrasState, id: string): number => s.materials.find((m) => m.materialId === id)?.quantity ?? 0

const countActionsDone = (s: UltrasState): number => s.weekDone.filter((w) => w.startsWith('acao:')).length

/** Fecha a temporada: grava o registro, abre o calendário seguinte e conta ano sem sanção. */
const rolloverSeason = (s: UltrasState): UltrasState => {
  if (!s.group || !s.leader) return s
  const clubName = getRealClub(s.group.clubId)?.name ?? 'o clube'
  const record: UltrasSeasonRecord = {
    ...(s.currentSeason ?? freshSeasonRecord(s, s.group.clubId)),
    season: s.season,
    rank: s.rank,
    membersEnd: s.members,
    teamCampaign: campaignText(s.teamPoints, s.teamGames),
  }
  const clean = record.sanctions === 0
  const nextSeason = s.season + 1
  let next: UltrasState = {
    ...s,
    history: [...s.history, record].slice(-MAX_HISTORY),
    totals: { ...s.totals, cleanSeasons: s.totals.cleanSeasons + (clean ? 1 : 0) },
    season: nextSeason,
    week: 1,
    teamPoints: 0,
    teamGames: 0,
    fixtures: buildUltrasFixtures(s.group.clubId, nextSeason),
    currentSeason: freshSeasonRecord({ season: nextSeason, rank: s.rank, members: s.members }, s.group.clubId),
    leader: { ...s.leader, age: Math.min(90, s.leader.age + 1) },
    rivals: s.rivals.map((r) => ({ ...r, tension: clampStat(r.tension - 6) })),
    plannedFestaId: null,
    plannedCaravan: null,
  }
  next = addNews(next, `Fim da temporada ${seasonYear(s.season)}: ${record.teamCampaign}. ${clean ? 'A organizada fechou o ano sem nenhuma sanção.' : 'A organizada terminou o ano com sanção na ficha.'}`, clean ? 'good' : 'neutral')
  next = addNews(next, `Começa a temporada ${seasonYear(nextSeason)} do ${clubName}: calendário novo, sede arrumada e faixa pintada.`)
  return next
}

// ─── Store ──────────────────────────────────────────────────────────────────

export const useUltrasStore = create<UltrasStore>()(
  persist(
    (set, get) => {
      const commit = (next: UltrasState): void => {
        set(settle(next))
      }
      const state = (): UltrasState => persisted(get())
      const live = (s: UltrasState): s is UltrasState & { leader: UltrasLeaderProfile; group: UltrasGroupIdentity } =>
        s.leader !== null && s.group !== null && !s.retired

      return {
        ...freshState(),
        lastOutcome: null,

        startGroup: (input) => {
          const leaderName = sanitizeText(input.leaderName, 32)
          if (leaderName.length < 2) return fail('Nome do líder muito curto.')
          const groupName = sanitizeText(input.groupName, 40)
          if (groupName.length < 3) return fail('Dê um nome de pelo menos 3 letras à organizada.')
          const club = ULTRAS_CLUB_CHOICES().find((c) => c.id === input.clubId)
          if (!club) return fail('Clube inválido.')
          if (!STYLE_IDS.includes(input.style) || !ORIGIN_IDS.includes(input.originId)) return fail('Estilo ou origem inválidos.')
          const origin = getUltrasOrigin(input.originId)
          const short = sanitizeText(input.short, 5).replace(/[^A-Za-zÀ-ÿ0-9]/g, '').toUpperCase() || groupName.slice(0, 3).toUpperCase()
          const mascotId = ULTRAS_MASCOTS.some((m) => m.id === input.mascotId) ? input.mascotId : 'leao'
          const status = startingUltrasStatus(origin.id, input.style)
          const wingDef = getUltrasWing(origin.startingWing)
          let s: UltrasState = {
            ...freshState(),
            leader: {
              name: leaderName,
              nickname: sanitizeTextOr(input.nickname, leaderName.split(' ')[0] ?? leaderName, 20),
              age: intInRange(input.age, 16, 70, 24),
              style: input.style,
              startedAt: Date.now(),
            },
            group: {
              name: groupName,
              short,
              motto: sanitizeTextOr(input.motto, 'Cantar até perder a voz.', 80),
              clubId: club.id,
              originId: origin.id,
              primary: club.primary,
              secondary: club.secondary,
              mascotId,
              foundedSeason: 1,
            },
            status,
            cash: origin.startingCash,
            members: origin.startingMembers,
            rank: rankFor(origin.startingMembers, status.respeito),
            sectorId: startingSectorId(club.id),
            wings: [{ id: wingDef.id, level: 1, leaderName: ultrasCharacterName(groupName.length), mood: 70 }],
            rivals: rivalsFor(club.id),
            fixtures: buildUltrasFixtures(club.id, 1),
            currentSeason: freshSeasonRecord({ season: 1, rank: 'bonde', members: origin.startingMembers }, club.id),
          }
          s = addNews(s, `Nasce a ${groupName}, torcida do ${club.name} (${club.stadium}). Por enquanto, ${origin.startingMembers} gatos-pingados e uma faixa.`, 'good')
          set({ ...settle(s), lastOutcome: null })
          return ok(`${groupName} fundada. A primeira faixa já está no alambrado.`)
        },

        doAction: (actionId) => {
          const s = state()
          if (!live(s)) return fail('Sem organizada ativa.')
          if (s.pendingEvent) return fail('Resolva a situação pendente antes de agir.')
          const action = getUltrasAction(actionId)
          if (!action) return fail('Ação inexistente.')
          if (!actionsAvailable(s.rank, activeWingIds(s)).some((a) => a.id === action.id)) return fail('Ainda não disponível: falta patamar ou ala.')
          const limit = getUltrasRank(s.rank).actionsPerWeek
          if (countActionsDone(s) >= limit) return fail(`Agenda cheia: ${limit} ações por semana neste patamar.`)
          if (s.weekDone.includes(`acao:${action.id}`)) return fail('Você já fez isso nesta semana.')
          const until = s.actionCooldowns[action.id]
          if (until !== undefined && s.totalWeeks < until) return fail(`Em descanso por mais ${until - s.totalWeeks} semana(s).`)
          if (action.energyCost > 0 && s.status.energia < action.energyCost) return fail('Sem energia para isso agora.')
          if (action.cashCost > 0 && s.cash < action.cashCost) return fail('Caixa da organizada insuficiente.')
          const style = getLeaderStyle(s.leader.style)
          let next: UltrasState = {
            ...s,
            cash: s.cash - action.cashCost + Math.round(action.cashGain * style.incomeFactor),
            status: applyStatusDelta(s.status, { energia: -action.energyCost }),
            weekDone: [...s.weekDone, `acao:${action.id}`],
            actionCooldowns: action.cooldownWeeks > 0 ? { ...s.actionCooldowns, [action.id]: s.totalWeeks + action.cooldownWeeks } : s.actionCooldowns,
            totals: action.category === 'social' ? { ...s.totals, socialActions: s.totals.socialActions + 1 } : s.totals,
          }
          let message = action.result
          const members = action.effects.members ? Math.round(action.effects.members * style.recruitFactor) : 0
          next = applyUltrasEffects(next, { ...action.effects, members }, style.heatFactor)
          if (action.risk && chance(action.risk.chance)) {
            next = applyUltrasEffects(next, action.risk.effects, style.heatFactor)
            message = `${message} Mas deu ruim: ${action.risk.text}`
            next = addNews(next, `${action.name}: ${action.risk.text}`, 'bad')
          } else {
            next = addNews(next, `${action.name}: ${action.result}`, 'good')
          }
          commit(next)
          return ok(message)
        },

        planFesta: (festaId) => {
          const s = state()
          if (!live(s)) return fail('Sem organizada ativa.')
          if (festaId === null) {
            if (!s.plannedFestaId) return fail('Nenhuma festa planejada.')
            const old = getUltrasFesta(s.plannedFestaId)
            commit({ ...s, plannedFestaId: null, cash: s.cash + Math.round((old?.cost ?? 0) * FESTA_REFUND) })
            return ok('Festa cancelada. Metade do custo volta para o caixa.')
          }
          if (s.plannedFestaId) return fail('Já existe uma festa planejada. Cancele antes de trocar.')
          const festa = getUltrasFesta(festaId)
          if (!festa) return fail('Festa inexistente.')
          const fixture = nextFixtureOf(s)
          if (!fixture) return fail('Sem jogo marcado até o fim da temporada.')
          if (!fixture.home) return fail('A festa é para jogo em casa. O próximo é fora: monte uma caravana.')
          if (blocks(s, 'blocksMaterials') || blocks(s, 'blocksStadium')) return fail('Sanção em vigor: sem material nem festa no estádio.')
          if (!rankAtLeast(s.rank, festa.minRank)) return fail(`Exige o patamar ${getUltrasRank(festa.minRank).name}.`)
          if (s.members < festa.minMembers) return fail(`Exige ${festa.minMembers.toLocaleString('pt-BR')} membros.`)
          if (festa.requiresWing && !activeWingIds(s).includes(festa.requiresWing)) return fail(`Exige a ala ${getUltrasWing(festa.requiresWing).name}.`)
          if (festa.needsPermit && s.status.relacaoAutoridades < festa.minAuthorities) return fail(`Precisa de autorização: relação com autoridades ${festa.minAuthorities}.`)
          for (const [id, qty] of Object.entries(festa.materials)) {
            if (stockOf(s, id) < qty) return fail(`Falta material: ${qty}x ${getUltrasMaterial(id)?.name ?? id}.`)
          }
          if (s.cash < festa.cost) return fail('Caixa da organizada insuficiente.')
          commit({ ...s, cash: s.cash - festa.cost, plannedFestaId: festa.id })
          return ok(`${festa.name} preparada para o próximo jogo em casa.`)
        },

        planCaravan: (transportId, travelers) => {
          const s = state()
          if (!live(s)) return fail('Sem organizada ativa.')
          if (s.plannedCaravan) return fail('Já existe uma caravana planejada.')
          if (blocks(s, 'blocksCaravans')) return fail('Sanção em vigor: caravana proibida.')
          const fixture = nextFixtureOf(s)
          if (!fixture) return fail('Sem jogo marcado até o fim da temporada.')
          if (fixture.home) return fail('O próximo jogo é em casa. Caravana é para jogo fora.')
          const people = Math.floor(travelers)
          if (people < 1) return fail('Escolha quantos vão viajar.')
          if (people > s.members) return fail('Você não tem tanta gente cadastrada.')
          const plan = planCaravanData({
            fromClubId: s.group.clubId,
            toClubId: fixture.opponentClubId,
            transportId,
            travelers: people,
            organization: s.status.organizacao,
            authorities: s.status.relacaoAutoridades,
          })
          if (!plan) return fail('Esse transporte não serve para a distância.')
          if (!transportsFor(plan.distanceKm, s.rank).some((t) => t.id === transportId)) return fail('Transporte indisponível no seu patamar.')
          const subsidy = Math.round(plan.cost * CARAVAN_SUBSIDY)
          if (s.cash < subsidy) return fail(`Caixa insuficiente para bancar sua parte (${subsidy.toLocaleString('pt-BR')}).`)
          commit({ ...s, cash: s.cash - subsidy, plannedCaravan: plan })
          return ok(`Caravana para ${plan.destinationCity} fechada: ${getTransport(transportId).name.toLowerCase()}, ${plan.travelers} pessoas.`)
        },

        cancelCaravan: () => {
          const s = state()
          if (!s.plannedCaravan) return fail('Nenhuma caravana planejada.')
          commit({ ...s, plannedCaravan: null, cash: s.cash + Math.round(s.plannedCaravan.cost * CARAVAN_SUBSIDY) })
          return ok('Caravana cancelada. O dinheiro da sua parte volta.')
        },

        buyMaterial: (materialId, quantity) => {
          const s = state()
          if (!live(s)) return fail('Sem organizada ativa.')
          const def = getUltrasMaterial(materialId)
          if (!def) return fail('Material inexistente.')
          const qty = Math.floor(quantity)
          if (qty < 1 || qty > 50) return fail('Quantidade inválida (1 a 50).')
          if (!materialsForRank(s.rank).some((m) => m.id === def.id)) return fail(`Exige o patamar ${getUltrasRank(def.minRank).name}.`)
          if (def.requiresWing && !activeWingIds(s).includes(def.requiresWing)) return fail(`Exige a ala ${getUltrasWing(def.requiresWing).name}.`)
          const total = def.cost * qty
          if (s.cash < total) return fail('Caixa da organizada insuficiente.')
          const stock = s.materials.map((m) => ({ ...m }))
          const found = stock.find((m) => m.materialId === def.id)
          if (found) found.quantity += qty
          else stock.push({ materialId: def.id, quantity: qty, usesLeft: def.durability })
          commit({ ...s, cash: s.cash - total, materials: stock })
          return ok(`${qty}x ${def.name} no estoque.`)
        },

        foundWing: (wingId) => {
          const s = state()
          if (!live(s)) return fail('Sem organizada ativa.')
          const def = ULTRAS_WINGS.find((w) => w.id === wingId)
          if (!def) return fail('Ala inexistente.')
          if (s.wings.some((w) => w.id === wingId)) return fail('Essa ala já existe.')
          if (s.wings.length >= getUltrasRank(s.rank).maxWings) return fail(`O patamar permite no máximo ${getUltrasRank(s.rank).maxWings} ala(s) ao mesmo tempo.`)
          if (s.members < def.minMembers) return fail(`Exige ${def.minMembers.toLocaleString('pt-BR')} membros.`)
          if (s.cash < def.foundCost) return fail('Caixa da organizada insuficiente.')
          const leaderName = ultrasCharacterName(s.totalWeeks + s.wings.length * 3 + def.id.length)
          let next: UltrasState = { ...s, cash: s.cash - def.foundCost, wings: [...s.wings, { id: def.id, level: 1, leaderName, mood: NEW_WING_MOOD }] }
          next = addNews(next, `Nasce a ala ${def.name}, coordenada por ${leaderName}.`, 'good')
          commit(next)
          return ok(`Ala ${def.name} fundada.`)
        },

        upgradeWing: (wingId) => {
          const s = state()
          if (!live(s)) return fail('Sem organizada ativa.')
          const wing = s.wings.find((w) => w.id === wingId)
          if (!wing) return fail('Essa ala não existe.')
          const def = getUltrasWing(wingId)
          if (wing.level >= def.maxLevel) return fail('Ala já está no nível máximo.')
          const cost = wingUpgradeCost(wingId, wing.level)
          if (s.cash < cost) return fail('Caixa da organizada insuficiente.')
          commit({
            ...s,
            cash: s.cash - cost,
            wings: s.wings.map((w) => (w.id === wingId ? { ...w, level: w.level + 1, mood: clampStat(w.mood + 8) } : w)),
          })
          return ok(`${def.name} sobe para o nível ${wing.level + 1}.`)
        },

        rehearseChant: (chantId) => {
          const s = state()
          if (!live(s)) return fail('Sem organizada ativa.')
          const chant = getUltrasChant(chantId)
          if (!chant) return fail('Canto inexistente.')
          if (s.chants.includes(chant.id)) return fail('A torcida já canta esse.')
          if (s.rehearsing) return fail('Já tem um canto em ensaio.')
          if (!activeWingIds(s).includes('bateria')) return fail('Para ensaiar um canto novo você precisa da ala Bateria.')
          const cost = 300 * chant.rehearsalWeeks
          if (s.cash < cost) return fail('Caixa da organizada insuficiente.')
          commit({ ...s, cash: s.cash - cost, rehearsing: { chantId: chant.id, weeksLeft: chant.rehearsalWeeks } })
          return ok(`Ensaio de "${chant.name}" começa: ${chant.rehearsalWeeks} semana(s).`)
        },

        requestSector: (typeId) => {
          const s = state()
          if (!live(s)) return fail('Sem organizada ativa.')
          const stadium = stadiumFor(s.group.clubId)
          const sector = stadium?.sectors.find((x) => x.typeId === typeId)
          if (!sector) return fail('Setor inexistente neste estádio.')
          if (s.sectorId === sector.id) return fail('A organizada já fica nesse setor.')
          const check = sectorRequirements(typeId, { members: s.members, respect: s.status.respeito, diretoria: s.status.relacaoDiretoria })
          if (!check.ok) return fail(`Falta: ${check.missing.join(', ')}.`)
          const fee = 3_000 + getUltrasRank(s.rank).index * 2_500
          if (s.cash < fee) return fail(`Taxa de remanejamento de ${fee.toLocaleString('pt-BR')} não cabe no caixa.`)
          let next: UltrasState = { ...s, cash: s.cash - fee, sectorId: sector.id }
          next = applyUltrasEffects(next, { status: { relacaoDiretoria: -3, organizacao: 2 } })
          next = addNews(next, `A organizada muda de setor: agora fica no ${sector.name} do ${stadium?.name}.`, 'good')
          commit(next)
          return ok(`Novo lugar: ${sector.name}.`)
        },

        playWeek: () => {
          let s = state()
          if (!live(s)) return fail('Sem organizada ativa.')
          if (s.pendingEvent) return fail('Resolva a situação pendente antes de avançar.')
          const club = getRealClub(s.group.clubId)
          if (!club) return fail('Clube do save não existe mais.')
          const leaderStyle = s.leader.style
          const style = getLeaderStyle(leaderStyle)
          const season = s.currentSeason ?? freshSeasonRecord(s, club.id)
          let rec: UltrasSeasonRecord = { ...season }
          const fixture = s.fixtures.find((f) => f.season === s.season && f.week === s.week) ?? null
          const bits: string[] = []

          if (fixture) {
            const opp = getRealClub(fixture.opponentClubId)
            if (opp) {
              const stadiumBlocked = blocks(s, 'blocksStadium')
              const materialsBlocked = blocks(s, 'blocksMaterials')
              const bigMatch = fixture.importance === 2
              let festaId: string | null = null
              let festaOk = false
              let score = 0
              let festaPush = 0
              let caravan: UltrasCaravanPlan | null = null
              let ourMembers = 0

              if (fixture.home) {
                rec = { ...rec, homeMatches: rec.homeMatches + 1 }
                if (stadiumBlocked) {
                  bits.push('A organizada estava suspensa e ficou do lado de fora.')
                  s = applyUltrasEffects(s, { status: { respeito: -2, festa: -3, imagemPublica: -1 } })
                } else {
                  ourMembers = homeAttendanceOfGroup(s)
                  // Festa preparada.
                  const festa = s.plannedFestaId ? getUltrasFesta(s.plannedFestaId) : undefined
                  let gain = sectorFestaPerMatch(s)
                  // Cantos ensaiados e material durável em estoque empurram a festa.
                  for (const id of s.chants) gain += getUltrasChant(id)?.festaBonus ?? 0
                  const wornStock = s.materials.map((m) => ({ ...m }))
                  let passive = 0
                  for (const m of wornStock) {
                    const def = getUltrasMaterial(m.materialId)
                    if (!def || def.durability === 0 || materialsBlocked) continue
                    if (def.requiresWing && !activeWingIds(s).includes(def.requiresWing)) continue
                    passive += def.festaBonus * Math.min(3, m.quantity)
                    m.usesLeft -= 1
                    if (m.usesLeft <= 0) {
                      m.quantity -= 1
                      m.usesLeft = def.durability
                    }
                  }
                  gain += Math.min(6, passive)
                  s = { ...s, materials: wornStock.filter((m) => m.quantity > 0) }
                  // Material proibido em estoque é usado na hora do jogo: a festa rende, a fiscalização também.
                  for (const m of s.materials) {
                    const def = getUltrasMaterial(m.materialId)
                    if (!def || !def.restricted || m.quantity <= 0) continue
                    gain += def.festaBonus
                    s = applyUltrasEffects(s, { materials: { [def.id]: -1 }, status: { calor: def.heatIfUsed } }, style.heatFactor)
                    bits.push(`${def.name} aceso na arquibancada: a imagem ficou bonita e o calor subiu.`)
                    break
                  }
                  if (festa) {
                    festaId = festa.id
                    const haveAll = Object.entries(festa.materials).every(([id, qty]) => stockOf(s, id) >= qty)
                    const roll = chance(festa.failChance * (1 - s.status.organizacao / 200))
                    festaOk = !materialsBlocked && haveAll && !roll
                    if (festaOk) {
                      const mult = festa.bigMatchOnly ? (bigMatch ? 2 : 0.5) : 1
                      const used: Record<string, number> = {}
                      for (const [id, qty] of Object.entries(festa.materials)) used[id] = -qty
                      s = applyUltrasEffects(s, { materials: used })
                      gain += festa.festaGain * mult
                      s = applyUltrasEffects(s, { status: { respeito: festa.respectGain * mult, imagemPublica: festa.imageGain * mult } })
                      score = festaScore(festa, sectorVisibility(s), true, bigMatch)
                      rec = { ...rec, festas: rec.festas + 1, bestFestaScore: Math.max(rec.bestFestaScore, score) }
                      s = { ...s, totals: { ...s.totals, festas: s.totals.festas + 1, derbyFestas: s.totals.derbyFestas + (fixture.isDerby ? 1 : 0) } }
                      bits.push(`${festa.name} saiu no ${fixture.isDerby ? 'clássico' : 'jogo'}: nota ${score.toFixed(1)}.`)
                    } else {
                      score = festaScore(festa, sectorVisibility(s), false, bigMatch)
                      gain -= 3
                      s = applyUltrasEffects(s, { status: { imagemPublica: -2, unidade: -1 } })
                      bits.push(`${festa.name} deu errado${!haveAll ? ' (faltou material)' : materialsBlocked ? ' (material proibido)' : ''}.`)
                    }
                  }
                  festaPush = gain
                  s = applyUltrasEffects(s, { status: { festa: gain } })
                }
              } else {
                rec = { ...rec, awayMatches: rec.awayMatches + 1 }
                const plan = s.plannedCaravan
                if (plan && plan.destinationClubId === opp.id && !blocks(s, 'blocksCaravans')) {
                  caravan = plan
                  ourMembers = plan.travelers
                  if (chance(plan.incidentChance)) {
                    s = applyUltrasEffects(s, {
                      cash: -Math.round(plan.cost * 0.15),
                      status: { respeito: plan.respectGain * 0.4, imagemPublica: -2, calor: 5 },
                    })
                    bits.push(`A caravana para ${plan.destinationCity} teve imprevisto na estrada, chegou em cima da hora e saiu cara.`)
                  } else {
                    s = applyUltrasEffects(s, { status: { respeito: plan.respectGain, festa: 1.5, organizacao: 0.5 } })
                    bits.push(`Caravana de ${plan.travelers} pessoas chegou inteira em ${plan.destinationCity}.`)
                  }
                  rec = { ...rec, caravans: rec.caravans + 1, caravanKm: rec.caravanKm + plan.distanceKm * 2 }
                  s = { ...s, totals: { ...s.totals, caravans: s.totals.caravans + 1, caravanKm: s.totals.caravanKm + plan.distanceKm * 2 } }
                }
              }

              const sim = simulateUltrasMatch(club, opp, fixture.home, fixture.home ? festaPush : 0)
              const pts = pointsFor(sim.goalsFor, sim.goalsAgainst)
              const won = sim.goalsFor > sim.goalsAgainst
              const lost = sim.goalsFor < sim.goalsAgainst
              s = {
                ...s,
                teamPoints: s.teamPoints + pts,
                teamGames: s.teamGames + 1,
              }
              s = applyUltrasEffects(s, {
                status: won ? { unidade: 1, imagemPublica: 0.5 } : lost ? { unidade: -0.5, relacaoDiretoria: -0.3 } : {},
                rivalTension: fixture.isDerby ? (won ? 3 : lost ? 5 : 2) : 0,
              })
              if (fixture.isDerby && won) s = applyUltrasEffects(s, { status: { respeito: 2 } })
              const attendance = fixture.home ? matchAttendance(club, fixture.importance) : (stadiumFor(opp.id)?.sectors.find((x) => x.typeId === 'visitante')?.capacity ?? 0)
              const verdict = won ? 'vitória' : lost ? 'derrota' : 'empate'
              const highlight = `${club.short} ${sim.goalsFor} x ${sim.goalsAgainst} ${opp.short}, ${verdict}${fixture.derbyName ? ` no ${fixture.derbyName}` : ''}. ${bits.join(' ')}`.trim()
              const report: UltrasMatchReport = {
                id: uid('jogo'),
                season: s.season,
                week: s.week,
                competition: fixture.competition,
                opponentClubId: opp.id,
                home: fixture.home,
                goalsFor: sim.goalsFor,
                goalsAgainst: sim.goalsAgainst,
                attendance,
                ourMembers,
                festaId,
                festaSuccess: festaOk,
                festaScore: score,
                caravan,
                derbyName: fixture.derbyName,
                highlight,
              }
              s = { ...s, lastMatch: report }
              s = addNews(s, highlight, won ? 'good' : lost ? 'bad' : 'neutral')
            }
            s = { ...s, plannedFestaId: null, plannedCaravan: null }
          } else if (s.plannedFestaId || s.plannedCaravan) {
            s = { ...s, plannedFestaId: null, plannedCaravan: null }
          }

          // ─── Economia, recrutamento e medidores da semana ───
          const income = weeklyIncome(s)
          const expenses = weeklyExpenses(s.rank, s.wings, s.members)
          s = { ...s, cash: s.cash + income - expenses }
          if (s.cash < 0) {
            s = applyUltrasEffects(s, { status: { organizacao: -3, unidade: -2, relacaoDiretoria: -1 } })
            s = addNews(s, 'As contas da sede estão no vermelho e a diretoria da organizada perde a paciência.', 'bad')
          }
          const recruits = weeklyRecruits(s)
          s = { ...s, members: Math.max(0, s.members + recruits) }
          s = { ...s, status: applyStatusDelta(s.status, weeklyWingStatus(s.wings)) }
          s = { ...s, status: applyStatusDelta(s.status, { energia: WEEKLY_ENERGY_RECOVERY, calor: -weeklyHeatDecay(s.status.organizacao), festa: -0.8 }) }
          // Humor das alas volta devagar para o meio-termo; ala insatisfeita derruba a unidade.
          let wings = s.wings.map((w) => ({ ...w, mood: clampStat(w.mood + (w.mood < 60 ? 2 : w.mood > 75 ? -1 : 0)) }))
          const unhappy = wings.filter((w) => w.mood < 25)
          if (unhappy.length > 0) {
            s = applyUltrasEffects(s, { status: { unidade: -1.5 * unhappy.length } })
            for (const w of unhappy.filter((x) => x.mood < 10)) {
              s = addNews(s, `A ala ${getUltrasWing(w.id).name} ameaça rachar: ${w.leaderName} está de saída.`, 'bad')
              wings = wings.map((x) => (x.id === w.id ? { ...x, level: Math.max(0, x.level - 1), mood: 40 } : x))
            }
            wings = wings.filter((w) => w.level > 0)
          }
          s = { ...s, wings }

          // Ensaio de canto.
          if (s.rehearsing) {
            const left = s.rehearsing.weeksLeft - 1
            if (left <= 0) {
              const chant = getUltrasChant(s.rehearsing.chantId)
              s = { ...s, chants: chant ? [...new Set([...s.chants, chant.id])] : s.chants, rehearsing: null }
              if (chant) s = addNews(s, `A arquibancada já canta "${chant.name}" de cor.`, 'good')
            } else s = { ...s, rehearsing: { ...s.rehearsing, weeksLeft: left } }
          }

          // Sanções em andamento e novas.
          const aging = s.sanctions.map((x) => ({ ...x, weeksLeft: x.weeksLeft - 1 })).filter((x) => x.weeksLeft > 0)
          if (aging.length < s.sanctions.length) s = addNews(s, 'Uma sanção contra a organizada chegou ao fim.', 'good')
          s = { ...s, sanctions: aging }
          const trigger = sanctionForHeat(s.status.calor)
          if (trigger && !s.sanctions.some((x) => getUltrasSanction(x.id).heatThreshold >= trigger.heatThreshold)) {
            s = {
              ...s,
              sanctions: [...s.sanctions, { id: trigger.id, weeksLeft: trigger.weeks, reason: 'Fiscalização acima do limite' }],
              cash: s.cash - trigger.fine,
            }
            const idx = ULTRAS_SANCTIONS.findIndex((x) => x.id === trigger.id)
            s = applyUltrasEffects(s, { status: { calor: -(trigger.heatThreshold - Math.max(15, trigger.heatThreshold - 35)), respeito: -(idx + 1) * 2, imagemPublica: -3 }, members: trigger.id === 'banimento' ? -Math.round(s.members * 0.12) : 0 })
            rec = { ...rec, sanctions: rec.sanctions + 1 }
            s = addNews(s, `${trigger.name}: ${trigger.description} Multa de ${trigger.fine.toLocaleString('pt-BR')}.`, 'bad')
          }

          // ─── Avança o calendário ───
          s = { ...s, currentSeason: rec, totalWeeks: s.totalWeeks + 1, week: s.week + 1, weekDone: [] }
          if (s.week > ULTRAS_WEEKS_PER_SEASON) s = rolloverSeason(s)

          // ─── Evento da semana ───
          const upcoming = s.fixtures.find((f) => f.season === s.season && f.week === s.week) ?? null
          if (chance(EVENT_CHANCE)) {
            const ctx = {
              rank: rankFor(s.members, s.status.respeito),
              members: s.members,
              respect: s.status.respeito,
              heat: s.status.calor,
              unity: s.status.unidade,
              cash: s.cash,
              style: leaderStyle,
              wings: activeWingIds(s),
              derbyWeek: upcoming?.isDerby ?? false,
              awayWeek: upcoming ? !upcoming.home : false,
              flags: s.flags,
              absoluteWeek: s.totalWeeks,
              cooldowns: s.eventCooldowns,
            }
            const ev = pickUltrasEvent(ctx, Math.random())
            if (ev && isUltrasEventEligible(ev, ctx)) {
              s = {
                ...s,
                pendingEvent: { eventId: ev.id, week: s.week, season: s.season },
                eventCooldowns: { ...s.eventCooldowns, [ev.id]: ultrasEventCooldownAfter(ev, s.totalWeeks) },
              }
            }
          }
          commit(s)
          const m = get().lastMatch
          return ok(fixture && m ? m.highlight : `Semana sem jogo: +${income.toLocaleString('pt-BR')} de mensalidades, -${expenses.toLocaleString('pt-BR')} de despesas, ${recruits >= 0 ? '+' : ''}${recruits} membros.`)
        },

        resolveEvent: (choiceId) => {
          const s = state()
          if (!live(s) || !s.pendingEvent) return fail('Nada pendente.')
          const ev = getUltrasEvent(s.pendingEvent.eventId)
          const choice = ev?.choices.find((c) => c.id === choiceId)
          if (!ev || !choice) return fail('Escolha inválida.')
          if ((choice.cashCost ?? 0) > 0 && (choice.cashCost ?? 0) > s.cash) return fail('Caixa da organizada insuficiente.')
          const style = getLeaderStyle(s.leader.style)
          let next: UltrasState = { ...s, cash: s.cash - (choice.cashCost ?? 0), pendingEvent: null }
          next = applyUltrasEffects(next, choice.effects, style.heatFactor)
          let text = choice.result
          let tone: UltrasEventOutcome['tone'] = 'good'
          if (choice.risk && chance(choice.risk.chance)) {
            next = applyUltrasEffects(next, choice.risk.effects, style.heatFactor)
            text = `${text} Só que ${choice.risk.text}`
            tone = 'bad'
          } else if (Object.keys(choice.effects.status ?? {}).length === 0 && !choice.effects.cash) tone = 'neutral'
          next = addNews(next, `${ev.title}: ${choice.result}`, tone === 'bad' ? 'bad' : tone === 'good' ? 'good' : 'neutral')
          commit(next)
          set({ lastOutcome: { title: ev.title, text, tone } })
          return ok(choice.label)
        },

        passLeadership: () => {
          const s = state()
          if (!live(s)) return fail('Sem organizada ativa.')
          let next: UltrasState = { ...s, retired: true, pendingEvent: null }
          next = addNews(next, `${s.leader.nickname} passa a faixa de presidente da ${s.group.name} e vira conselheiro.`, 'neutral')
          commit(next)
          return ok('Liderança passada adiante. A organizada segue sem você.')
        },

        dismissOutcome: () => set({ lastOutcome: null }),
        resetGroup: () => set({ ...freshState(), lastOutcome: null }),
        hydrateUltras: (data) => set({ ...sanitizeUltras(data), lastOutcome: null }),
      }
    },
    {
      name: 'bastidores-fc:ultras',
      version: ULTRAS_STATE_VERSION,
      storage: createJSONStorage(() => localStorage),
      migrate: (p) => sanitizeUltras(p) as UltrasStore,
      merge: (p, current) => ({ ...current, ...sanitizeUltras(p) }),
      partialize: (s): UltrasPersistedState => persisted(s),
    },
  ),
)

