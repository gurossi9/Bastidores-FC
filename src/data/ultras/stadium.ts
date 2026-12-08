import type { RealClub } from '../../types/clubs'
import type { UltrasSectorTypeDef, UltrasSectorTypeId, UltrasStadium, UltrasStadiumSector } from '../../types/ultras'
import { getRealClub } from '../realClubs'

/**
 * Tipos de setor. Os nomes oficiais dos setores de cada estádio real não são usados:
 * o jogo divide a capacidade real do estádio em setores genéricos (Norte, Sul, Leste, Oeste).
 */
export const ULTRAS_SECTOR_TYPES: UltrasSectorTypeDef[] = [
  {
    id: 'visitante',
    name: 'Setor visitante',
    description: 'O canto reservado à torcida de fora. Em casa, ninguém quer ficar aqui.',
    capacityShare: 0.08,
    ticketFactor: 1,
    visibility: 0.2,
    festaPerMatch: 0,
    minRespect: 0,
    minMembers: 0,
    minDiretoria: 0,
    rank: 0,
  },
  {
    id: 'cadeira',
    name: 'Cadeiras numeradas',
    description: 'Lugar marcado, preço alto e vizinho reclamando de quem fica de pé.',
    capacityShare: 0.14,
    ticketFactor: 2.2,
    visibility: 0.35,
    festaPerMatch: 0.5,
    minRespect: 0,
    minMembers: 0,
    minDiretoria: 0,
    rank: 1,
  },
  {
    id: 'lateral',
    name: 'Arquibancada lateral',
    description: 'Boa visão do jogo, mas a festa se perde no meio do torcedor comum.',
    capacityShare: 0.2,
    ticketFactor: 1.3,
    visibility: 0.5,
    festaPerMatch: 1,
    minRespect: 10,
    minMembers: 50,
    minDiretoria: 20,
    rank: 2,
  },
  {
    id: 'popular',
    name: 'Setor popular',
    description: 'Ingresso barato, concreto e gente que canta. O começo de toda organizada.',
    capacityShare: 0.16,
    ticketFactor: 0.6,
    visibility: 0.55,
    festaPerMatch: 1.5,
    minRespect: 15,
    minMembers: 100,
    minDiretoria: 25,
    rank: 3,
  },
  {
    id: 'atras-do-gol',
    name: 'Atrás do gol',
    description: 'O setor das organizadas: bandeirão, bateria e câmera da TV apontada para lá.',
    capacityShare: 0.22,
    ticketFactor: 0.8,
    visibility: 0.85,
    festaPerMatch: 2.5,
    minRespect: 35,
    minMembers: 700,
    minDiretoria: 40,
    rank: 4,
  },
  {
    id: 'central-popular',
    name: 'Coração da arquibancada',
    description: 'O miolo do setor atrás do gol, de frente para a câmera principal. Só a maior organizada do clube.',
    capacityShare: 0.12,
    ticketFactor: 0.8,
    visibility: 1,
    festaPerMatch: 3.5,
    minRespect: 65,
    minMembers: 5000,
    minDiretoria: 55,
    rank: 5,
  },
]

const TYPE_BY_ID = new Map(ULTRAS_SECTOR_TYPES.map((t) => [t.id, t]))

export const getSectorType = (id: UltrasSectorTypeId): UltrasSectorTypeDef => {
  const type = TYPE_BY_ID.get(id)
  if (!type) throw new Error(`Tipo de setor desconhecido: ${id}`)
  return type
}

/** Rótulo cardinal de cada setor no estádio genérico. */
const SECTOR_LAYOUT: { typeId: UltrasSectorTypeId; label: string }[] = [
  { typeId: 'central-popular', label: 'Norte' },
  { typeId: 'atras-do-gol', label: 'Norte' },
  { typeId: 'popular', label: 'Sul' },
  { typeId: 'lateral', label: 'Leste' },
  { typeId: 'cadeira', label: 'Oeste' },
  { typeId: 'visitante', label: 'Visitantes' },
]

const buildSectors = (club: RealClub): UltrasStadiumSector[] => {
  const totalShare = ULTRAS_SECTOR_TYPES.reduce((s, t) => s + t.capacityShare, 0)
  return SECTOR_LAYOUT.map(({ typeId, label }) => {
    const type = getSectorType(typeId)
    const capacity = Math.max(150, Math.round((club.capacity * type.capacityShare) / totalShare / 10) * 10)
    const name = typeId === 'visitante' ? type.name : `${type.name} ${label}`
    return { id: `${club.id}:${typeId}`, typeId, label, name, capacity }
  })
}

const STADIUM_CACHE = new Map<string, UltrasStadium>()

/** Estádio real do clube dividido nos setores do jogo (capacidade real repartida). */
export const stadiumFor = (clubId: string): UltrasStadium | null => {
  const cached = STADIUM_CACHE.get(clubId)
  if (cached) return cached
  const club = getRealClub(clubId)
  if (!club) return null
  const stadium: UltrasStadium = {
    clubId: club.id,
    name: club.stadium,
    city: club.city,
    capacity: club.capacity,
    sectors: buildSectors(club),
  }
  STADIUM_CACHE.set(clubId, stadium)
  return stadium
}

/** Setor de um estádio pelo id (`<clube>:<tipo>`). */
export const findStadiumSector = (sectorId: string | null | undefined): UltrasStadiumSector | null => {
  if (!sectorId) return null
  const [clubId] = sectorId.split(':')
  if (!clubId) return null
  return stadiumFor(clubId)?.sectors.find((s) => s.id === sectorId) ?? null
}

/** Setor em que a organizada começa (popular; em estádio pequeno, a lateral). */
export const startingSectorId = (clubId: string): string | null => {
  const stadium = stadiumFor(clubId)
  if (!stadium) return null
  return `${clubId}:${stadium.capacity < 12_000 ? 'lateral' : 'popular'}`
}

export interface SectorRequirementCheck {
  ok: boolean
  missing: string[]
}

/** O que falta para a organizada pleitear um setor com a diretoria. */
export const sectorRequirements = (
  typeId: UltrasSectorTypeId,
  ctx: { members: number; respect: number; diretoria: number },
): SectorRequirementCheck => {
  const t = getSectorType(typeId)
  const missing: string[] = []
  if (typeId === 'visitante') missing.push('Setor visitante não pode ser a casa da organizada')
  if (ctx.members < t.minMembers) missing.push(`${t.minMembers.toLocaleString('pt-BR')} membros`)
  if (ctx.respect < t.minRespect) missing.push(`respeito ${t.minRespect}`)
  if (ctx.diretoria < t.minDiretoria) missing.push(`relação com a diretoria ${t.minDiretoria}`)
  return { ok: missing.length === 0, missing }
}

/** Quantos membros da organizada cabem no setor (limite físico da presença em casa). */
export const sectorHoldsMembers = (sectorId: string | null | undefined, members: number): number => {
  const sector = findStadiumSector(sectorId)
  if (!sector) return 0
  return Math.min(members, sector.capacity)
}
