import type { RealClub } from '../../types/clubs'
import type { UltrasCaravanPlan, UltrasRankId, UltrasTransportDef, UltrasTransportId } from '../../types/ultras'
import { derbyName, getRealClub, isRealDerby } from '../realClubs'
import { rankAtLeast } from './ranks'

/**
 * Coordenadas aproximadas (latitude, longitude) das cidades dos clubes reais do banco.
 * Servem só para estimar a distância da caravana (linha reta × fator de estrada).
 */
export const CITY_COORDINATES: Record<string, [lat: number, lon: number]> = {
  'Anápolis': [-16.33, -48.95],
  'Aparecida de Goiânia': [-16.82, -49.24],
  'Aracaju': [-10.91, -37.07],
  'Araraquara': [-21.79, -48.18],
  'Assunção': [-25.26, -57.58],
  'Avellaneda': [-34.66, -58.37],
  'Belo Horizonte': [-19.92, -43.94],
  'Belém': [-1.46, -48.49],
  'Bragança Paulista': [-22.95, -46.54],
  'Brusque': [-27.1, -48.92],
  'Buenos Aires': [-34.6, -58.38],
  'Campina Grande': [-7.23, -35.88],
  'Campinas': [-22.91, -47.06],
  'Caxias do Sul': [-29.17, -51.18],
  'Chapecó': [-27.1, -52.62],
  'Criciúma': [-28.68, -49.37],
  'Cuiabá': [-15.6, -56.1],
  'Curitiba': [-25.43, -49.27],
  'Erechim': [-27.63, -52.27],
  'Florianópolis': [-27.6, -48.55],
  'Fortaleza': [-3.73, -38.53],
  'Gama': [-16.02, -48.06],
  'Goiânia': [-16.68, -49.25],
  'Itabaiana': [-10.68, -37.43],
  'Itajaí': [-26.91, -48.66],
  'Itu': [-23.26, -47.3],
  'Joinville': [-26.3, -48.85],
  'João Pessoa': [-7.12, -34.86],
  'La Plata': [-34.92, -57.95],
  'Limeira': [-22.56, -47.4],
  'Londrina': [-23.31, -51.16],
  'Maceió': [-9.67, -35.74],
  'Manaus': [-3.12, -60.02],
  'Maringá': [-23.42, -51.94],
  'Medellín': [6.25, -75.56],
  'Mirassol': [-20.82, -49.52],
  'Montevidéu': [-34.9, -56.16],
  'Natal': [-5.79, -35.21],
  'Nova Iguaçu': [-22.76, -43.45],
  'Novo Horizonte': [-21.47, -49.22],
  'Pelotas': [-31.77, -52.34],
  'Piracicaba': [-22.73, -47.65],
  'Ponta Grossa': [-25.09, -50.16],
  'Porto Alegre': [-30.03, -51.23],
  'Quito': [-0.18, -78.47],
  'Recife': [-8.05, -34.88],
  'Ribeirão Preto': [-21.18, -47.81],
  'Rio Branco': [-9.97, -67.81],
  'Rio de Janeiro': [-22.91, -43.17],
  'Salvador': [-12.97, -38.5],
  'Sangolquí': [-0.31, -78.45],
  'Santiago': [-33.45, -70.67],
  'Santo André': [-23.66, -46.53],
  'Santos': [-23.96, -46.33],
  'São Bernardo do Campo': [-23.69, -46.56],
  'São João del-Rei': [-21.14, -44.26],
  'São Luís': [-2.53, -44.3],
  'São Paulo': [-23.55, -46.63],
  'Teresina': [-5.09, -42.8],
  'Tombos': [-20.91, -42.02],
  'Volta Redonda': [-22.52, -44.1],
}

/** Fator médio entre linha reta e estrada. */
export const ROAD_FACTOR = 1.25
/** Distância usada quando os dois clubes são da mesma cidade (deslocamento urbano). */
export const SAME_CITY_KM = 15

const toRad = (deg: number): number => (deg * Math.PI) / 180

const haversineKm = (a: [number, number], b: [number, number]): number => {
  const R = 6371
  const dLat = toRad(b[0] - a[0])
  const dLon = toRad(b[1] - a[1])
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(a[0])) * Math.cos(toRad(b[0])) * Math.sin(dLon / 2) ** 2
  return 2 * R * Math.asin(Math.min(1, Math.sqrt(h)))
}

/** Distância de estrada estimada entre duas cidades (km). `null` se alguma não estiver no mapa. */
export const distanceBetweenCities = (from: string, to: string): number | null => {
  if (from === to) return SAME_CITY_KM
  const a = CITY_COORDINATES[from]
  const b = CITY_COORDINATES[to]
  if (!a || !b) return null
  return Math.max(SAME_CITY_KM, Math.round(haversineKm(a, b) * ROAD_FACTOR))
}

/** Distância de estrada entre as cidades de dois clubes reais (fallback de 600 km se faltar coordenada). */
export const distanceBetweenClubs = (fromClubId: string, toClubId: string): number => {
  const a = getRealClub(fromClubId)
  const b = getRealClub(toClubId)
  if (!a || !b) return 600
  return distanceBetweenCities(a.city, b.city) ?? 600
}

// ─── Meios de transporte ────────────────────────────────────────────────────

export const ULTRAS_TRANSPORTS: UltrasTransportDef[] = [
  {
    id: 'vans',
    name: 'Vans alugadas',
    description: 'Quinze por van, isopor no corredor e parada em todo posto da estrada.',
    seatsPerUnit: 15,
    costPerUnit: 400,
    costPerKm: 4,
    speedKmh: 75,
    maxDistanceKm: 700,
    minDistanceKm: 0,
    incidentRisk: 0.08,
    minRank: 'bonde',
  },
  {
    id: 'onibus-fretado',
    name: 'Ônibus fretado',
    description: 'Empresa cadastrada, motorista descansado e lista de passageiros na mão.',
    seatsPerUnit: 46,
    costPerUnit: 1_200,
    costPerKm: 9,
    speedKmh: 70,
    maxDistanceKm: 3_200,
    minDistanceKm: 60,
    incidentRisk: 0.05,
    minRank: 'setor',
  },
  {
    id: 'comboio',
    name: 'Comboio com escolta',
    description: 'Vários ônibus juntos, ponto de encontro combinado com a PM e chegada em bloco.',
    seatsPerUnit: 46,
    costPerUnit: 1_500,
    costPerKm: 10,
    speedKmh: 60,
    maxDistanceKm: 3_200,
    minDistanceKm: 60,
    incidentRisk: 0.02,
    minRank: 'organizada',
  },
  {
    id: 'voo-comercial',
    name: 'Voo comercial em grupo',
    description: 'Pacote com companhia aérea: só para os que podem pagar, mas chega em qualquer canto.',
    seatsPerUnit: 1,
    costPerUnit: 250,
    costPerKm: 0.45,
    speedKmh: 600,
    maxDistanceKm: 6_000,
    minDistanceKm: 900,
    incidentRisk: 0.01,
    minRank: 'organizada',
  },
  {
    id: 'aviao-fretado',
    name: 'Avião fretado',
    description: 'Um avião inteiro com as cores da organizada. Só para final e Libertadores.',
    seatsPerUnit: 180,
    costPerUnit: 60_000,
    costPerKm: 55,
    speedKmh: 700,
    maxDistanceKm: 6_000,
    minDistanceKm: 900,
    incidentRisk: 0.01,
    minRank: 'nacional',
  },
]

export const getTransport = (id: UltrasTransportId): UltrasTransportDef => {
  const transport = ULTRAS_TRANSPORTS.find((t) => t.id === id)
  if (!transport) throw new Error(`Transporte desconhecido: ${id}`)
  return transport
}

/** Transportes possíveis para uma distância e um patamar. */
export const transportsFor = (distanceKm: number, rank: UltrasRankId): UltrasTransportDef[] =>
  ULTRAS_TRANSPORTS.filter(
    (t) => distanceKm >= t.minDistanceKm && distanceKm <= t.maxDistanceKm && rankAtLeast(rank, t.minRank),
  )

/** Respeito ganho por caravana: cresce com a distância e dobra em clássico. */
export const caravanRespect = (distanceKm: number, travelers: number, derby: boolean): number => {
  const base = 1 + Math.min(6, distanceKm / 400) + Math.min(4, travelers / 250)
  return Math.round(base * (derby ? 2 : 1) * 10) / 10
}

export interface CaravanPlanInput {
  fromClubId: string
  toClubId: string
  transportId: UltrasTransportId
  travelers: number
  /** Organização (0–100) reduz o risco de imprevisto. */
  organization: number
  /** Relação com autoridades (0–100): escolta e liberação reduzem o risco. */
  authorities: number
  /** Multiplicador de custo do estilo/origem (ex.: embaixada do interior = 0,9). */
  costFactor?: number
}

/** Monta a caravana (custo, preço por viajante, horas, respeito e risco). `null` se o transporte não serve. */
export const planCaravan = (input: CaravanPlanInput): UltrasCaravanPlan | null => {
  const dest: RealClub | undefined = getRealClub(input.toClubId)
  if (!dest) return null
  const transport = getTransport(input.transportId)
  const distanceKm = distanceBetweenClubs(input.fromClubId, input.toClubId)
  if (distanceKm < transport.minDistanceKm || distanceKm > transport.maxDistanceKm) return null
  const travelers = Math.max(1, Math.floor(input.travelers))
  const units = Math.max(1, Math.ceil(travelers / transport.seatsPerUnit))
  // Ida e volta.
  const rawCost = units * (transport.costPerUnit + transport.costPerKm * distanceKm * 2)
  const cost = Math.round(rawCost * (input.costFactor ?? 1))
  const hours = Math.round((distanceKm / transport.speedKmh) * 10) / 10
  const from = getRealClub(input.fromClubId)
  const isDerby = from ? isRealDerby(from, dest) : false
  const reduction = 1 - Math.min(0.7, (input.organization + input.authorities) / 300)
  const incidentChance = Math.round(transport.incidentRisk * reduction * (isDerby ? 1.6 : 1) * 1000) / 1000
  return {
    destinationClubId: dest.id,
    destinationCity: dest.city,
    distanceKm,
    transportId: transport.id,
    travelers,
    units,
    cost,
    pricePerTraveler: Math.ceil(cost / travelers),
    hours,
    respectGain: caravanRespect(distanceKm, travelers, isDerby),
    incidentChance,
    isDerby,
    derbyName: derbyName(input.fromClubId, input.toClubId),
  }
}
