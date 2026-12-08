/**
 * Fórmulas do Modo 3 — Da Várzea ao Topo. Funções puras (sem store): a `playerCareerStore`
 * chama daqui para simular partida, treino, propostas, convocação e virada de temporada.
 *
 * Regra editorial: clubes reais entram só como adversário, contratante ou cenário esportivo;
 * o protagonista e qualquer personagem de escândalo são fictícios.
 */
import {
  CAREER_DECLINE_AGE,
  CAREER_MILESTONES,
  CAREER_POSITION_WEIGHTS,
  NATIONAL_TEAM_CALLS,
  NATIONAL_TEAM_ORDER,
  careerOverall,
  clubsForCareerTier,
  europeanClubRef,
  EUROPEAN_CAREER_CLUBS,
  expectedRole,
  getCareerAgent,
  getCareerTier,
  getEuropeanCareerClub,
  getVarzeaTeam,
  realClubRef,
  referenceSalary,
  tierAtLeast,
  trainingAgeFactor,
  trainingPotentialFactor,
  varzeaClubRef,
  varzeaOpponents,
} from '../data/playerCareer'
import { derbyName, getRealClub } from '../data/realClubs'
import type { Position } from '../types/agent'
import type { AttributeKey, PlayerAttributes } from '../types/football'
import type {
  CareerClubRef,
  CareerContract,
  CareerEffects,
  CareerMatchReport,
  CareerOffer,
  CareerRole,
  CareerSeasonStats,
  CareerStatus,
  CareerTierId,
  NationalTeamCallDef,
  PlayerCareerState,
} from '../types/playerCareer'
import { chance, pick, poisson, randFloat, randInt, uid } from './random'

/** Ano do calendário real da temporada N da carreira (a carreira começa em 2026). */
export const seasonYear = (season: number): number => 2025 + season

/** Compromissos da agenda por semana (treinos, folgas, balada e redes). */
export const MAX_AGENDA = 3

/** Ajuste fino da evolução: o `gain` dos treinos vira pontos de atributo com esse fator. */
export const TRAINING_SCALE = 0.12

export const clampStat = (v: number): number => Math.min(100, Math.max(0, Math.round(v * 10) / 10))
const clampAttr = (v: number): number => Math.min(99, Math.max(1, Math.round(v * 100) / 100))

export const overallOf = (s: Pick<PlayerCareerState, 'attributes'> & { profile: { position: Position } | null }): number =>
  s.profile ? careerOverall(s.profile.position, s.attributes) : 0

// ─── Clube atual ─────────────────────────────────────────────────────────────

/** Clube que o atleta defende agora (contrato ou time de várzea); `null` = sem clube. */
export const currentClubOf = (s: Pick<PlayerCareerState, 'contract' | 'varzeaTeamId'>): CareerClubRef | null => {
  if (s.contract) return s.contract.club
  const team = getVarzeaTeam(s.varzeaTeamId)
  return team ? varzeaClubRef(team) : null
}

/** Força média do time num patamar (meio da faixa de overall, ajustada pelo tamanho do clube). */
export const clubStrength = (club: CareerClubRef): number => {
  const [min, max] = getCareerTier(club.tier).overallRange
  const mid = (min + max) / 2
  if (club.kind === 'real') {
    const real = getRealClub(club.id)
    return mid + ((real?.prestige ?? 60) - 65) / 6
  }
  const eu = getEuropeanCareerClub(club.id)
  if (eu) return mid + (eu.prestige - 75) / 5
  const vz = getVarzeaTeam(club.id)
  return mid + ((vz?.reputation ?? 55) - 55) / 8
}

/** Nome da competição principal do patamar (para relatório, histórico e troféus). */
export const competitionName = (club: CareerClubRef): string => {
  switch (club.tier) {
    case 'varzea':
      return 'Copa da Quebrada'
    case 'base':
      return 'Brasileirão Sub-20'
    case 'serie-d':
      return 'Brasileirão Série D'
    case 'serie-c':
      return 'Brasileirão Série C'
    case 'serie-b':
      return 'Brasileirão Série B'
    case 'serie-a':
      return 'Brasileirão Série A'
    case 'sul-americano':
      return `Campeonato nacional (${club.country})`
    case 'europa':
      return getEuropeanCareerClub(club.id)?.league ?? 'Liga europeia'
  }
}

export const freshSeasonStats = (season: number, club: CareerClubRef | null, tier: CareerTierId): CareerSeasonStats => ({
  season,
  clubId: club?.id ?? 'sem-clube',
  clubName: club?.name ?? 'Sem clube',
  tier: club?.tier ?? tier,
  matches: 0,
  starts: 0,
  goals: 0,
  assists: 0,
  cleanSheets: 0,
  ratingSum: 0,
  yellowCards: 0,
  redCards: 0,
  injuryWeeks: 0,
  trophies: [],
})

export const avgRating = (s: CareerSeasonStats | null): number => (s && s.matches > 0 ? s.ratingSum / s.matches : 0)

/** Totais da carreira (temporadas fechadas + a atual). */
export const careerTotals = (s: Pick<PlayerCareerState, 'history' | 'currentSeason'>) => {
  const all = s.currentSeason ? [...s.history, s.currentSeason] : s.history
  return all.reduce(
    (acc, x) => ({
      matches: acc.matches + x.matches,
      goals: acc.goals + x.goals,
      assists: acc.assists + x.assists,
      cleanSheets: acc.cleanSheets + x.cleanSheets,
      trophies: acc.trophies + x.trophies.length,
    }),
    { matches: 0, goals: 0, assists: 0, cleanSheets: 0, trophies: 0 },
  )
}

// ─── Efeitos genéricos ───────────────────────────────────────────────────────

/** Aplica `CareerEffects` sobre status, atributos, caixa, seguidores, potencial, lesão e bandeiras. */
export const applyEffects = (s: PlayerCareerState, fx: CareerEffects): PlayerCareerState => {
  const status = { ...s.status }
  for (const [k, v] of Object.entries(fx.status ?? {}) as [keyof CareerStatus, number][]) status[k] = clampStat(status[k] + v)
  const attributes = { ...s.attributes }
  for (const [k, v] of Object.entries(fx.attributes ?? {}) as [AttributeKey, number][]) attributes[k] = clampAttr(attributes[k] + v)
  let injury = s.injury
  if (fx.injuryWeeks && fx.injuryWeeks > 0) {
    const weeks = Math.max(fx.injuryWeeks, injury?.weeksLeft ?? 0)
    injury = { id: uid('lesao'), name: weeks >= 6 ? 'Lesão muscular grave' : weeks >= 3 ? 'Estiramento' : 'Pancada no tornozelo', weeksLeft: weeks, severity: weeks >= 6 ? 3 : weeks >= 3 ? 2 : 1 }
  }
  return {
    ...s,
    status,
    attributes,
    cash: Math.max(0, s.cash + (fx.cash ?? 0)),
    followers: Math.max(0, Math.round(s.followers + (fx.followers ?? 0))),
    potential: Math.min(99, Math.max(30, s.potential + (fx.potential ?? 0))),
    injury,
    flags: fx.flag && !s.flags.includes(fx.flag) ? [...s.flags, fx.flag] : s.flags,
  }
}

// ─── Treino ──────────────────────────────────────────────────────────────────

/** Distribui pontos de treino pelos pesos, com fator de idade, potencial e disciplina. */
export const trainAttributes = (
  s: PlayerCareerState,
  weights: Partial<Record<AttributeKey, number>>,
  gain: number,
): PlayerAttributes => {
  if (!s.profile) return s.attributes
  const ovr = careerOverall(s.profile.position, s.attributes)
  const factor = trainingAgeFactor(s.profile.age) * trainingPotentialFactor(ovr, s.potential) * (0.75 + s.status.disciplina / 200)
  const out = { ...s.attributes }
  for (const [k, w] of Object.entries(weights) as [AttributeKey, number][]) out[k] = clampAttr(out[k] + gain * w * factor * TRAINING_SCALE)
  return out
}

/** Evolução pela minutagem: quem joga aprende (pesos da posição). */
export const matchExperience = (s: PlayerCareerState, minutes: number): PlayerAttributes =>
  s.profile ? trainAttributes(s, CAREER_POSITION_WEIGHTS[s.profile.position], (minutes / 90) * 0.9) : s.attributes

/** Queda física anual depois dos 31. */
export const ageDecline = (attrs: PlayerAttributes, age: number): PlayerAttributes => {
  if (age < CAREER_DECLINE_AGE) return attrs
  const drop = 1 + (age - CAREER_DECLINE_AGE) * 0.6
  return {
    ...attrs,
    velocidade: clampAttr(attrs.velocidade - drop * 1.4),
    fisico: clampAttr(attrs.fisico - drop),
    reflexos: clampAttr(attrs.reflexos - drop * 0.5),
    drible: clampAttr(attrs.drible - drop * 0.4),
  }
}

// ─── Partida da semana ───────────────────────────────────────────────────────

const GOAL_RATE: Record<Position, number> = { GOL: 0, ZAG: 0.05, LAT: 0.05, VOL: 0.07, MEI: 0.22, PNT: 0.28, ATA: 0.45 }
const ASSIST_RATE: Record<Position, number> = { GOL: 0.005, ZAG: 0.03, LAT: 0.12, VOL: 0.08, MEI: 0.25, PNT: 0.2, ATA: 0.12 }
const DEFENSIVE: Position[] = ['GOL', 'ZAG', 'LAT']

/** Adversário da semana: clube do mesmo patamar, com chance de clássico quando existe rival. */
export const pickOpponent = (club: CareerClubRef): CareerClubRef => {
  if (club.tier === 'varzea') {
    const pool = varzeaOpponents(club.id)
    return varzeaClubRef(pick(pool))
  }
  if (club.tier === 'base') {
    const real = getRealClub(club.id)
    const pool = clubsForCareerTier('base').filter((c) => c.id !== club.id)
    const rival = real?.rivals.map((id) => getRealClub(id)).find((c) => c !== undefined)
    if (rival && chance(0.12)) return realClubRef(rival, 'base')
    return pick(pool)
  }
  const pool = clubsForCareerTier(club.tier).filter((c) => c.id !== club.id)
  if (club.kind === 'real') {
    const rivals = (getRealClub(club.id)?.rivals ?? []).map((id) => pool.find((c) => c.id === id)).filter((c): c is CareerClubRef => Boolean(c))
    if (rivals.length > 0 && chance(0.15)) return pick(rivals)
  }
  return pool.length > 0 ? pick(pool) : club
}

/** Chance de entrar em campo na semana, pelo papel, relação com o técnico e condição. */
export const minutesShare = (role: CareerRole, s: PlayerCareerState): number => {
  const base: Record<CareerRole, number> = { titular: 0.95, rodizio: 0.6, reserva: 0.3, promessa: 0.2, encostado: 0.03 }
  const coach = (s.status.relacaoTecnico - 50) / 250
  const cond = s.status.condicao < 40 ? -0.25 : 0
  const form = s.status.moral < 30 ? -0.1 : 0
  return Math.min(1, Math.max(0, base[role] + coach + cond + form))
}

export interface MatchResult {
  report: CareerMatchReport
  started: boolean
  cleanSheet: boolean
  yellow: boolean
  red: boolean
  injured: boolean
  won: boolean
}

/** Simula a partida da semana do ponto de vista do protagonista. */
export const simulateMatch = (s: PlayerCareerState, club: CareerClubRef, role: CareerRole): MatchResult | null => {
  if (!s.profile) return null
  const share = minutesShare(role, s)
  if (!chance(share)) return null
  const started = role === 'titular' || chance(share * 0.7)
  const minutes = started ? (chance(0.8) ? 90 : randInt(60, 85)) : randInt(10, 35)
  const opponent = pickOpponent(club)
  const home = chance(0.5)
  const ovr = careerOverall(s.profile.position, s.attributes)
  const [tMin, tMax] = getCareerTier(club.tier).overallRange
  const mid = (tMin + tMax) / 2
  const impact = ((ovr - mid) / 10) * (minutes / 90)
  const ours = clubStrength(club) + impact * 2
  const theirs = clubStrength(opponent)
  const lambdaFor = Math.max(0.3, 1.3 + (ours - theirs) * 0.06 + (home ? 0.2 : 0))
  const lambdaAgainst = Math.max(0.3, 1.2 + (theirs - ours) * 0.06 + (home ? 0 : 0.2))
  const goalsFor = Math.min(7, poisson(lambdaFor))
  const goalsAgainst = Math.min(7, poisson(lambdaAgainst))
  const pos = s.profile.position
  const quality = Math.max(0.4, 1 + (ovr - mid) / 25) * (0.85 + s.status.moral / 330)
  const goals = Math.min(goalsFor, poisson(GOAL_RATE[pos] * quality * (minutes / 90) * (0.6 + goalsFor * 0.25)))
  const assists = Math.min(Math.max(0, goalsFor - goals), poisson(ASSIST_RATE[pos] * quality * (minutes / 90) * (0.6 + goalsFor * 0.2)))
  const cleanSheet = goalsAgainst === 0 && DEFENSIVE.includes(pos) && minutes >= 60
  const condPenalty = s.status.condicao < 40 ? -0.5 : 0
  let rating = 6.2 + (ovr - mid) / 9 + randFloat(-0.9, 0.9) + goals * 0.8 + assists * 0.45 + condPenalty
  rating += goalsFor > goalsAgainst ? 0.3 : goalsFor < goalsAgainst ? -0.3 : 0
  if (cleanSheet) rating += pos === 'GOL' ? 0.7 : 0.4
  if (pos === 'GOL') rating -= Math.max(0, goalsAgainst - 1) * 0.35
  const discipline = s.status.disciplina
  const yellow = chance(0.12 + (60 - discipline) / 400)
  const red = chance(0.015 + (50 - discipline) / 1200)
  if (red) rating -= 1.2
  rating = Math.round(Math.min(10, Math.max(3, rating)) * 10) / 10
  const injured = chance((s.status.condicao < 40 ? 0.08 : 0.025) * (minutes / 90))
  const derby = club.kind === 'real' && opponent.kind === 'real' ? derbyName(club.id, opponent.id) : null
  const name = s.profile.nickname
  const highlight =
    goals >= 3
      ? `Hat-trick! ${name} leva a bola para casa.`
      : goals === 2
        ? `${name} marca duas vezes e sai aplaudido.`
        : goals === 1
          ? `${name} deixa o dele${derby ? ` no ${derby}` : ''}.`
          : red
            ? `${name} é expulso e desfalca o time.`
            : rating >= 7.5
              ? `${name} é eleito o melhor em campo.`
              : rating < 5.5
                ? `Noite para esquecer: ${name} é vaiado na saída.`
                : started
                  ? `${name} cumpre o papel em ${minutes} minutos.`
                  : `${name} entra no segundo tempo.`
  return {
    report: {
      id: uid('jogo'),
      season: s.season,
      week: s.week,
      competition: competitionName(club),
      opponent,
      home,
      goalsFor,
      goalsAgainst,
      minutes,
      rating,
      goals,
      assists,
      derbyName: derby,
      highlight,
    },
    started,
    cleanSheet,
    yellow,
    red,
    injured,
    won: goalsFor > goalsAgainst,
  }
}

// ─── Janela, propostas e contratos ───────────────────────────────────────────

/** Semanas de janela: começo da temporada e meio dela. */
export const isWindowWeek = (tier: CareerTierId, week: number): boolean => {
  const mid = Math.floor(getCareerTier(tier).weeksPerSeason / 2)
  return week <= 4 || (week >= mid && week < mid + 3)
}

const releaseClauseFor = (tier: CareerTierId, salary: number): number => {
  const mult = tier === 'europa' ? 60 : tier === 'serie-a' || tier === 'sul-americano' ? 48 : 30
  return Math.round((salary * mult) / 1000) * 1000
}

/** Contrato a partir de uma proposta aceita. */
export const contractFromOffer = (offer: CareerOffer, season: number, loanFrom: CareerClubRef | null): CareerContract => ({
  club: offer.club,
  role: offer.role,
  salary: offer.salary,
  startSeason: season,
  untilSeason: season + Math.max(1, offer.seasons) - 1,
  releaseClause: releaseClauseFor(offer.club.tier, offer.salary),
  signingBonus: offer.signingBonus,
  goalBonus: Math.round(offer.salary * 0.04),
  imageRights: offer.club.tier === 'europa' ? 70 : tierAtLeast(offer.club.tier, 'serie-b') ? 60 : 50,
  loanFrom,
})

/** Contrato de base depois de aprovado numa peneira. */
export const academyContract = (club: CareerClubRef, season: number): CareerContract => {
  const salary = referenceSalary('base', 'promessa')
  return {
    club: { ...club, tier: 'base' },
    role: 'promessa',
    salary,
    startSeason: season,
    untilSeason: season + 2,
    releaseClause: releaseClauseFor('base', salary) * 4,
    signingBonus: 0,
    goalBonus: 0,
    imageRights: 20,
    loanFrom: null,
  }
}

const roundMoney = (v: number): number => (v >= 10000 ? Math.round(v / 1000) * 1000 : Math.round(v / 50) * 50)

/** Monta uma proposta de um clube num patamar. */
export const buildOffer = (
  s: PlayerCareerState,
  club: CareerClubRef,
  opts: { loan?: boolean; withFee?: boolean; roleOverride?: CareerRole } = {},
): CareerOffer => {
  const age = s.profile?.age ?? 18
  const ovr = overallOf(s)
  const role = opts.roleOverride ?? expectedRole(club.tier, ovr, age)
  const agent = getCareerAgent(s.agentId)
  const influence = agent?.influence ?? 0
  const salary = roundMoney(referenceSalary(club.tier, role) * randFloat(0.85, 1.2) * (1 + influence * 0.3) * (1 + s.status.fama / 250))
  const seasons = opts.loan ? 1 : age >= 32 ? 1 : randInt(2, 4)
  const signingBonus = opts.loan ? 0 : roundMoney(salary * randFloat(0, 3) * (1 + influence))
  const contract = s.contract
  const fee =
    opts.withFee && contract && !opts.loan && contract.untilSeason > s.season ? roundMoney(contract.releaseClause * randFloat(0.4, 1)) : 0
  return {
    id: uid('proposta'),
    club,
    role,
    salary,
    seasons,
    signingBonus,
    transferFee: fee,
    loan: Boolean(opts.loan),
    expiresWeek: s.week + 4,
  }
}

const clubPool = (tier: CareerTierId, excludeId: string | null): CareerClubRef[] =>
  clubsForCareerTier(tier).filter((c) => c.id !== excludeId)

/**
 * Patamares que podem fazer proposta agora, pelo overall e pela fama. A Europa só olha
 * para quem já chegou na elite (Série A ou sul-americano) com nível de seleção.
 */
export const offerTiers = (s: PlayerCareerState): CareerTierId[] => {
  const ovr = overallOf(s)
  const age = s.profile?.age ?? 18
  const tier = s.tier
  const out: CareerTierId[] = []
  const push = (t: CareerTierId) => {
    if (!out.includes(t)) out.push(t)
  }
  switch (tier) {
    case 'varzea':
      if (age >= 18 && ovr >= 46) push('serie-d')
      if (age >= 18 && ovr >= 52) push('serie-c')
      break
    case 'base':
      if (ovr >= 50) push('serie-d')
      if (ovr >= 54) push('serie-c')
      if (ovr >= 59) push('serie-b')
      break
    default: {
      if (tier !== 'europa') push(tier)
      const t = getCareerTier(tier)
      if (t.next && ovr >= t.scoutedAtOverall - 2) push(t.next)
      if ((tier === 'serie-b' && ovr >= 64) || (tier === 'serie-a' && ovr >= 66)) push('sul-americano')
      if (tier === 'sul-americano' && ovr >= 66) push('serie-a')
      if (tier === 'europa') push('europa')
      if (tier === 'europa' && age >= 30) push('serie-a')
      if (!tierAtLeast(tier, 'serie-c') && ovr >= 58) push('serie-b')
      // Rebaixamento de patamar quando o nível caiu muito (veterano rodando o país).
      const [min] = t.overallRange
      if (ovr < min - 3 && tier !== 'serie-d') {
        const lower: Record<string, CareerTierId> = { 'serie-c': 'serie-d', 'serie-b': 'serie-c', 'serie-a': 'serie-b', 'sul-americano': 'serie-b', europa: 'serie-a' }
        const l = lower[tier]
        if (l) push(l)
      }
    }
  }
  return out
}

/** Gera `count` propostas variadas (clubes reais no Brasil/América do Sul, fictícios na Europa). */
export const generateOffers = (s: PlayerCareerState, count: number): CareerOffer[] => {
  const tiers = offerTiers(s)
  if (tiers.length === 0 || count <= 0) return []
  const current = currentClubOf(s)
  const taken = new Set(s.offers.map((o) => o.club.id))
  const out: CareerOffer[] = []
  for (let i = 0; i < count * 3 && out.length < count; i++) {
    // Patamar mais alto tem um pouco mais de peso: o empresário vende o sonho.
    const tier = i % 2 === 0 ? (tiers[tiers.length - 1] ?? s.tier) : pick(tiers)
    const pool = clubPool(tier, current?.id ?? null).filter((c) => !taken.has(c.id))
    if (pool.length === 0) continue
    const club = pick(pool)
    taken.add(club.id)
    out.push(buildOffer(s, club, { withFee: true }))
  }
  return out
}

/** Propostas de empréstimo (patamar igual ou um abaixo, como titular). */
export const generateLoanOffers = (s: PlayerCareerState, count: number): CareerOffer[] => {
  const current = currentClubOf(s)
  if (!current || current.tier === 'varzea') return []
  const lower: Record<CareerTierId, CareerTierId> = {
    varzea: 'varzea',
    base: 'serie-d',
    'serie-d': 'serie-d',
    'serie-c': 'serie-d',
    'serie-b': 'serie-c',
    'serie-a': 'serie-b',
    'sul-americano': 'serie-b',
    europa: 'serie-a',
  }
  const pool = clubPool(lower[current.tier], current.id)
  const out: CareerOffer[] = []
  for (let i = 0; i < count && pool.length > 0; i++) {
    const idx = randInt(0, pool.length - 1)
    const club = pool.splice(idx, 1)[0]
    if (club) out.push(buildOffer(s, club, { loan: true, roleOverride: 'titular' }))
  }
  return out
}

/** Proposta de subir para o profissional do próprio clube (garoto da base). */
export const promotionOffer = (s: PlayerCareerState): CareerOffer | null => {
  const club = s.contract?.club
  if (!club || club.kind !== 'real' || s.tier !== 'base') return null
  const real = getRealClub(club.id)
  if (!real) return null
  const pro = realClubRef(real)
  const ovr = overallOf(s)
  const [min] = getCareerTier(pro.tier).overallRange
  const role: CareerRole = ovr >= min + 4 ? expectedRole(pro.tier, ovr, s.profile?.age ?? 18) : 'promessa'
  return { ...buildOffer(s, pro, { roleOverride: role }), transferFee: 0, signingBonus: roundMoney(referenceSalary(pro.tier, role) * 2) }
}

/** Europa: clube fictício por prestígio próximo do nível do atleta. */
export const europeanOfferClub = (ovr: number): CareerClubRef => {
  const fit = EUROPEAN_CAREER_CLUBS.filter((c) => Math.abs(c.prestige - ovr) <= 10)
  return europeanClubRef(pick(fit.length > 0 ? fit : EUROPEAN_CAREER_CLUBS))
}

// ─── Seleção ─────────────────────────────────────────────────────────────────

/** Nível mais alto de seleção para o qual o atleta está elegível agora. */
export const eligibleNationalCall = (s: PlayerCareerState): NationalTeamCallDef | null => {
  if (!s.profile) return null
  const ovr = overallOf(s)
  const avg = avgRating(s.currentSeason)
  const matches = s.currentSeason?.matches ?? 0
  const calls = [...NATIONAL_TEAM_CALLS].reverse()
  for (const c of calls) {
    if (s.profile.age > c.maxAge) continue
    if (ovr < c.minOverall || s.status.fama < c.minFame) continue
    if (matches >= 4 && avg < c.minAvgRating) continue
    if (!tierAtLeast(s.tier, c.minTier)) continue
    return c
  }
  return null
}

export const nationalLevelIndex = (level: PlayerCareerState['nationalTeam']['level']): number =>
  level ? NATIONAL_TEAM_ORDER.indexOf(level) : -1

// ─── Marcos ──────────────────────────────────────────────────────────────────

/** Marcos da carreira já alcançados (ids de `CAREER_MILESTONES`). */
export const reachedMilestones = (s: PlayerCareerState): string[] => {
  const totals = careerTotals(s)
  const tierIdx = getCareerTier(s.tier).index
  const playedTiers = new Set([...s.history.map((h) => h.tier), s.tier])
  return CAREER_MILESTONES.filter((m) => {
    switch (m.metric) {
      case 'goals':
        return totals.goals >= m.target
      case 'matches':
        return totals.matches >= m.target
      case 'tier':
        if (m.target === 5) return playedTiers.has('serie-a')
        if (m.target === 7) return playedTiers.has('europa')
        return tierIdx >= m.target || [...playedTiers].some((t) => getCareerTier(t).index >= m.target)
      case 'fama':
        return s.status.fama >= m.target
      case 'cash':
        return s.cash >= m.target
      case 'followers':
        return s.followers >= m.target
      case 'national-caps':
        return s.nationalTeam.caps >= m.target
      case 'national-level':
        return nationalLevelIndex(s.nationalTeam.level) >= m.target
      case 'trophies':
        return totals.trophies >= m.target
    }
    return false
  }).map((m) => m.id)
}

/** Chance de título na temporada: força do clube no patamar, nota média e sorte. */
export const titleChance = (club: CareerClubRef, avg: number): number => {
  const [min, max] = getCareerTier(club.tier).overallRange
  const rel = (clubStrength(club) - min) / Math.max(1, max - min)
  return Math.min(0.4, Math.max(0.02, 0.03 + rel * 0.12 + Math.max(0, avg - 6.6) * 0.12))
}
