import { getUltrasRank, getLeaderStyle, ULTRAS_MILESTONES, ULTRAS_WINGS, getUltrasWing, findStadiumSector, getSectorType, stadiumFor } from '../data/ultras'
import { getRealClub } from '../data/realClubs'
import type { RealClub } from '../types/clubs'
import type {
  UltrasEffects,
  UltrasMilestoneMetric,
  UltrasRankId,
  UltrasSeasonRecord,
  UltrasState,
  UltrasStatus,
  UltrasWingState,
} from '../types/ultras'
import { poisson } from './random'

/** Ações por semana, ao mesmo tempo limite de energia: tudo que a engine e a UI repetem. */
export const WEEKLY_ENERGY_RECOVERY = 40
/** Fração do custo da caravana que a organizada banca (o resto sai do bolso de quem viaja). */
export const CARAVAN_SUBSIDY = 0.25

export const clampStat = (n: number): number => Math.max(0, Math.min(100, Math.round(n * 10) / 10))

/** Relação de atributos legível usada nas UIs. */
export const STATUS_LABELS: Record<keyof UltrasStatus, string> = {
  energia: 'Energia',
  respeito: 'Respeito',
  festa: 'Fama de festa',
  organizacao: 'Organização',
  unidade: 'Unidade',
  relacaoDiretoria: 'Diretoria',
  relacaoAutoridades: 'Autoridades',
  imagemPublica: 'Imagem pública',
  calor: 'Calor (fiscalização)',
}

export const seasonYear = (season: number): number => 2025 + season

/** Soma efeitos nos medidores (limita 0–100). `heatFactor` escala só o calor positivo. */
export const applyStatusDelta = (status: UltrasStatus, delta: Partial<UltrasStatus> | undefined, heatFactor = 1): UltrasStatus => {
  if (!delta) return status
  const out = { ...status }
  for (const key of Object.keys(delta) as (keyof UltrasStatus)[]) {
    const v = delta[key]
    if (typeof v !== 'number' || !Number.isFinite(v)) continue
    const scaled = key === 'calor' && v > 0 ? v * heatFactor : v
    out[key] = clampStat(out[key] + scaled)
  }
  return out
}

/** Aplica um conjunto de efeitos ao estado (dinheiro, membros, material, rival, humor das alas, flag). */
export const applyUltrasEffects = (s: UltrasState, fx: UltrasEffects | undefined, heatFactor = 1): UltrasState => {
  if (!fx) return s
  let next: UltrasState = { ...s, status: applyStatusDelta(s.status, fx.status, heatFactor) }
  if (fx.cash) next = { ...next, cash: Math.round(next.cash + fx.cash) }
  if (fx.members) next = { ...next, members: Math.max(0, Math.round(next.members + fx.members)) }
  if (fx.materials) {
    const stock = next.materials.map((m) => ({ ...m }))
    for (const [id, qty] of Object.entries(fx.materials)) {
      const found = stock.find((m) => m.materialId === id)
      if (found) found.quantity = Math.max(0, found.quantity + qty)
      else if (qty > 0) stock.push({ materialId: id, quantity: qty, usesLeft: 0 })
    }
    next = { ...next, materials: stock.filter((m) => m.quantity > 0) }
  }
  if (fx.rivalTension && next.rivals.length > 0) {
    next = { ...next, rivals: next.rivals.map((r, i) => (i === 0 ? { ...r, tension: clampStat(r.tension + (fx.rivalTension ?? 0)) } : r)) }
  }
  if (fx.wingMood) {
    next = { ...next, wings: next.wings.map((w) => ({ ...w, mood: clampStat(w.mood + (fx.wingMood ?? 0)) })) }
  }
  if (fx.flag && !next.flags.includes(fx.flag)) next = { ...next, flags: [...next.flags, fx.flag] }
  return next
}

// ─── Economia semanal ──────────────────────────────────────────────────────

/** Despesa fixa por semana: sede, aluguel e contas, crescendo com o patamar. */
export const weeklyExpenses = (rank: UltrasRankId, wings: readonly UltrasWingState[], members = 0): number => {
  const r = getUltrasRank(rank).index
  // Custo por associado (camisas, sede, segurança de evento) cresce com o patamar: evita caixa infinito nas fases altas.
  // Proporcional à mensalidade do patamar: ~50% do que cada associado rende (sobra margem pequena com organização média).
  const perMember = members * (getUltrasRank(rank).monthlyFee / 4) * 0.5
  return Math.round(40 + r * r * 160 + perMember + wings.reduce((sum, w) => sum + 15 * w.level, 0))
}

/** Arrecadação semanal: mensalidades pagas (organização alta = menos calote) + renda das alas. */
export const weeklyIncome = (s: UltrasState): number => {
  if (!s.leader) return 0
  const rank = getUltrasRank(s.rank)
  const style = getLeaderStyle(s.leader.style)
  const paying = 0.4 + s.status.organizacao / 200
  const fees = ((s.members * rank.monthlyFee) / 4) * paying * style.incomeFactor
  const wings = s.wings.reduce((sum, w) => sum + getUltrasWing(w.id).incomePerLevel * w.level, 0)
  return Math.round(fees + wings)
}

/** Membros novos na semana (recrutamento orgânico + alas), com ruído de ±. */
export const weeklyRecruits = (s: UltrasState): number => {
  if (!s.leader) return 0
  const style = getLeaderStyle(s.leader.style)
  const appeal = (s.status.respeito + s.status.festa + s.status.imagemPublica) / 300
  const organic = Math.max(0.5, s.members * 0.006) * (0.4 + appeal)
  const wings = s.wings.reduce((sum, w) => sum + getUltrasWing(w.id).recruitPerLevel * w.level, 0)
  const raw = (organic + wings) * style.recruitFactor
  const churn = s.status.unidade < 30 ? s.members * 0.012 : s.status.unidade < 50 ? s.members * 0.003 : 0
  return Math.round(raw - churn)
}

/** Bônus semanal dos medidores vindos das alas ativas (já proporcional ao humor). */
export const weeklyWingStatus = (wings: readonly UltrasWingState[]): Partial<UltrasStatus> => {
  const out: Partial<UltrasStatus> = {}
  for (const w of wings) {
    const def = getUltrasWing(w.id)
    const moodFactor = w.mood >= 50 ? 1 : w.mood >= 25 ? 0.5 : 0
    for (const key of Object.keys(def.weeklyBonusPerLevel) as (keyof UltrasStatus)[]) {
      out[key] = (out[key] ?? 0) + (def.weeklyBonusPerLevel[key] ?? 0) * w.level * moodFactor
    }
  }
  return out
}

// ─── Jogo ──────────────────────────────────────────────────────────────────

export interface SimulatedMatch {
  goalsFor: number
  goalsAgainst: number
}

/** Simula o placar pela força dos clubes (prestígio), mando de campo e o empurrão da festa. */
export const simulateUltrasMatch = (club: RealClub, opponent: RealClub, home: boolean, festaPush: number): SimulatedMatch => {
  const diff = (club.prestige - opponent.prestige) / 55
  const homeEdge = home ? 0.3 : -0.1
  const push = Math.min(0.12, Math.max(0, festaPush) / 100 * 0.12)
  const lambdaFor = Math.max(0.35, 1.2 + diff * 0.6 + homeEdge * 0.5 + push)
  const lambdaAgainst = Math.max(0.3, 1.05 - diff * 0.6 - homeEdge * 0.4)
  return { goalsFor: Math.min(7, poisson(lambdaFor)), goalsAgainst: Math.min(7, poisson(lambdaAgainst)) }
}

/** Público do jogo em casa: depende do prestígio, do tamanho do estádio e do resultado recente. */
export const matchAttendance = (club: RealClub, importance: 1 | 2): number => {
  const fill = Math.min(0.97, 0.38 + club.prestige / 180 + (importance === 2 ? 0.18 : 0))
  return Math.round((club.capacity * fill) / 10) * 10
}

/** Membros presentes num jogo em casa: limitado pelo setor e pela mobilização (unidade e energia). */
export const homeAttendanceOfGroup = (s: UltrasState): number => {
  const sector = findStadiumSector(s.sectorId)
  if (!sector) return 0
  const rate = 0.45 + (s.status.unidade / 100) * 0.35
  return Math.min(sector.capacity, Math.round(s.members * rate))
}

export const sectorVisibility = (s: UltrasState): number => {
  const sector = findStadiumSector(s.sectorId)
  return sector ? getSectorType(sector.typeId).visibility : 0.3
}

export const sectorFestaPerMatch = (s: UltrasState): number => {
  const sector = findStadiumSector(s.sectorId)
  return sector ? getSectorType(sector.typeId).festaPerMatch : 0
}

export const pointsFor = (goalsFor: number, goalsAgainst: number): number => (goalsFor > goalsAgainst ? 3 : goalsFor === goalsAgainst ? 1 : 0)

// ─── Marcos e temporada ────────────────────────────────────────────────────

export const milestoneValue = (s: UltrasState, metric: UltrasMilestoneMetric): number => {
  switch (metric) {
    case 'members':
      return s.members
    case 'respeito':
      return s.status.respeito
    case 'festa':
      return s.status.festa
    case 'rank':
      return getUltrasRank(s.rank).index
    case 'caravans':
      return s.totals.caravans
    case 'caravanKm':
      return s.totals.caravanKm
    case 'festas':
      return s.totals.festas
    case 'derbyFestas':
      return s.totals.derbyFestas
    case 'seasons':
      return s.history.length
    case 'wings':
      return s.wings.length
    case 'cleanSeasons':
      return s.totals.cleanSeasons
    case 'socialActions':
      return s.totals.socialActions
  }
}

/** Marcos que a organizada passou a ter agora (ids novos, ainda não gravados). */
export const reachedUltrasMilestones = (s: UltrasState): string[] =>
  ULTRAS_MILESTONES.filter((m) => !s.milestones.includes(m.id) && milestoneValue(s, m.metric) >= m.target).map((m) => m.id)

export const freshSeasonRecord = (s: Pick<UltrasState, 'season' | 'rank' | 'members'>, clubId: string): UltrasSeasonRecord => ({
  season: s.season,
  clubId,
  rank: s.rank,
  membersEnd: s.members,
  homeMatches: 0,
  awayMatches: 0,
  caravans: 0,
  caravanKm: 0,
  festas: 0,
  bestFestaScore: 0,
  sanctions: 0,
  teamCampaign: 'Temporada em andamento',
})

export const campaignText = (points: number, games: number): string => {
  if (games === 0) return 'Sem jogos disputados'
  const rate = Math.round((points / (games * 3)) * 100)
  const label = rate >= 70 ? 'Campanha de título' : rate >= 55 ? 'Campanha de classificação' : rate >= 40 ? 'Meio de tabela' : 'Luta contra o rebaixamento'
  return `${label}: ${points} pontos em ${games} jogos (${rate}%)`
}

export const clubOf = (s: UltrasState): RealClub | undefined => getRealClub(s.group?.clubId)

export const stadiumOf = (s: UltrasState) => (s.group ? stadiumFor(s.group.clubId) : null)

/** Humor de uma ala nova: começa neutro e sobe com o nível de sucesso. */
export const NEW_WING_MOOD = 65

export const WING_IDS = ULTRAS_WINGS.map((w) => w.id)
