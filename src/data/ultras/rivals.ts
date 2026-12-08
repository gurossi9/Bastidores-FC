import type { RealClub } from '../../types/clubs'
import type { UltrasFixture, UltrasRivalGroup } from '../../types/ultras'
import { derbyName, getRealClub, isRealDerby, realClubsOf } from '../realClubs'
import { ULTRAS_MATCH_WEEKS } from './ranks'

/**
 * Organizadas rivais: sempre fictícias. O clube rival é real (rivalidade esportiva do banco),
 * mas o nome da torcida é montado de listas inventadas e nunca coincide de propósito com uma real.
 */
const RIVAL_PREFIXES = ['Frente', 'Brigada da Festa', 'Turma', 'Coletivo', 'Ala', 'Bonde', 'Galera', 'Corrente'] as const
const RIVAL_SUFFIXES = ['do Concreto', 'da Rua de Cima', 'Imortal da Geral', 'do Viaduto', 'da Ladeira', 'do Apito', 'Bairro Novo', 'da Fumaça Azul'] as const

const hash = (text: string): number => {
  let h = 2166136261
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return Math.abs(h)
}

/** Nome fictício e estável da principal organizada de um clube rival. */
export const rivalUltrasName = (rivalClubId: string): { name: string; short: string } => {
  const h = hash(rivalClubId)
  const prefix = RIVAL_PREFIXES[h % RIVAL_PREFIXES.length]
  const suffix = RIVAL_SUFFIXES[Math.floor(h / RIVAL_PREFIXES.length) % RIVAL_SUFFIXES.length]
  const name = `${prefix} ${suffix}`
  const short = name
    .split(' ')
    .filter((w) => w.length > 2)
    .map((w) => w[0]?.toUpperCase() ?? '')
    .join('')
    .slice(0, 4)
  return { name, short: short || 'RIV' }
}

const toRivalGroup = (ownClubId: string, rival: RealClub, baseTension: number): UltrasRivalGroup => {
  const { name, short } = rivalUltrasName(rival.id)
  return {
    id: `rival:${rival.id}`,
    clubId: rival.id,
    name,
    short,
    strength: Math.max(10, Math.min(100, Math.round(rival.prestige * 0.9))),
    derbyName: derbyName(ownClubId, rival.id),
    tension: baseTension,
  }
}

/**
 * Rivais da organizada: clubes rivais declarados no banco e os outros clubes da mesma cidade.
 * O primeiro da lista é o rival principal (clássico com nome popular tem prioridade).
 */
export const rivalsFor = (clubId: string): UltrasRivalGroup[] => {
  const club = getRealClub(clubId)
  if (!club) return []
  const ids = new Set<string>(club.rivals)
  for (const other of realClubsOf(club.division)) {
    if (other.id !== club.id && isRealDerby(club, other)) ids.add(other.id)
  }
  const rivals = [...ids]
    .map((id) => getRealClub(id))
    .filter((c): c is RealClub => Boolean(c))
    .sort((a, b) => {
      const named = Number(Boolean(derbyName(club.id, b.id))) - Number(Boolean(derbyName(club.id, a.id)))
      return named !== 0 ? named : b.prestige - a.prestige
    })
  return rivals.map((r, i) => toRivalGroup(club.id, r, i === 0 ? 40 : 25))
}

/** Clubes que podem ter organizada no modo: só brasileiros (o calendário é o do Brasileirão). */
export const ULTRAS_CLUB_CHOICES = (): RealClub[] =>
  (['serie-a', 'serie-b', 'serie-c', 'serie-d'] as const).flatMap((d) => realClubsOf(d).sort((a, b) => b.prestige - a.prestige))

/** Clubes da mesma competição que o clube enfrenta na temporada (a própria divisão do banco). */
export const ultrasOpponentsFor = (clubId: string): RealClub[] => {
  const club = getRealClub(clubId)
  if (!club) return []
  return realClubsOf(club.division).filter((c) => c.id !== club.id)
}

const COMPETITION_NAMES: Record<RealClub['division'], string> = {
  'serie-a': 'Brasileirão Série A',
  'serie-b': 'Brasileirão Série B',
  'serie-c': 'Brasileirão Série C',
  'serie-d': 'Brasileirão Série D',
  'sul-americano': 'Liga nacional',
}

/**
 * Calendário de pontos corridos da temporada: cada adversário uma vez em casa e uma fora,
 * espalhados pelas semanas de jogo. Determinístico pela semente (mesma temporada = mesmo calendário).
 */
export const buildUltrasFixtures = (clubId: string, season: number, seed = 0): UltrasFixture[] => {
  const club = getRealClub(clubId)
  if (!club) return []
  const opponents = ultrasOpponentsFor(clubId)
  if (opponents.length === 0) return []
  const rounds: { opponent: RealClub; home: boolean }[] = []
  for (const o of opponents) {
    rounds.push({ opponent: o, home: true })
    rounds.push({ opponent: o, home: false })
  }
  // Embaralhamento determinístico (LCG) para não repetir o mesmo rival em sequência.
  let state = (hash(`${clubId}:${season}`) + seed) % 2147483647 || 1
  const next = (): number => {
    state = (state * 48271) % 2147483647
    return state / 2147483647
  }
  for (let i = rounds.length - 1; i > 0; i--) {
    const j = Math.floor(next() * (i + 1))
    const a = rounds[i]
    const b = rounds[j]
    if (a && b) {
      rounds[i] = b
      rounds[j] = a
    }
  }
  // Uma partida por semana: divisões com mais de 20 clubes ficam com 38 rodadas sorteadas.
  const season38 = rounds.slice(0, ULTRAS_MATCH_WEEKS)
  const firstWeek = 4
  return season38.map((r, i) => {
    const week = firstWeek + Math.floor((i * ULTRAS_MATCH_WEEKS) / season38.length)
    const isDerby = isRealDerby(club, r.opponent)
    return {
      id: `${season}-${week}-${r.opponent.id}`,
      season,
      week,
      competition: COMPETITION_NAMES[club.division],
      opponentClubId: r.opponent.id,
      home: r.home,
      isDerby,
      derbyName: derbyName(club.id, r.opponent.id),
      importance: isDerby ? 2 : 1,
    }
  })
}
