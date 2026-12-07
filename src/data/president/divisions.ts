import type { ClubColors, Division, DivisionId, LeagueDivisionId, LeagueRules, PresidentResources } from '../../types/president'

export const DIVISIONS: Division[] = [
  { id: 'serie-d', name: 'Campeonato Brasileiro Série D', short: 'Série D', tier: 4 },
  { id: 'serie-c', name: 'Campeonato Brasileiro Série C', short: 'Série C', tier: 3 },
  { id: 'serie-b', name: 'Campeonato Brasileiro Série B', short: 'Série B', tier: 2 },
  { id: 'serie-a', name: 'Campeonato Brasileiro Série A', short: 'Série A', tier: 1 },
  { id: 'libertadores', name: 'Copa Libertadores', short: 'Libertadores', tier: 0 },
]

export const LEAGUE_ORDER: LeagueDivisionId[] = ['serie-d', 'serie-c', 'serie-b', 'serie-a']

export const LEAGUE_RULES: Record<LeagueDivisionId, LeagueRules> = {
  'serie-d': { id: 'serie-d', promote: 2, relegate: 0, libertadoresSpots: 0, tvPerRound: 28000, ticketPrice: 12, championPrize: 150000, baseStrength: [44, 54] },
  'serie-c': { id: 'serie-c', promote: 2, relegate: 2, libertadoresSpots: 0, tvPerRound: 90000, ticketPrice: 22, championPrize: 600000, baseStrength: [51, 60] },
  'serie-b': { id: 'serie-b', promote: 2, relegate: 2, libertadoresSpots: 0, tvPerRound: 300000, ticketPrice: 38, championPrize: 3000000, baseStrength: [57, 66] },
  'serie-a': { id: 'serie-a', promote: 0, relegate: 2, libertadoresSpots: 3, tvPerRound: 1500000, ticketPrice: 75, championPrize: 25000000, baseStrength: [64, 77] },
}

export const getDivision = (id: DivisionId): Division => {
  const division = DIVISIONS.find((d) => d.id === id)
  if (!division) throw new Error(`Divisão desconhecida: ${id}`)
  return division
}

/** Escala de valores monetários (crises, política) por divisão. */
export const DIVISION_SCALE: Record<LeagueDivisionId, number> = {
  'serie-d': 1,
  'serie-c': 3,
  'serie-b': 10,
  'serie-a': 40,
}

export const PRESIDENT_STARTING_RESOURCES: PresidentResources = {
  clubVault: 300000,
  personalWealth: 20000,
  politicalEnergy: 100,
  maxPoliticalEnergy: 100,
  approval: 50,
  mediaPressure: 20,
  investigation: 0,
}

export const IMPEACHMENT_THRESHOLD = 15
export const ROUNDS_PER_SEASON = 18
export const POLITICAL_ENERGY_PER_ROUND = 30
export const STARTING_DEBT = 400000
export const DEBT_INTEREST_PER_ROUND = 0.015
export const STARTING_FAN_BASE = 18000

export const CLUB_COLOR_PRESETS: { name: string; colors: ClubColors }[] = [
  { name: 'Alvinegro', colors: { primary: '#fafafa', secondary: '#18181b' } },
  { name: 'Rubro-Negro', colors: { primary: '#dc2626', secondary: '#18181b' } },
  { name: 'Alviverde', colors: { primary: '#16a34a', secondary: '#fafafa' } },
  { name: 'Tricolor', colors: { primary: '#dc2626', secondary: '#1d4ed8' } },
  { name: 'Celeste', colors: { primary: '#0ea5e9', secondary: '#fafafa' } },
  { name: 'Grená', colors: { primary: '#7f1d1d', secondary: '#fafafa' } },
]

export const SUGGESTED_CLUBS: { name: string; short: string }[] = [
  { name: 'Sport Clube Operário Paulista', short: 'OPE' },
  { name: 'Esporte Clube Ferroviário', short: 'FER' },
  { name: 'Associação Atlética Industrial', short: 'IND' },
  { name: 'Clube Atlético Princesa do Vale', short: 'PRV' },
]
