import type { Position } from '../../types/agent'
import type { RealClub, RealPlayer } from '../../types/clubs'
import type { AttributeKey, PlayerAttributes } from '../../types/football'
import type { CareerClubRef, CareerOriginId, CareerTierId, CareerTrialDef, CareerVarzeaTeam } from '../../types/playerCareer'
import { getRealClub, REAL_CLUBS, realClubsOf, realClubsOfState } from '../realClubs'
import { getPlayersByClub } from '../realPlayers'
import { getCareerOrigin } from './origins'
import { getCareerTier } from './tiers'

/**
 * Clubes da carreira. Do Brasil e da América do Sul vêm os clubes reais de `realClubs.ts`
 * (só mecânicas esportivas: peneira, contrato, partida, transferência). A Europa usa clubes
 * fictícios, porque o banco não tem clubes europeus e o destino final é sonho, não licença.
 */

/** Patamar da carreira em que um clube real joga a temporada. */
export const careerTierOfRealClub = (club: RealClub): CareerTierId => club.division

export const realClubRef = (club: RealClub, tier: CareerTierId = careerTierOfRealClub(club)): CareerClubRef => ({
  kind: 'real',
  id: club.id,
  name: club.name,
  short: club.short,
  tier,
  primary: club.primary,
  secondary: club.secondary,
  country: club.country,
})

export const varzeaClubRef = (team: CareerVarzeaTeam): CareerClubRef => ({
  kind: 'ficticio',
  id: team.id,
  name: team.name,
  short: team.name
    .split(' ')
    .filter((w) => w.length > 2)
    .map((w) => w[0])
    .join('')
    .slice(0, 3)
    .toUpperCase(),
  tier: 'varzea',
  primary: team.primary,
  secondary: team.secondary,
  country: 'BRA',
})

export interface EuropeanCareerClub {
  id: string
  name: string
  short: string
  country: string
  league: string
  primary: string
  secondary: string
  /** 1 a 100: tamanho do clube (define salário e cobrança). */
  prestige: number
}

/** Clubes europeus fictícios (nomes inventados, sem paródia de clube real). */
export const EUROPEAN_CAREER_CLUBS: EuropeanCareerClub[] = [
  { id: 'eu-sporting-atlantico', name: 'Sporting Atlântico', short: 'SPA', country: 'Portugal', league: 'Liga Lusa', primary: '#15803d', secondary: '#fafafa', prestige: 70 },
  { id: 'eu-uniao-ribeira', name: 'União da Ribeira', short: 'URB', country: 'Portugal', league: 'Liga Lusa', primary: '#1d4ed8', secondary: '#fafafa', prestige: 64 },
  { id: 'eu-real-valdemar', name: 'Real Valdemar CF', short: 'RVA', country: 'Espanha', league: 'Liga Ibérica', primary: '#fafafa', secondary: '#7c3aed', prestige: 84 },
  { id: 'eu-deportivo-mareas', name: 'Deportivo Mareas', short: 'DMA', country: 'Espanha', league: 'Liga Ibérica', primary: '#0ea5e9', secondary: '#111111', prestige: 72 },
  { id: 'eu-olympique-riviera', name: 'Olympique Riviera', short: 'OLR', country: 'França', league: 'Ligue Hexagone', primary: '#dc2626', secondary: '#111111', prestige: 78 },
  { id: 'eu-ac-lombarda', name: 'AC Lombarda', short: 'ACL', country: 'Itália', league: 'Lega Peninsular', primary: '#111111', secondary: '#16a34a', prestige: 80 },
  { id: 'eu-fc-rheinland', name: 'FC Rheinland 04', short: 'FCR', country: 'Alemanha', league: 'Bundesliga Norte', primary: '#dc2626', secondary: '#fafafa', prestige: 82 },
  { id: 'eu-northbridge-united', name: 'Northbridge United', short: 'NBU', country: 'Inglaterra', league: 'Premier Island League', primary: '#1e3a8a', secondary: '#facc15', prestige: 88 },
  { id: 'eu-kingsport-city', name: 'Kingsport City', short: 'KSC', country: 'Inglaterra', league: 'Premier Island League', primary: '#38bdf8', secondary: '#fafafa', prestige: 92 },
  { id: 'eu-dinamo-baltico', name: 'Dínamo Báltico', short: 'DBA', country: 'Letônia', league: 'Liga do Báltico', primary: '#0c4a6e', secondary: '#fafafa', prestige: 52 },
]

const EUROPE_BY_ID = new Map(EUROPEAN_CAREER_CLUBS.map((c) => [c.id, c]))

export const europeanClubRef = (club: EuropeanCareerClub): CareerClubRef => ({
  kind: 'ficticio',
  id: club.id,
  name: club.name,
  short: club.short,
  tier: 'europa',
  primary: club.primary,
  secondary: club.secondary,
  country: club.country,
})

export const getEuropeanCareerClub = (id: string | null | undefined): EuropeanCareerClub | undefined => (id ? EUROPE_BY_ID.get(id) : undefined)

/** Clubes que contratam no patamar (reais para Série D → sul-americanos; fictícios na Europa). */
export const clubsForCareerTier = (tier: CareerTierId): CareerClubRef[] => {
  if (tier === 'europa') return EUROPEAN_CAREER_CLUBS.map(europeanClubRef)
  if (tier === 'varzea') return getCareerOriginTeams()
  const divisions = getCareerTier(tier).realDivisions
  return REAL_CLUBS.filter((c) => divisions.includes(c.division)).map((c) => realClubRef(c, tier))
}

const getCareerOriginTeams = (): CareerClubRef[] =>
  (['terrao-zona-leste', 'comunidade-rio', 'praia-nordeste', 'interior-gaucho', 'ribeirinho-amazonia', 'cerrado-goiano', 'escolinha-condominio'] as CareerOriginId[])
    .flatMap((id) => getCareerOrigin(id).varzeaTeams)
    .map(varzeaClubRef)

/** Estados vizinhos para quando a origem tem poucos clubes reais com base forte. */
const NEARBY_STATES: Record<string, string[]> = {
  SP: ['SP', 'RJ', 'MG', 'PR'],
  RJ: ['RJ', 'SP', 'MG'],
  PE: ['PE', 'PB', 'RN', 'AL', 'CE', 'BA'],
  RS: ['RS', 'SC', 'PR'],
  PA: ['PA', 'AM', 'MA', 'CE'],
  GO: ['GO', 'DF', 'MG', 'MT'],
  MG: ['MG', 'SP', 'RJ', 'GO'],
}

/**
 * Clubes reais com categoria de base acessível para a origem: primeiro do próprio estado,
 * depois dos vizinhos, do maior para o menor. `divisions` limita o nível da peneira.
 */
export const academyClubsFor = (originId: CareerOriginId, divisions: CareerTrialDef['divisions']): RealClub[] => {
  const states = NEARBY_STATES[getCareerOrigin(originId).state] ?? [getCareerOrigin(originId).state]
  const seen = new Set<string>()
  const out: RealClub[] = []
  for (const uf of states) {
    for (const club of realClubsOfState(uf)) {
      if (!divisions.includes(club.division) || seen.has(club.id)) continue
      seen.add(club.id)
      out.push(club)
    }
  }
  if (out.length > 0) return out
  return divisions.flatMap((d) => realClubsOf(d)).sort((a, b) => b.prestige - a.prestige)
}

/** Peneiras disponíveis. Clubes reais só como cenário esportivo (aprovado ou dispensado). */
export const CAREER_TRIALS: CareerTrialDef[] = [
  {
    id: 'peneira-regional',
    name: 'Peneira regional',
    description: 'Duzentos garotos, dois campos e um preparador com prancheta. Clubes de Série C e D da região.',
    divisions: ['serie-c', 'serie-d'],
    minOverall: 38,
    baseChance: 0.35,
    energyCost: 30,
    cashCost: 40,
    maxAge: 19,
  },
  {
    id: 'peneira-serie-b',
    name: 'Avaliação na base de clube da Série B',
    description: 'Uma semana de testes no CT, com jogo-treino contra o sub-17 da casa.',
    divisions: ['serie-b'],
    minOverall: 42,
    baseChance: 0.28,
    energyCost: 40,
    cashCost: 120,
    maxAge: 18,
  },
  {
    id: 'peneira-gigante',
    name: 'Peneira em clube da Série A',
    description: 'Fila na porta do CT desde as cinco da manhã. Quem passa vira assunto no bairro inteiro.',
    divisions: ['serie-a'],
    minOverall: 46,
    baseChance: 0.2,
    energyCost: 50,
    cashCost: 200,
    maxAge: 17,
  },
  {
    id: 'convite-olheiro',
    name: 'Convite de olheiro',
    description: 'Um olheiro viu você na várzea e garantiu uma semana de testes direto no sub-20.',
    divisions: ['serie-a', 'serie-b', 'serie-c'],
    minOverall: 44,
    baseChance: 0.5,
    energyCost: 25,
    cashCost: 0,
    maxAge: 19,
  },
]

export const getCareerTrial = (id: string): CareerTrialDef | undefined => CAREER_TRIALS.find((t) => t.id === id)

/** Chance de aprovação: base no overall mínimo, +4 p.p. por ponto acima, teto de 92%. */
export const trialChance = (trial: CareerTrialDef, overall: number, age: number): number => {
  if (age > trial.maxAge) return 0
  const diff = overall - trial.minOverall
  if (diff < -6) return 0.02
  return Math.min(0.92, Math.max(0.02, trial.baseChance + diff * 0.04))
}

/** Companheiros de elenco reais do clube (vazio para clubes fictícios). */
export const careerTeammates = (club: CareerClubRef): RealPlayer[] => (club.kind === 'real' ? getPlayersByClub(club.id) : [])

/** Rival histórico do clube atual, quando existir no banco. */
export const careerRivalOf = (club: CareerClubRef): CareerClubRef | null => {
  if (club.kind !== 'real') return null
  const real = getRealClub(club.id)
  const rival = real?.rivals.map((id) => getRealClub(id)).find((c): c is RealClub => Boolean(c))
  return rival ? realClubRef(rival) : null
}

// ─── Overall do protagonista ─────────────────────────────────────────────────

/** Peso de cada atributo no overall por posição (cada linha soma 1). */
export const CAREER_POSITION_WEIGHTS: Record<Position, Partial<Record<AttributeKey, number>>> = {
  GOL: { reflexos: 0.55, fisico: 0.15, passe: 0.1, cabeceio: 0.1, velocidade: 0.1 },
  ZAG: { marcacao: 0.35, cabeceio: 0.25, fisico: 0.2, velocidade: 0.1, passe: 0.1 },
  LAT: { velocidade: 0.25, marcacao: 0.2, passe: 0.2, drible: 0.15, fisico: 0.15, finalizacao: 0.05 },
  VOL: { marcacao: 0.3, passe: 0.3, fisico: 0.2, velocidade: 0.1, cabeceio: 0.1 },
  MEI: { passe: 0.35, drible: 0.25, finalizacao: 0.2, velocidade: 0.1, fisico: 0.1 },
  PNT: { velocidade: 0.3, drible: 0.3, finalizacao: 0.2, passe: 0.15, fisico: 0.05 },
  ATA: { finalizacao: 0.4, cabeceio: 0.15, fisico: 0.15, drible: 0.15, velocidade: 0.15 },
}

export const careerOverall = (position: Position, attributes: PlayerAttributes): number => {
  const weights = CAREER_POSITION_WEIGHTS[position]
  let total = 0
  let sum = 0
  for (const [key, w] of Object.entries(weights) as [AttributeKey, number][]) {
    total += attributes[key] * w
    sum += w
  }
  return Math.round(total / Math.max(0.0001, sum))
}
