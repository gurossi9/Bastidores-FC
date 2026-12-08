import type { CareerRole, CareerTier, CareerTierId } from '../../types/playerCareer'

/**
 * Degraus da carreira. Os salários usam a mesma escala dos elencos reais (`realPlayerBuild.ts`):
 * R$ por mês, do "dinheiro da condução" da várzea ao contrato europeu.
 */
export const CAREER_TIERS: CareerTier[] = [
  {
    id: 'varzea',
    index: 0,
    name: 'Várzea',
    short: 'Várzea',
    description: 'Campo de terra, chuteira emprestada e olheiro escondido atrás do alambrado.',
    overallRange: [30, 46],
    salaryRange: [0, 600],
    matchesPerSeason: 20,
    weeksPerSeason: 30,
    famePerGoodMatch: 1,
    fameCap: 15,
    realDivisions: [],
    scoutedAtOverall: 42,
    next: 'base',
  },
  {
    id: 'base',
    index: 1,
    name: 'Categoria de base',
    short: 'Base',
    description: 'Alojamento, escola de manhã, treino à tarde e o sonho de subir para o profissional.',
    overallRange: [40, 56],
    salaryRange: [1500, 6000],
    matchesPerSeason: 24,
    weeksPerSeason: 34,
    famePerGoodMatch: 1,
    fameCap: 25,
    realDivisions: ['serie-a', 'serie-b', 'serie-c'],
    scoutedAtOverall: 52,
    next: 'serie-d',
  },
  {
    id: 'serie-d',
    index: 2,
    name: 'Série D',
    short: 'Série D',
    description: 'Ônibus de 14 horas, salário que atrasa e estádio com arquibancada de madeira.',
    overallRange: [44, 56],
    salaryRange: [3000, 18000],
    matchesPerSeason: 26,
    weeksPerSeason: 34,
    famePerGoodMatch: 1,
    fameCap: 30,
    realDivisions: ['serie-d'],
    scoutedAtOverall: 54,
    next: 'serie-c',
  },
  {
    id: 'serie-c',
    index: 3,
    name: 'Série C',
    short: 'Série C',
    description: 'Transmissão na TV fechada, torcida exigente e o primeiro carro financiado.',
    overallRange: [50, 61],
    salaryRange: [8000, 45000],
    matchesPerSeason: 30,
    weeksPerSeason: 36,
    famePerGoodMatch: 2,
    fameCap: 40,
    realDivisions: ['serie-c'],
    scoutedAtOverall: 59,
    next: 'serie-b',
  },
  {
    id: 'serie-b',
    index: 4,
    name: 'Série B',
    short: 'Série B',
    description: 'Vitrine nacional: 38 rodadas, clube grande caído e olheiro da Série A na tribuna.',
    overallRange: [56, 67],
    salaryRange: [20000, 160000],
    matchesPerSeason: 38,
    weeksPerSeason: 38,
    famePerGoodMatch: 2,
    fameCap: 55,
    realDivisions: ['serie-b'],
    scoutedAtOverall: 65,
    next: 'serie-a',
  },
  {
    id: 'serie-a',
    index: 5,
    name: 'Série A',
    short: 'Série A',
    description: 'Maracanã lotado, mesa redonda falando seu nome e a Seleção de olho.',
    overallRange: [63, 80],
    salaryRange: [80000, 1500000],
    matchesPerSeason: 46,
    weeksPerSeason: 42,
    famePerGoodMatch: 3,
    fameCap: 85,
    realDivisions: ['serie-a'],
    scoutedAtOverall: 74,
    next: 'europa',
  },
  {
    id: 'sul-americano',
    index: 5,
    name: 'Futebol sul-americano',
    short: 'América do Sul',
    description: 'Bombonera, Centenário e Libertadores na veia: catimba, vento e pressão.',
    overallRange: [62, 78],
    salaryRange: [60000, 900000],
    matchesPerSeason: 44,
    weeksPerSeason: 42,
    famePerGoodMatch: 3,
    fameCap: 80,
    realDivisions: ['sul-americano'],
    scoutedAtOverall: 74,
    next: 'europa',
  },
  {
    id: 'europa',
    index: 7,
    name: 'Futebol europeu',
    short: 'Europa',
    description: 'Inverno, idioma novo e salário em euro. Daqui só se olha para a Bola de Ouro.',
    overallRange: [70, 92],
    salaryRange: [400000, 6000000],
    matchesPerSeason: 50,
    weeksPerSeason: 44,
    famePerGoodMatch: 4,
    fameCap: 100,
    realDivisions: [],
    scoutedAtOverall: 99,
    next: null,
  },
]

const BY_ID = new Map(CAREER_TIERS.map((t) => [t.id, t]))

export const getCareerTier = (id: CareerTierId): CareerTier => {
  const tier = BY_ID.get(id)
  if (!tier) throw new Error(`Patamar de carreira desconhecido: ${id}`)
  return tier
}

export const isCareerTierId = (value: unknown): value is CareerTierId => typeof value === 'string' && BY_ID.has(value as CareerTierId)

/** `a` está no mesmo patamar ou acima de `b`? */
export const tierAtLeast = (a: CareerTierId, b: CareerTierId): boolean => getCareerTier(a).index >= getCareerTier(b).index

export const nextCareerTier = (id: CareerTierId): CareerTier | null => {
  const next = getCareerTier(id).next
  return next ? getCareerTier(next) : null
}

export const CAREER_ROLE_LABELS: Record<CareerRole, string> = {
  titular: 'Titular absoluto',
  rodizio: 'Rodízio',
  reserva: 'Reserva',
  promessa: 'Promessa da base',
  encostado: 'Encostado',
}

/** Fração da faixa salarial e da minutagem por papel no elenco. */
export const CAREER_ROLE_WEIGHT: Record<CareerRole, { salary: number; minutes: number }> = {
  titular: { salary: 1, minutes: 0.9 },
  rodizio: { salary: 0.65, minutes: 0.55 },
  reserva: { salary: 0.4, minutes: 0.25 },
  promessa: { salary: 0.2, minutes: 0.15 },
  encostado: { salary: 0.3, minutes: 0 },
}

/** Salário de referência para um papel num patamar (o clube ainda ajusta pelo overall). */
export const referenceSalary = (tier: CareerTierId, role: CareerRole): number => {
  const [min, max] = getCareerTier(tier).salaryRange
  return Math.round((min + (max - min) * CAREER_ROLE_WEIGHT[role].salary) / 100) * 100
}

/** Papel provável no elenco a partir do overall do atleta e da faixa do patamar. */
export const expectedRole = (tier: CareerTierId, overall: number, age: number): CareerRole => {
  const [min, max] = getCareerTier(tier).overallRange
  const pos = (overall - min) / Math.max(1, max - min)
  if (pos >= 0.6) return 'titular'
  if (pos >= 0.35) return 'rodizio'
  if (age <= 19) return 'promessa'
  return pos >= 0.1 ? 'reserva' : 'encostado'
}

/** Idade em que a carreira normalmente termina e a partir da qual o físico cai. */
export const CAREER_DECLINE_AGE = 31
export const CAREER_MAX_AGE = 40
export const CAREER_START_AGE = 15
