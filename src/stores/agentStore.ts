import { normalizeTraits, PERSONALITIES, updateForm } from '../lib/football'
import { OPERATION_NAMES } from '../data/president/schemes'
import { fieldValue, type NegotiationStatus } from '../lib/negotiation'
import { arrayOr, at, finiteOr, intInRange, mergeNumbers, recordOr } from '../lib/safe'
import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import { getActionById } from '../data/agent/actions'
import { businessUpgradeCost, getBusiness } from '../data/agent/businesses'
import { getItem } from '../data/agent/items'
import {
  fillTemplate,
  PROMOTION_HEADLINES,
  RANDOM_EVENTS,
  RANK_UP_HEADLINES,
  SALE_HEADLINES,
  SIGNING_HEADLINES,
  SUSPENSION_HEADLINES,
} from '../data/agent/news'
import { createStartingScouted, playerMarketSalary, playerMarketValue } from '../data/agent/players'
import {
  frontClubFor,
  isRealClubName,
  migrateLegacyClubName,
  pickBuyerClub,
  scoutForRegion,
  takenRealIds,
} from '../data/agent/realMarket'
import {
  AGENT_STARTING_ATTRIBUTES,
  AGENT_STARTING_RESOURCES,
  ATTRIBUTE_MAX,
  ATTRIBUTE_TRAINING_ENERGY,
  attributeTrainingCost,
  getAgentRank,
  RANK_SCALE,
} from '../data/agent/ranks'
import { REGIONS, getNextRegion, getRegion } from '../data/agent/regions'
import { getStaff } from '../data/agent/staff'
import {
  actionSuccessChance,
  BASE_RISK_DECAY_PER_MIN,
  businessPerMinute,
  effectiveAttributes,
  effectiveMaxEnergy,
  ENERGY_REGEN_PER_SECOND,
  lawyerCost,
  MANUAL_LAUNDER_FEE,
  MANUAL_LAUNDER_RISK,
  MAX_NEWS,
  MAX_OFFLINE_SECONDS,
  MAX_SCOUTED,
  PF_RAID_CHANCE_PER_MIN,
  PF_RAID_COOLDOWN_SECONDS,
  PF_RAID_RISK,
  PF_RAID_SEIZE,
  riskReduction,
  rosterIncomePerMin,
  rosterLimit,
  saleOffer,
  scoutBonusFor,
  staffTotals,
  suspensionSeconds,
  transferUpInfo,
  WINDOW_CYCLE_SECONDS,
  WINDOW_OPEN_SECONDS,
  windowStatus,
} from '../lib/agentEngine'
import { clamp, formatMoney } from '../lib/format'
import { chance, pick, randInt, uid, weightedPick } from '../lib/random'
import { sanitizeTextOr } from '../utils/saveSecurity'
import type {
  ActionResult,
  AgentOffer,
  AgentAttributeKey,
  AgentAttributes,
  AgentPlayer,
  AgentProfile,
  AgentResources,
  AgentStats,
  NewsItem,
  NewsTone,
  ScoutedPlayer,
} from '../types/agent'

export interface OpResult {
  ok: boolean
  message: string
}

export interface AgentPersistedState {
  profile: AgentProfile | null
  resources: AgentResources
  attributes: AgentAttributes
  roster: AgentPlayer[]
  scouted: ScoutedPlayer[]
  businesses: Record<string, number>
  items: string[]
  staff: string[]
  cooldowns: Record<string, number>
  news: NewsItem[]
  suspendedUntil: number | null
  /** A PF só pode voltar a fazer operação depois deste horário (ms). */
  raidCooldownUntil: number
  lastTick: number
  cycleAnchor: number
  seasonIndex: number
  nextEventAt: number
  windowSalesCycle: number
  windowSalesCount: number
  /** Clubes que não aceitam negociar sobre um atleta até o horário indicado (ms). */
  talksBlocked: Record<string, number>
  /** Propostas de clubes pelos atletas da carteira. */
  offers: AgentOffer[]
  stats: AgentStats
}

interface AgentState extends AgentPersistedState {
  lastResult: ActionResult | null
  startCareer: (agentName: string, agencyName: string) => void
  resetCareer: () => void
  hydrateAgent: (data: AgentPersistedState) => void
  tick: (now: number) => void
  performAction: (actionId: string) => OpResult
  clearResult: () => void
  trainAttribute: (key: AgentAttributeKey) => OpResult
  signPlayer: (playerId: string, share: number) => OpResult
  dismissScouted: (playerId: string) => void
  trainPlayer: (playerId: string) => OpResult
  /** Resultado de um jogo assistido do atleta: nota mexe em forma, moral e hype. */
  applyWatchedMatch: (playerId: string, rating: number, goals: number, assists: number, won: boolean) => OpResult
  startTalks: (playerId: string) => OpResult
  applyContract: (playerId: string, values: Record<string, number>) => OpResult
  negotiationFailed: (playerId: string, status: NegotiationStatus) => void
  addOffer: (offer: AgentOffer) => void
  acceptOffer: (offerId: string, sale?: Record<string, number>, contract?: Record<string, number>) => OpResult
  rejectOffer: (offerId: string) => OpResult
  /** Remove o atleta da carteira numa venda para o seu próprio clube (modo Cartola) e paga a parte da agência. */
  completeCrossSale: (playerId: string, fee: number, clubName: string) => OpResult
  sellPlayer: (playerId: string, underTable: boolean) => OpResult
  transferUp: (playerId: string) => OpResult
  releasePlayer: (playerId: string) => OpResult
  upgradeBusiness: (businessId: string) => OpResult
  buyItem: (itemId: string) => OpResult
  hireStaff: (staffId: string) => OpResult
  fireStaff: (staffId: string) => OpResult
  launderManually: () => OpResult
  /** Lavagem manual por maço: arrasta para uma empresa de fachada (taxa dela, risco por concentração) ou para a mala do doleiro. */
  launderBundle: (targetId: string) => OpResult & { risk?: number }
  /** Carga recente por destino (não salva): concentração demais numa empresa chama a atenção. */
  launderLoads: Record<string, { amount: number; at: number }>
  payLawyers: () => OpResult
}

const emptyStats = (): AgentStats => ({
  actionsDone: 0,
  actionsFailed: 0,
  totalEarnedClean: 0,
  totalEarnedDirty: 0,
  totalLaundered: 0,
  playersSigned: 0,
  playersSold: 0,
  biggestSale: 0,
  windowSales: 0,
  suspensions: 0,
  raids: 0,
})

const freshState = (now: number): AgentPersistedState => ({
  profile: null,
  resources: { ...AGENT_STARTING_RESOURCES },
  attributes: { ...AGENT_STARTING_ATTRIBUTES },
  roster: [],
  scouted: [],
  businesses: {},
  items: [],
  staff: [],
  cooldowns: {},
  news: [],
  suspendedUntil: null,
  raidCooldownUntil: 0,
  lastTick: now,
  cycleAnchor: now,
  seasonIndex: 0,
  nextEventAt: now + 60000,
  windowSalesCycle: -1,
  windowSalesCount: 0,
  talksBlocked: {},
  offers: [],
  stats: emptyStats(),
})

export const AGENT_DEFAULTS: AgentPersistedState = freshState(0)

/** Atleta salvo só é aceito se tiver região conhecida (entradas corrompidas são descartadas, nunca derrubam o carregamento). */
const validPlayer = (pl: unknown): pl is AgentPlayer =>
  typeof pl === 'object' && pl !== null && REGIONS.some((r) => r.id === (pl as { region?: unknown }).region)

/** Normaliza um estado salvo (versão antiga, editado ou corrompido) para valores sempre válidos. */
export const sanitizeAgent = (raw: unknown): AgentPersistedState => {
  const now = Date.now()
  const base = freshState(now)
  const data = recordOr<unknown>(raw) as Partial<AgentPersistedState>
  if (!data.profile) return base
  const businesses: Record<string, number> = {}
  for (const [id, level] of Object.entries(recordOr<unknown>(data.businesses))) {
    const def = getBusiness(id)
    if (def) businesses[id] = intInRange(level, 0, def.maxLevel, 0)
  }
  const attributes = mergeNumbers(base.attributes, data.attributes)
  for (const key of Object.keys(attributes) as AgentAttributeKey[]) {
    attributes[key] = intInRange(attributes[key], 1, ATTRIBUTE_MAX, base.attributes[key])
  }
  const resources = mergeNumbers(base.resources, data.resources)
  resources.risk = Math.min(100, Math.max(0, resources.risk))
  resources.energy = Math.max(0, resources.energy)
  const rawProfile = recordOr<unknown>(data.profile)
  return {
    ...base,
    ...data,
    profile: {
      agentName: sanitizeTextOr(rawProfile.agentName, 'Empresário', 32),
      agencyName: sanitizeTextOr(rawProfile.agencyName, 'Agência sem nome', 40),
      startedAt: typeof rawProfile.startedAt === 'number' && Number.isFinite(rawProfile.startedAt) ? rawProfile.startedAt : now,
    },
    resources,
    attributes,
    businesses,
    roster: arrayOr<AgentPlayer>(data.roster).filter(validPlayer).map((pl) =>
      normalizeTraits({ ...pl, club: migrateLegacyClubName(String(pl.club ?? '')) }, playerMarketValue(pl)),
    ),
    scouted: Array.isArray(data.scouted)
      ? arrayOr<ScoutedPlayer>(data.scouted).filter((sp) => sp && validPlayer(sp.player)).map((sp) => ({
          ...sp,
          player: normalizeTraits(
            { ...sp.player, club: migrateLegacyClubName(String(sp.player.club ?? '')) },
            playerMarketValue(sp.player),
          ),
        }))
      : createStartingScouted(now),
    items: arrayOr<string>(data.items).filter((id) => getItem(id) !== undefined),
    staff: arrayOr<string>(data.staff).filter((id) => getStaff(id) !== undefined),
    cooldowns: recordOr(data.cooldowns),
    news: arrayOr(data.news),
    stats: mergeNumbers(base.stats, data.stats),
    suspendedUntil: typeof data.suspendedUntil === 'number' && Number.isFinite(data.suspendedUntil) ? data.suspendedUntil : null,
    raidCooldownUntil: finiteOr(data.raidCooldownUntil, 0),
    lastTick: finiteOr(data.lastTick, now) || now,
    cycleAnchor: finiteOr(data.cycleAnchor, now) || now,
    seasonIndex: intInRange(data.seasonIndex, 0, 1e7, 0),
    nextEventAt: finiteOr(data.nextEventAt, now + 60000),
    windowSalesCycle: finiteOr(data.windowSalesCycle, -1),
    windowSalesCount: intInRange(data.windowSalesCount, 0, 1000, 0),
    talksBlocked: recordOr(data.talksBlocked),
    offers: arrayOr<AgentOffer>(data.offers).filter((o) => o && REGIONS.some((r) => r.id === o.region)).map((o) => ({ ...o, club: migrateLegacyClubName(String(o.club ?? '')) })),
  }
}

const makeNews = (headline: string, tone: NewsTone, at: number): NewsItem => ({ id: uid('news'), at, headline, tone })

const pushNews = (list: NewsItem[], items: NewsItem[]): NewsItem[] => [...items.reverse(), ...list].slice(0, MAX_NEWS)

const fail = (message: string): OpResult => ({ ok: false, message })

/** Aplica ganho de prestígio e gera notícia de nova patente quando muda. */
const withPrestige = (state: AgentPersistedState, delta: number, now: number): { prestige: number; news: NewsItem[] } => {
  const before = getAgentRank(state.resources.prestige)
  const prestige = Math.max(0, state.resources.prestige + delta)
  const after = getAgentRank(prestige)
  const news: NewsItem[] = []
  if (after.index > before.index && state.profile) {
    news.push(makeNews(fillTemplate(pick(RANK_UP_HEADLINES), { agent: state.profile.agentName, rank: after.name }), 'good', now))
  }
  return { prestige, news }
}

/** Evolui um atleta com XP de treino, respeitando o potencial. */
const applyXp = (player: AgentPlayer, xp: number): { player: AgentPlayer; levels: number } => {
  let trainingXp = player.trainingXp + xp
  let overall = player.overall
  let levels = 0
  while (trainingXp >= 100 && overall < player.potential) {
    trainingXp -= 100
    overall += 1
    levels += 1
  }
  if (overall >= player.potential) trainingXp = Math.min(trainingXp, 99)
  return { player: { ...player, trainingXp, overall }, levels }
}

export const useAgentStore = create<AgentState>()(
  persist(
    (set, get) => ({
      ...freshState(Date.now()),
      lastResult: null,

      startCareer: (agentName, agencyName) => {
        const now = Date.now()
        const profile: AgentProfile = {
          agentName: sanitizeTextOr(agentName, 'Empresário', 32),
          agencyName: sanitizeTextOr(agencyName, 'Agência sem nome', 40),
          startedAt: now,
        }
        set({
          ...freshState(now),
          profile,
          scouted: createStartingScouted(now),
          news: [makeNews(`${profile.agencyName} abre as portas numa sala alugada em cima de uma padaria.`, 'neutral', now)],
          lastResult: null,
        })
      },

      resetCareer: () => set({ ...freshState(Date.now()), lastResult: null }),

      hydrateAgent: (data) => set({ ...sanitizeAgent(data), lastResult: null }),

      tick: (now) => {
        const s = get()
        if (!s.profile) return
        const dt = clamp((now - s.lastTick) / 1000, 0, MAX_OFFLINE_SECONDS)
        if (dt <= 0) return
        const minutes = dt / 60
        const news: NewsItem[] = []
        const vars = { agent: s.profile.agentName, agency: s.profile.agencyName }

        const res = { ...s.resources }
        let staff = [...s.staff]
        const stats = { ...s.stats }
        const attrs = effectiveAttributes(s.attributes, s.items, staff)
        const maxEnergy = effectiveMaxEnergy(res, s.items)

        // Energia
        res.energy = Math.min(maxEnergy, res.energy + dt * ENERGY_REGEN_PER_SECOND)

        // Salários da equipe (demite o mais caro se o caixa não cobre)
        let payroll = staffTotals(staff).salaryPerMin * minutes
        while (payroll > res.cleanCash && staff.length > 0) {
          const priciest = [...staff].sort((a, b) => (getStaff(b)?.salaryPerMin ?? 0) - (getStaff(a)?.salaryPerMin ?? 0))[0]
          if (!priciest) break
          staff = staff.filter((id) => id !== priciest)
          news.push(makeNews(`${getStaff(priciest)?.name ?? 'Funcionário'} pediu demissão por salário atrasado.`, 'bad', now))
          payroll = staffTotals(staff).salaryPerMin * minutes
        }
        res.cleanCash -= payroll
        const totals = staffTotals(staff)

        // Empresas: lavagem e renda passiva
        const biz = businessPerMinute(s.businesses, totals.launderBonus)
        const processed = Math.min(res.dirtyCash, biz.launder * minutes)
        res.dirtyCash -= processed
        const launderedClean = processed * (1 - biz.fee)
        res.cleanCash += launderedClean + biz.income * minutes
        stats.totalLaundered += launderedClean

        // Renda da carteira
        res.cleanCash += rosterIncomePerMin(s.roster) * minutes

        // Decaimento do risco (não cai durante suspensão)
        if (!s.suspendedUntil) {
          res.risk = Math.max(
            0,
            res.risk - (BASE_RISK_DECAY_PER_MIN + totals.riskDecayPerMin + biz.riskReductionPerMin) * minutes,
          )
        }

        // Atletas: hype, moral e evolução natural dos jovens
        let roster = s.roster.map((p) => {
          const hypeDecay = p.personality === 'vaidoso' ? 0.5 : 1
          const swing = p.personality === 'baladeiro' ? (Math.random() - 0.5) * 3 * Math.min(1, minutes) : 0
          let player: AgentPlayer = {
            ...p,
            hype: Math.max(0, p.hype - minutes * hypeDecay),
            morale: clamp(p.morale + (70 - p.morale) * Math.min(1, 0.02 * minutes) + biz.morale * minutes + swing, 0, 100),
          }
          if (player.age < 24) {
            const result = applyXp(player, (0.6 + player.morale / 200) * minutes * (24 - player.age) * 0.6)
            if (result.levels > 0 && chance(0.5)) {
              news.push(makeNews(fillTemplate(pick(PROMOTION_HEADLINES), { player: player.nickname }), 'good', now))
            }
            player = result.player
          }
          return player
        })

        // Temporadas: idade, contratos e declínio
        const ws = windowStatus(now, s.cycleAnchor)
        let seasonIndex = s.seasonIndex
        const newOffers: AgentOffer[] = []
        while (seasonIndex < ws.cycleIndex) {
          seasonIndex += 1
          const windowEnds = s.cycleAnchor + (seasonIndex * WINDOW_CYCLE_SECONDS + WINDOW_OPEN_SECONDS) * 1000
          const kept: AgentPlayer[] = []
          for (const p of roster) {
            // Forma do trimestre: moral, personalidade e sorte nas rodadas que ele jogou
            const quarterRating = 4.5 + p.morale / 40 + (Math.random() - 0.5) * 3 + (p.personality === 'profissional' ? 0.4 : 0)
            const aged: AgentPlayer = {
              ...p,
              age: p.age + 0.25,
              contractYears: p.contractYears - 0.25,
              form: updateForm(p.form, quarterRating),
            }
            if (aged.form >= 8 && p.form < 8)
              news.push(makeNews(`${p.nickname} vive fase artilheira no ${p.club}. O telefone da agência não para.`, 'good', now))
            if (aged.form < 4.5 && p.form >= 4.5)
              news.push(makeNews(`${p.nickname} vira alvo de vaia no ${p.club}. "Fase", diz a assessoria.`, 'bad', now))
            if (aged.age >= 31 && chance(0.3)) aged.overall = Math.max(35, aged.overall - randInt(1, 2))
            if (aged.contractYears === 1) {
              news.push(
                makeNews(`Contrato de ${p.nickname} entra no último ano. Renove antes que outra agência leve.`, 'bad', now),
              )
            }
            if (aged.contractYears <= 0) {
              news.push(makeNews(`${p.nickname} ficou sem contrato e assinou com outra agência.`, 'bad', now))
              continue
            }
            kept.push(aged)
          }
          roster = kept
          // Janela abrindo: clubes mandam propostas pelos destaques da carteira.
          if (windowEnds > now) {
            for (const p of roster) {
              if (newOffers.some((o) => o.playerId === p.id)) continue
              const interest = 0.3 + p.hype / 220 + (p.form - 6.5) * 0.08 + (p.potential - p.overall) / 120
              if (!chance(clamp(interest, 0.05, 0.85))) continue
              const next = getNextRegion(p.region)
              const region = next && p.overall >= next.minOverall - 2 && chance(0.5) ? next.id : p.region
              const club = pickBuyerClub(region, p.club)
              const fee = Math.round((playerMarketValue({ ...p, region }) * (0.8 + Math.random() * 0.5)) / 100) * 100
              if (fee >= p.clauses.releaseClause && p.clauses.releaseClause > 0) {
                const share = Math.round((p.clauses.releaseClause * p.ownership) / 100)
                res.cleanCash += share
                roster = roster.map((x) =>
                  x.id === p.id
                    ? {
                        ...x,
                        club,
                        region,
                        ownership: 0,
                        salary: playerMarketSalary(x.overall, region),
                        contractYears: 4,
                        morale: clamp(x.morale + 10, 0, 100),
                      }
                    : x,
                )
                news.push(
                  makeNews(
                    `MULTA PAGA: o ${club} deposita a rescisória de ${p.nickname}. A agência recebe ${formatMoney(share)} e perde o passe.`,
                    'neutral',
                    now,
                  ),
                )
              } else {
                newOffers.push({ id: uid('aoffer'), playerId: p.id, club, region, fee, expiresAt: windowEnds })
              }
            }
          }
        }

        // Observados expiram
        const scouted = s.scouted.filter((sp) => sp.expiresAt > now)

        // Fim da suspensão
        let suspendedUntil = s.suspendedUntil
        if (suspendedUntil && now >= suspendedUntil) {
          suspendedUntil = null
          res.risk = 60
          news.push(makeNews(`Suspensão encerrada. ${s.profile.agentName} volta ao mercado sob vigilância.`, 'neutral', now))
        }

        // Evento aleatório (no máximo um por tick)
        let nextEventAt = s.nextEventAt
        let prestigeDelta = 0
        if (now >= nextEventAt) {
          const rank = getAgentRank(res.prestige)
          const eligible = RANDOM_EVENTS.filter((e) => e.minRank <= rank.index)
          const event = weightedPick(eligible)
          const scale = at(RANK_SCALE, rank.index)
          const e = event.effect
          if (e.cleanCash) res.cleanCash = Math.max(0, res.cleanCash + e.cleanCash * scale)
          if (e.dirtyCash) res.dirtyCash = Math.max(0, res.dirtyCash + e.dirtyCash * scale)
          if (e.risk) res.risk = clamp(res.risk + e.risk * riskReduction(attrs.frieza), 0, 100)
          if (e.energy) res.energy = clamp(res.energy + e.energy, 0, maxEnergy)
          if (e.prestige) prestigeDelta += e.prestige * (1 + rank.index * 0.5)
          if (e.morale && roster.length > 0) {
            const target = pick(roster)
            roster = roster.map((p) => (p.id === target.id ? { ...p, morale: clamp(p.morale + (e.morale ?? 0), 0, 100) } : p))
          }
          news.push(makeNews(fillTemplate(event.headline, vars), event.tone, now))
          nextEventAt = now + randInt(55, 115) * 1000
        }

        const prestige = withPrestige({ ...s, resources: res }, prestigeDelta, now)
        res.prestige = prestige.prestige
        news.push(...prestige.news)

        // Operação da PF: com o risco nas alturas, a polícia pode bater na agência
        let raidCooldownUntil = s.raidCooldownUntil
        if (
          !suspendedUntil &&
          res.risk >= PF_RAID_RISK &&
          now >= raidCooldownUntil &&
          chance(Math.min(1, PF_RAID_CHANCE_PER_MIN * minutes))
        ) {
          const seized = Math.round(res.dirtyCash * PF_RAID_SEIZE)
          res.dirtyCash -= seized
          res.risk = clamp(res.risk - 12, 0, 100)
          res.prestige = Math.max(0, res.prestige * 0.95)
          raidCooldownUntil = now + PF_RAID_COOLDOWN_SECONDS * 1000
          stats.raids += 1
          news.push(
            makeNews(
              `${pick(OPERATION_NAMES).toUpperCase()}: PF cumpre mandado na ${s.profile.agencyName} e apreende ${formatMoney(seized)} em dinheiro vivo. ${s.profile.agentName} diz que era "fundo de reserva para chuteiras".`,
              'scandal',
              now,
            ),
          )
          // Atleta com perfil de dedo-duro aproveita para fazer delação.
          const snitch = roster.find((p) => PERSONALITIES[p.personality].snitchChance >= 0.15 && chance(0.3))
          if (snitch) {
            res.risk = clamp(res.risk + 8, 0, 100)
            news.push(
              makeNews(
                `DELAÇÃO: ${snitch.nickname} conta à PF tudo o que sabe da agência. Pediu para aparecer de costas no Jornal Nacional.`,
                'scandal',
                now,
              ),
            )
          }
        }

        // Risco no máximo dispara suspensão
        if (!suspendedUntil && res.risk >= 100) {
          suspendedUntil = now + suspensionSeconds(attrs.frieza) * 1000
          res.dirtyCash *= 0.6
          stats.suspensions += 1
          news.push(makeNews(fillTemplate(pick(SUSPENSION_HEADLINES), vars), 'scandal', now))
        }

        set({
          resources: res,
          staff,
          roster,
          scouted,
          stats,
          seasonIndex,
          offers: [
            ...s.offers.filter(
              (o) =>
                o.expiresAt > now && roster.some((p) => p.id === o.playerId) && !newOffers.some((n) => n.playerId === o.playerId),
            ),
            ...newOffers,
          ],
          suspendedUntil,
          raidCooldownUntil,
          nextEventAt,
          lastTick: now,
          news: news.length ? pushNews(s.news, news) : s.news,
        })
      },

      performAction: (actionId) => {
        const s = get()
        const now = Date.now()
        const action = getActionById(actionId)
        if (!s.profile || !action) return fail('Ação indisponível.')
        if (s.suspendedUntil) return fail('Você está suspenso pela FIFA.')
        const rank = getAgentRank(s.resources.prestige)
        if (rank.index < action.minRank) return fail('Sua patente ainda não permite essa jogada.')
        if ((s.cooldowns[actionId] ?? 0) > now) return fail('Esse contato ainda está esfriando.')
        if (s.resources.energy < action.energyCost) return fail('Energia insuficiente. Tome um café.')
        if (s.resources.cleanCash < action.cashCost) return fail('Caixa limpo insuficiente.')
        if ((action.effect === 'hype-player' || action.effect === 'morale-player') && s.roster.length === 0) {
          return fail('Você precisa de pelo menos um atleta na carteira.')
        }

        const attrs = effectiveAttributes(s.attributes, s.items, s.staff)
        const success = Math.random() < actionSuccessChance(action, attrs, s.staff, s.resources.prestige, s.resources.risk)
        const res = { ...s.resources }
        const stats = { ...s.stats, actionsDone: s.stats.actionsDone + 1 }
        res.energy -= action.energyCost
        res.cleanCash -= action.cashCost
        const riskMult = riskReduction(attrs.frieza)
        const labiaMult = 1 + Math.max(0, attrs.labia - 5) * 0.005
        let clean = 0
        let dirty = 0
        let prestigeGain = 0
        let riskGain = 0
        let roster = s.roster
        let scouted = s.scouted
        const news: NewsItem[] = []
        let text = action.successText

        if (success) {
          clean = Math.round(randInt(action.cleanReward[0], action.cleanReward[1]) * labiaMult)
          dirty = Math.round(randInt(action.dirtyReward[0], action.dirtyReward[1]) * labiaMult)
          prestigeGain = action.prestige
          riskGain = action.riskOnSuccess * riskMult
          stats.totalEarnedClean += clean
          stats.totalEarnedDirty += dirty

          if (action.effect === 'discover-player') {
            const taken = takenRealIds([...s.roster, ...s.scouted.map((sp) => sp.player)])
            const found = scoutForRegion(action.region, scoutBonusFor(attrs, s.staff), taken, now)
            scouted = [found, ...s.scouted].slice(0, MAX_SCOUTED)
            text = found.player.realId
              ? `${action.successText} Promessa real na lista: ${found.player.nickname} (${found.player.position}, ${found.player.age} anos, ${found.player.club}).`
              : `${action.successText} Novo nome na lista: ${found.player.nickname} (${found.player.position}, ${found.player.age} anos).`
          }
          if (action.effect === 'hype-player') {
            // Marketing malandro da agência: prefere os atletas inventados; um atleta real só ganha o hype, sem ser citado.
            const fictional = s.roster.filter((p) => !p.realId)
            const target = s.roster.length > 0 ? pick(fictional.length > 0 ? fictional : s.roster) : undefined
            if (target) {
              roster = s.roster.map((p) =>
                p.id === target.id ? { ...p, hype: Math.min(100, p.hype + (p.personality === 'vaidoso' ? 45 : 30)) } : p,
              )
              text = target.realId
                ? `${action.successText} (Um atleta da carteira ganhou hype.)`
                : `${action.successText} (${target.nickname} ganhou hype.)`
            }
          }
          if (action.effect === 'morale-player') {
            roster = s.roster.map((p) => ({ ...p, morale: Math.min(100, p.morale + 12) }))
          }
          if (action.effect === 'cool-risk') {
            riskGain = -35
          }
          if (action.effect === 'soften-risk') {
            riskGain = -12
          }
        } else {
          stats.actionsFailed += 1
          riskGain = action.riskOnFail * riskMult
          clean = -Math.min(res.cleanCash, action.failCashLoss)
          prestigeGain = -Math.round(action.prestige * 0.2)
          text = action.failText
        }

        res.cleanCash += clean
        res.dirtyCash += dirty
        res.risk = clamp(res.risk + riskGain, 0, 100)
        const prestige = withPrestige({ ...s, resources: res }, prestigeGain, now)
        res.prestige = prestige.prestige
        news.push(...prestige.news)

        let suspendedUntil = s.suspendedUntil
        if (res.risk >= 100) {
          suspendedUntil = now + suspensionSeconds(attrs.frieza) * 1000
          res.dirtyCash *= 0.6
          stats.suspensions += 1
          news.push(
            makeNews(
              fillTemplate(pick(SUSPENSION_HEADLINES), { agent: s.profile.agentName, agency: s.profile.agencyName }),
              'scandal',
              now,
            ),
          )
        }

        const result: ActionResult = {
          actionId,
          success,
          text,
          clean,
          dirty,
          prestige: prestigeGain,
          risk: riskGain,
          at: now,
        }
        set({
          resources: res,
          stats,
          roster,
          scouted,
          suspendedUntil,
          cooldowns: { ...s.cooldowns, [actionId]: now + action.cooldown * 1000 },
          lastResult: result,
          news: news.length ? pushNews(s.news, news) : s.news,
        })
        return { ok: success, message: text }
      },

      clearResult: () => set({ lastResult: null }),

      trainAttribute: (key) => {
        const s = get()
        const level = s.attributes[key]
        if (level >= ATTRIBUTE_MAX) return fail('Atributo no máximo.')
        const cost = attributeTrainingCost(level)
        if (s.resources.cleanCash < cost) return fail('Caixa limpo insuficiente.')
        if (s.resources.energy < ATTRIBUTE_TRAINING_ENERGY) return fail('Energia insuficiente.')
        set({
          attributes: { ...s.attributes, [key]: level + 1 },
          resources: {
            ...s.resources,
            cleanCash: s.resources.cleanCash - cost,
            energy: s.resources.energy - ATTRIBUTE_TRAINING_ENERGY,
          },
        })
        return { ok: true, message: 'Treino concluído.' }
      },

      signPlayer: (playerId, share) => {
        const s = get()
        const now = Date.now()
        const found = s.scouted.find((sp) => sp.player.id === playerId)
        if (!found || !s.profile) return fail('Atleta não está mais disponível.')
        if (s.roster.length >= rosterLimit(getAgentRank(s.resources.prestige).index)) {
          return fail('Carteira cheia para sua patente.')
        }
        const cost = found.signingFee + Math.round((playerMarketValue(found.player) * share) / 100)
        if (s.resources.cleanCash < cost) return fail(`Precisa de ${formatMoney(cost)} no caixa limpo.`)
        const player: AgentPlayer = { ...found.player, ownership: share, signedAt: now }
        set({
          roster: [...s.roster, player],
          scouted: s.scouted.filter((sp) => sp.player.id !== playerId),
          resources: { ...s.resources, cleanCash: s.resources.cleanCash - cost },
          stats: { ...s.stats, playersSigned: s.stats.playersSigned + 1 },
          news: pushNews(s.news, [
            makeNews(
              fillTemplate(pick(SIGNING_HEADLINES), { player: player.nickname, agency: s.profile.agencyName }),
              'good',
              now,
            ),
          ]),
        })
        return { ok: true, message: `${player.nickname} assinou com ${share}% do passe na agência.` }
      },

      dismissScouted: (playerId) => set((s) => ({ scouted: s.scouted.filter((sp) => sp.player.id !== playerId) })),

      applyWatchedMatch: (playerId, rating, goals, assists, won) => {
        const s = get()
        const player = s.roster.find((p) => p.id === playerId)
        if (!player) return fail('Atleta não encontrado.')
        const delta = rating - 6.5
        const hype = clamp(player.hype + delta * 4 + goals * 4 + assists * 2, 0, 100)
        const morale = clamp(player.morale + delta * 5 + (won ? 3 : -2), 0, 100)
        set({
          roster: s.roster.map((p) => (p.id === playerId ? { ...p, hype, morale, form: updateForm(p.form, rating) } : p)),
        })
        const tone = rating >= 7.5 ? 'brilhou' : rating >= 6.5 ? 'foi bem' : rating >= 5.5 ? 'passou em branco' : 'foi mal'
        return { ok: rating >= 6, message: `${player.nickname} ${tone} (nota ${rating.toFixed(1)}). Hype ${Math.round(hype)}, moral ${Math.round(morale)}.` }
      },

      trainPlayer: (playerId) => {
        const s = get()
        const player = s.roster.find((p) => p.id === playerId)
        if (!player) return fail('Atleta não encontrado.')
        if (player.overall >= player.potential) return fail('Chegou ao teto do potencial.')
        const cost = getRegion(player.region).trainingCost
        if (s.resources.cleanCash < cost) return fail('Caixa limpo insuficiente.')
        if (s.resources.energy < 8) return fail('Energia insuficiente.')
        const attrs = effectiveAttributes(s.attributes, s.items, s.staff)
        const ageFactor = player.age < 22 ? 1.3 : player.age < 27 ? 1 : 0.6
        const xp = (30 + attrs.olhoClinico * 0.6) * ageFactor * (0.7 + player.morale / 330)
        const { player: trained, levels } = applyXp(player, xp)
        set({
          roster: s.roster.map((p) => (p.id === playerId ? { ...trained, morale: Math.min(100, trained.morale + 2) } : p)),
          resources: { ...s.resources, cleanCash: s.resources.cleanCash - cost, energy: s.resources.energy - 8 },
        })
        return {
          ok: true,
          message: levels > 0 ? `${player.nickname} subiu para ${trained.overall} de overall!` : 'Treino concluído.',
        }
      },

      startTalks: (playerId) => {
        const s = get()
        const player = s.roster.find((p) => p.id === playerId)
        if (!player) return fail('Atleta não encontrado.')
        if (s.suspendedUntil) return fail('Suspenso pela FIFA: nenhum clube senta com você.')
        if ((s.talksBlocked[playerId] ?? 0) > Date.now()) return fail('O clube não quer falar sobre esse atleta tão cedo.')
        if (s.resources.energy < 10) return fail('Energia insuficiente.')
        set({ resources: { ...s.resources, energy: s.resources.energy - 10 } })
        return { ok: true, message: '' }
      },

      applyContract: (playerId, v) => {
        const s = get()
        const now = Date.now()
        const player = s.roster.find((p) => p.id === playerId)
        if (!player || !s.profile) return fail('Atleta não encontrado.')
        const attrs = effectiveAttributes(s.attributes, s.items, s.staff)
        const agentFee = fieldValue(v, 'agentFee')
        const underTable = fieldValue(v, 'underTable')
        const res = { ...s.resources }
        res.cleanCash += agentFee
        res.dirtyCash += underTable
        if (underTable > 0)
          res.risk = clamp(
            res.risk +
              (6 + Math.min(14, (underTable / Math.max(1, playerMarketValue(player))) * 60)) * riskReduction(attrs.frieza),
            0,
            100,
          )
        const prestige = withPrestige({ ...s, resources: res }, 15 + Math.round(Math.log10(Math.max(10, agentFee)) * 4), now)
        res.prestige = prestige.prestige
        set({
          resources: res,
          roster: s.roster.map((p) =>
            p.id === playerId
              ? {
                  ...p,
                  salary: fieldValue(v, 'salary'),
                  contractYears: fieldValue(v, 'years'),
                  morale: clamp(p.morale + 12, 0, 100),
                  clauses: {
                    ...p.clauses,
                    signingBonus: fieldValue(v, 'signingBonus'),
                    releaseClause: fieldValue(v, 'releaseClause'),
                    underTable,
                  },
                }
              : p,
          ),
          stats: {
            ...s.stats,
            totalEarnedClean: s.stats.totalEarnedClean + agentFee,
            totalEarnedDirty: s.stats.totalEarnedDirty + underTable,
          },
          news: pushNews(s.news, [
            makeNews(
              `${player.nickname} assina novo contrato com o ${player.club}. A ${s.profile.agencyName} sorri na foto do canto.`,
              'good',
              now,
            ),
            ...prestige.news,
          ]),
        })
        return {
          ok: true,
          message: `Contrato assinado. Comissão de ${formatMoney(agentFee)}${underTable > 0 ? ` + ${formatMoney(underTable)} por fora` : ''}.`,
        }
      },

      negotiationFailed: (playerId, status) => {
        const s = get()
        const now = Date.now()
        const news: NewsItem[] = []
        const res = { ...s.resources }
        if (status === 'reported') {
          res.risk = clamp(res.risk + 15, 0, 100)
          news.push(
            makeNews('Diretor de clube grava a proposta de comissão por fora e entrega ao conselho fiscal.', 'scandal', now),
          )
        }
        set({
          resources: res,
          talksBlocked:
            status === 'walked' || status === 'reported'
              ? { ...s.talksBlocked, [playerId]: now + 4 * 60 * 1000 }
              : s.talksBlocked,
          news: news.length ? pushNews(s.news, news) : s.news,
        })
      },

      addOffer: (offer) => set((s) => ({ offers: [...s.offers.filter((o) => o.playerId !== offer.playerId), offer] })),

      acceptOffer: (offerId, sale, contract) => {
        const s = get()
        const now = Date.now()
        const offer = s.offers.find((o) => o.id === offerId)
        const player = offer ? s.roster.find((p) => p.id === offer.playerId) : undefined
        if (!offer || !player || !s.profile) return fail('A proposta não está mais de pé.')
        if (offer.expiresAt < now) return fail('A proposta expirou.')
        if (offer.fromUserClub) return fail('Propostas do seu próprio clube são fechadas pela tela de propostas.')
        const attrs = effectiveAttributes(s.attributes, s.items, s.staff)
        const fee = sale ? fieldValue(sale, 'fee') : offer.fee
        const keep = Math.min(player.ownership, sale ? fieldValue(sale, 'sellOnPercent') : 0)
        const cash = sale ? fieldValue(sale, 'underTable') : 0
        const share = Math.round((fee * player.ownership) / 100)
        const region = getRegion(offer.region)
        const salary = contract ? fieldValue(contract, 'salary') : playerMarketSalary(player.overall, offer.region)
        const agentFee = contract ? fieldValue(contract, 'agentFee') : Math.round(fee * 0.03)
        const contractUnder = contract ? fieldValue(contract, 'underTable') : 0
        const res = { ...s.resources }
        res.cleanCash += share + agentFee
        res.dirtyCash += cash + contractUnder
        const illegal = cash + contractUnder
        if (illegal > 0)
          res.risk = clamp(res.risk + (7 + Math.min(15, (illegal / Math.max(1, fee)) * 80)) * riskReduction(attrs.frieza), 0, 100)
        const prestige = withPrestige(
          { ...s, resources: res },
          Math.round(20 + Math.log10(Math.max(10, fee)) * 18 + region.minRank * 30),
          now,
        )
        res.prestige = prestige.prestige
        const moved: AgentPlayer = {
          ...player,
          club: offer.club,
          region: offer.region,
          ownership: keep,
          salary,
          contractYears: contract ? fieldValue(contract, 'years') : 4,
          morale: clamp(player.morale + 15, 0, 100),
          clauses: {
            ...player.clauses,
            signingBonus: contract ? fieldValue(contract, 'signingBonus') : player.clauses.signingBonus,
            releaseClause: contract ? fieldValue(contract, 'releaseClause') : Math.round(fee * 2.5),
            // Atleta real nunca carrega pagamento por fora na ficha: o Caixa 2 fica só com a agência.
            underTable: player.realId ? 0 : contractUnder,
          },
        }
        const sameWindow = s.windowSalesCycle === windowStatus(now, s.cycleAnchor).cycleIndex
        set({
          roster: s.roster.map((p) => (p.id === player.id ? moved : p)),
          offers: s.offers.filter((o) => o.playerId !== player.id),
          resources: res,
          windowSalesCycle: windowStatus(now, s.cycleAnchor).cycleIndex,
          windowSalesCount: sameWindow ? s.windowSalesCount + 1 : 1,
          stats: {
            ...s.stats,
            playersSold: s.stats.playersSold + 1,
            windowSales: s.stats.windowSales + 1,
            biggestSale: Math.max(s.stats.biggestSale, share + agentFee + illegal),
            totalEarnedClean: s.stats.totalEarnedClean + share + agentFee,
            totalEarnedDirty: s.stats.totalEarnedDirty + illegal,
          },
          news: pushNews(s.news, [
            makeNews(
              fillTemplate(pick(SALE_HEADLINES), { player: player.nickname, club: offer.club, agency: s.profile.agencyName }),
              'good',
              now,
            ),
            ...prestige.news,
          ]),
        })
        return {
          ok: true,
          message: `${player.nickname} vai para o ${offer.club}. Agência recebe ${formatMoney(share + agentFee)}${keep > 0 ? ` e mantém ${keep}% do passe` : ''}.${illegal > 0 ? ` À parte, o "parceiro" ${frontClubFor(offer.region)} deposita ${formatMoney(illegal)} no Caixa 2.` : ''}`,
        }
      },

      rejectOffer: (offerId) => {
        const s = get()
        const offer = s.offers.find((o) => o.id === offerId)
        const player = offer ? s.roster.find((p) => p.id === offer.playerId) : undefined
        if (!offer || !player) return fail('A proposta não está mais de pé.')
        const hit = player.personality === 'mercenario' ? 15 : 5
        set({
          offers: s.offers.filter((o) => o.id !== offerId),
          roster: s.roster.map((p) => (p.id === player.id ? { ...p, morale: clamp(p.morale - hit, 0, 100) } : p)),
        })
        return {
          ok: true,
          message:
            player.personality === 'mercenario'
              ? `${player.nickname} ficou de cara amarrada. Ele já tinha escolhido o apartamento.`
              : 'Proposta recusada.',
        }
      },

      completeCrossSale: (playerId, fee, clubName) => {
        const s = get()
        const now = Date.now()
        const player = s.roster.find((p) => p.id === playerId)
        if (!player || !s.profile) return fail('Atleta não encontrado na agência.')
        const attrs = effectiveAttributes(s.attributes, s.items, s.staff)
        const share = Math.round((fee * player.ownership) / 100)
        const commission = Math.round(fee * 0.05)
        const res = { ...s.resources, cleanCash: s.resources.cleanCash + share + commission }
        res.risk = clamp(res.risk + 10 * riskReduction(attrs.frieza), 0, 100)
        set({
          roster: s.roster.filter((p) => p.id !== playerId),
          offers: s.offers.filter((o) => o.playerId !== playerId),
          resources: res,
          stats: {
            ...s.stats,
            playersSold: s.stats.playersSold + 1,
            totalEarnedClean: s.stats.totalEarnedClean + share + commission,
            biggestSale: Math.max(s.stats.biggestSale, share + commission),
          },
          news: pushNews(s.news, [
            makeNews(
              player.realId || isRealClubName(clubName)
                ? `CONFLITO DE INTERESSES? Atleta da ${s.profile.agencyName} é vendido ao clube presidido por... você. A imprensa já percebeu.`
                : `CONFLITO DE INTERESSES? ${player.nickname} sai da ${s.profile.agencyName} para o ${clubName}, presidido por... você. A imprensa já percebeu.`,
              'scandal',
              now,
            ),
          ]),
        })
        return { ok: true, message: `Agência recebe ${formatMoney(share + commission)} pela venda ao ${clubName}.` }
      },

      sellPlayer: (playerId, underTable) => {
        const s = get()
        const now = Date.now()
        const player = s.roster.find((p) => p.id === playerId)
        if (!player || !s.profile) return fail('Atleta não encontrado.')
        const ws = windowStatus(now, s.cycleAnchor)
        if (!ws.open) return fail('A janela de transferências está fechada.')
        if (s.suspendedUntil) return fail('Você está suspenso pela FIFA.')
        const attrs = effectiveAttributes(s.attributes, s.items, s.staff)
        const total = Math.round((saleOffer(player, attrs.labia, ws.cycleIndex) * player.ownership) / 100)
        const res = { ...s.resources }
        let clean = total
        let dirty = 0
        if (underTable) {
          const boosted = Math.round(total * 1.25)
          clean = Math.round(boosted * 0.5)
          dirty = boosted - clean
          res.risk = clamp(res.risk + 9 * riskReduction(attrs.frieza), 0, 100)
        }
        res.cleanCash += clean
        res.dirtyCash += dirty
        const club = pickBuyerClub(player.region, player.club)
        const front = underTable ? frontClubFor(player.region) : ''
        const sameWindow = s.windowSalesCycle === ws.cycleIndex
        const prestige = withPrestige({ ...s, resources: res }, Math.round(10 + Math.log10(Math.max(10, total)) * 15), now)
        res.prestige = prestige.prestige
        set({
          roster: s.roster.filter((p) => p.id !== playerId),
          resources: res,
          windowSalesCycle: ws.cycleIndex,
          windowSalesCount: sameWindow ? s.windowSalesCount + 1 : 1,
          stats: {
            ...s.stats,
            playersSold: s.stats.playersSold + 1,
            windowSales: s.stats.windowSales + 1,
            biggestSale: Math.max(s.stats.biggestSale, clean + dirty),
            totalEarnedClean: s.stats.totalEarnedClean + clean,
            totalEarnedDirty: s.stats.totalEarnedDirty + dirty,
          },
          news: pushNews(s.news, [
            makeNews(
              fillTemplate(pick(SALE_HEADLINES), { player: player.nickname, club, agency: s.profile.agencyName }),
              'good',
              now,
            ),
            ...prestige.news,
          ]),
        })
        return {
          ok: true,
          message: underTable
            ? `${player.nickname} vendido ao ${club}: ${formatMoney(clean)} limpo. À parte, ${formatMoney(dirty)} triangulados pelo ${front}.`
            : `${player.nickname} vendido ao ${club} por ${formatMoney(clean)} (sua parte).`,
        }
      },

      transferUp: (playerId) => {
        const s = get()
        const now = Date.now()
        const player = s.roster.find((p) => p.id === playerId)
        if (!player || !s.profile) return fail('Atleta não encontrado.')
        const ws = windowStatus(now, s.cycleAnchor)
        if (!ws.open) return fail('A janela de transferências está fechada.')
        if (s.suspendedUntil) return fail('Você está suspenso pela FIFA.')
        const attrs = effectiveAttributes(s.attributes, s.items, s.staff)
        const info = transferUpInfo(player, getAgentRank(s.resources.prestige).index, attrs.labia)
        const next = getNextRegion(player.region)
        if (!info.possible || !next) return fail(info.reason)
        const club = pickBuyerClub(next.id, player.club)
        const moved: AgentPlayer = {
          ...player,
          region: next.id,
          club,
          salary: playerMarketSalary(player.overall, next.id),
          contractYears: 4,
          morale: Math.min(100, player.morale + 15),
        }
        const res = { ...s.resources, cleanCash: s.resources.cleanCash + info.commission }
        const prestige = withPrestige({ ...s, resources: res }, 30 + next.minRank * 60, now)
        res.prestige = prestige.prestige
        const sameWindow = s.windowSalesCycle === ws.cycleIndex
        set({
          roster: s.roster.map((p) => (p.id === playerId ? moved : p)),
          resources: res,
          windowSalesCycle: ws.cycleIndex,
          windowSalesCount: sameWindow ? s.windowSalesCount + 1 : 1,
          stats: {
            ...s.stats,
            windowSales: s.stats.windowSales + 1,
            totalEarnedClean: s.stats.totalEarnedClean + info.commission,
          },
          news: pushNews(s.news, [
            makeNews(
              `${player.nickname} é o novo reforço do ${club} (${next.short}). A ${s.profile.agencyName} segue com ${player.ownership}% do passe.`,
              'good',
              now,
            ),
            ...prestige.news,
          ]),
        })
        return { ok: true, message: `${player.nickname} subiu para ${next.short}. Comissão de ${formatMoney(info.commission)}.` }
      },

      releasePlayer: (playerId) => {
        const s = get()
        const player = s.roster.find((p) => p.id === playerId)
        if (!player) return fail('Atleta não encontrado.')
        set({ roster: s.roster.filter((p) => p.id !== playerId) })
        return { ok: true, message: `${player.nickname} foi liberado da agência.` }
      },

      upgradeBusiness: (businessId) => {
        const s = get()
        const def = getBusiness(businessId)
        if (!def) return fail('Empresa desconhecida.')
        const level = s.businesses[businessId] ?? 0
        if (level >= def.maxLevel) return fail('Nível máximo.')
        if (getAgentRank(s.resources.prestige).index < def.minRank) return fail('Patente insuficiente.')
        const cost = businessUpgradeCost(def, level)
        if (s.resources.cleanCash < cost) return fail('Caixa limpo insuficiente.')
        set({
          businesses: { ...s.businesses, [businessId]: level + 1 },
          resources: { ...s.resources, cleanCash: s.resources.cleanCash - cost },
        })
        return { ok: true, message: level === 0 ? `${def.name} inaugurada!` : `${def.name} subiu para o nível ${level + 1}.` }
      },

      buyItem: (itemId) => {
        const s = get()
        const def = getItem(itemId)
        if (!def) return fail('Item desconhecido.')
        if (getAgentRank(s.resources.prestige).index < def.minRank) return fail('Patente insuficiente.')
        if (s.resources.cleanCash < def.price) return fail('Caixa limpo insuficiente.')
        if (def.category === 'consumivel') {
          const max = effectiveMaxEnergy(s.resources, s.items)
          if (s.resources.energy >= max) return fail('Energia já está cheia.')
          set({
            resources: {
              ...s.resources,
              cleanCash: s.resources.cleanCash - def.price,
              energy: Math.min(max, s.resources.energy + def.energy),
            },
          })
          return { ok: true, message: `+${def.energy} de energia.` }
        }
        if (s.items.includes(itemId)) return fail('Você já tem esse item.')
        set({ items: [...s.items, itemId], resources: { ...s.resources, cleanCash: s.resources.cleanCash - def.price } })
        return { ok: true, message: `${def.name} comprado.` }
      },

      hireStaff: (staffId) => {
        const s = get()
        const def = getStaff(staffId)
        if (!def) return fail('Profissional desconhecido.')
        if (s.staff.includes(staffId)) return fail('Já contratado.')
        if (getAgentRank(s.resources.prestige).index < def.minRank) return fail('Patente insuficiente.')
        if (s.resources.cleanCash < def.hireCost) return fail('Caixa limpo insuficiente.')
        set({ staff: [...s.staff, staffId], resources: { ...s.resources, cleanCash: s.resources.cleanCash - def.hireCost } })
        return { ok: true, message: `${def.name} contratado.` }
      },

      fireStaff: (staffId) => {
        const s = get()
        if (!s.staff.includes(staffId)) return fail('Não faz parte da equipe.')
        set({ staff: s.staff.filter((id) => id !== staffId) })
        return { ok: true, message: 'Contrato encerrado.' }
      },

      launderLoads: {},

      launderBundle: (targetId) => {
        const s = get()
        if (s.resources.dirtyCash < 100) return fail('Pouco Caixa 2 para esquentar.')
        if (s.suspendedUntil) return fail('Contas bloqueadas durante a suspensão.')
        const attrs = effectiveAttributes(s.attributes, s.items, s.staff)
        const now = Date.now()
        const amount = Math.min(s.resources.dirtyCash, Math.max(200, Math.round(s.resources.dirtyCash * 0.25)))
        let fee = MANUAL_LAUNDER_FEE
        let risk = MANUAL_LAUNDER_RISK * 0.35
        let place = 'a mala do doleiro'
        const prev = s.launderLoads[targetId]
        // A carga se dissipa pela metade a cada 2 minutos.
        const carried = prev ? prev.amount * Math.pow(0.5, (now - prev.at) / 120000) : 0
        const load = carried + amount
        if (targetId !== 'mala') {
          const def = getBusiness(targetId)
          const level = s.businesses[targetId] ?? 0
          if (!def || level <= 0) return fail('Essa empresa ainda não existe no papel.')
          const capacity = Math.max(1, def.launderPerMin * level * 4)
          const concentration = load / capacity
          fee = def.launderFee * 0.8
          risk = Math.min(10, Math.max(0, concentration - 1) * 3)
          place = def.name
        }
        risk = risk * riskReduction(attrs.frieza)
        const clean = Math.round(amount * (1 - fee))
        set({
          launderLoads: { ...s.launderLoads, [targetId]: { amount: load, at: now } },
          resources: {
            ...s.resources,
            dirtyCash: s.resources.dirtyCash - amount,
            cleanCash: s.resources.cleanCash + clean,
            risk: clamp(s.resources.risk + risk, 0, 100),
          },
          stats: { ...s.stats, totalLaundered: s.stats.totalLaundered + clean },
        })
        const warn = risk >= 3 ? ' Movimentação estranha: o banco começou a perguntar.' : ''
        return { ok: true, message: `${formatMoney(clean)} saíram limpos por ${place}.${warn}`, risk }
      },
      launderManually: () => {
        const s = get()
        if (s.resources.dirtyCash < 100) return fail('Pouco Caixa 2 para esquentar.')
        if (s.suspendedUntil) return fail('Contas bloqueadas durante a suspensão.')
        const attrs = effectiveAttributes(s.attributes, s.items, s.staff)
        const amount = s.resources.dirtyCash
        const clean = Math.round(amount * (1 - MANUAL_LAUNDER_FEE))
        set({
          resources: {
            ...s.resources,
            dirtyCash: 0,
            cleanCash: s.resources.cleanCash + clean,
            risk: clamp(s.resources.risk + MANUAL_LAUNDER_RISK * riskReduction(attrs.frieza), 0, 100),
          },
          stats: { ...s.stats, totalLaundered: s.stats.totalLaundered + clean },
        })
        return { ok: true, message: `O doleiro devolveu ${formatMoney(clean)} limpos.` }
      },

      payLawyers: () => {
        const s = get()
        if (!s.suspendedUntil) return fail('Você não está suspenso.')
        const cost = lawyerCost(s.resources.prestige, s.resources.cleanCash)
        if (s.resources.cleanCash < cost) return fail(`Os advogados cobram ${formatMoney(cost)}.`)
        const now = Date.now()
        set({
          suspendedUntil: null,
          resources: { ...s.resources, cleanCash: s.resources.cleanCash - cost, risk: 70 },
          news: pushNews(s.news, [makeNews('Liminar derruba a suspensão. Os advogados mandaram a fatura.', 'neutral', now)]),
        })
        return { ok: true, message: 'Liminar concedida. Suspensão derrubada.' }
      },
    }),
    {
      name: 'bastidores-fc:agent',
      version: 2,
      storage: createJSONStorage(() => localStorage),
      migrate: (persisted) => sanitizeAgent(persisted) as AgentState,
      merge: (persisted, current) => ({ ...current, ...sanitizeAgent(persisted) }),
      partialize: (s): AgentPersistedState => ({
        profile: s.profile,
        resources: s.resources,
        attributes: s.attributes,
        roster: s.roster,
        scouted: s.scouted,
        businesses: s.businesses,
        items: s.items,
        staff: s.staff,
        cooldowns: s.cooldowns,
        news: s.news,
        suspendedUntil: s.suspendedUntil,
        raidCooldownUntil: s.raidCooldownUntil,
        lastTick: s.lastTick,
        cycleAnchor: s.cycleAnchor,
        seasonIndex: s.seasonIndex,
        nextEventAt: s.nextEventAt,
        windowSalesCycle: s.windowSalesCycle,
        windowSalesCount: s.windowSalesCount,
        talksBlocked: s.talksBlocked,
        offers: s.offers,
        stats: s.stats,
      }),
    },
  ),
)

export const selectAgentPersisted = (s: AgentState): AgentPersistedState => ({
  profile: s.profile,
  resources: s.resources,
  attributes: s.attributes,
  roster: s.roster,
  scouted: s.scouted,
  businesses: s.businesses,
  items: s.items,
  staff: s.staff,
  cooldowns: s.cooldowns,
  news: s.news,
  suspendedUntil: s.suspendedUntil,
  raidCooldownUntil: s.raidCooldownUntil,
  lastTick: s.lastTick,
  cycleAnchor: s.cycleAnchor,
  seasonIndex: s.seasonIndex,
  nextEventAt: s.nextEventAt,
  windowSalesCycle: s.windowSalesCycle,
  windowSalesCount: s.windowSalesCount,
  talksBlocked: s.talksBlocked,
  offers: s.offers,
  stats: s.stats,
})
