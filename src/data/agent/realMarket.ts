import { DEFAULT_FORM, defaultClauses, personalityFromId, seeded } from '../../lib/football'
import { chance, pick, randInt, uid } from '../../lib/random'
import { GAME_POSITION } from '../../lib/realSquad'
import type { AgentPlayer, RegionId, ScoutedPlayer } from '../../types/agent'
import type { RealClub, RealClubDivision, RealPlayer } from '../../types/clubs'
import { getRealClub, REAL_CLUBS, realClubsOf } from '../realClubs'
import { REAL_DATA_SEASON, REAL_PLAYERS } from '../realPlayers'
import { createScouted, playerMarketSalary, playerMarketValue, SCOUTED_LIFETIME_MS, signingFeeFor } from './players'
import { CLUBS_BY_REGION, getRegion } from './regions'

/**
 * Mercado real do Empresário (Ciclo 19).
 *
 * Clubes compradores, clubes dos atletas observados e promessas Sub-23 vêm do banco de clubes e
 * elencos reais de 2026. A Várzea continua com times de bairro inventados e a Europa com clubes
 * fictícios (o banco não tem clubes europeus). Regra editorial: dinheiro por fora, clubes de
 * fachada e esquemas usam sempre entidades fictícias (`frontClubFor`), nunca um clube real.
 */

/** Divisões reais que alimentam cada região da carreira do atleta. */
export const REGION_REAL_DIVISIONS: Record<RegionId, RealClubDivision[]> = {
  varzea: [],
  estadual: ['serie-c', 'serie-d'],
  'serie-b': ['serie-b'],
  'serie-a': ['serie-a'],
  'america-sul': ['sul-americano'],
  europa: [],
}

/** Região do Empresário onde um clube real joga. */
export const regionOfRealClub = (club: RealClub): RegionId => {
  if (club.division === 'serie-a') return 'serie-a'
  if (club.division === 'serie-b') return 'serie-b'
  if (club.division === 'sul-americano') return 'america-sul'
  return 'estadual'
}

const realClubsOfRegion = (region: RegionId): RealClub[] => REGION_REAL_DIVISIONS[region].flatMap((d) => realClubsOf(d))

/** Clubes que compram/negociam numa região: reais quando a região tem clubes no banco, fictícios na Várzea e na Europa. */
export const buyerClubsFor = (region: RegionId): string[] => {
  const real = realClubsOfRegion(region)
  return real.length > 0 ? real.map((c) => c.name) : CLUBS_BY_REGION[region]
}

/** Sorteia um clube comprador da região, evitando o clube atual do atleta. */
export const pickBuyerClub = (region: RegionId, exclude?: string): string => {
  const list = buyerClubsFor(region)
  const options = list.filter((c) => c !== exclude)
  return pick(options.length > 0 ? options : list)
}

/** É um clube real do banco (pelo nome exibido)? */
export const isRealClubName = (name: string): boolean => {
  const n = name.trim().toLowerCase()
  return REAL_CLUBS.some((c) => c.name.toLowerCase() === n || c.fullName.toLowerCase() === n)
}

/** Clube de fachada para negócios por fora: sempre fictício, da mesma faixa da região. */
export const frontClubFor = (region: RegionId): string => {
  const pool: RegionId = region === 'europa' ? 'europa' : region === 'varzea' ? 'varzea' : 'estadual'
  return `${pick(CLUBS_BY_REGION[pool])} (clube-satélite)`
}

// ── Saves antigos: os clubes fictícios que imitavam clubes reais viram o clube real da mesma faixa.

const LEGACY_REGIONS: RegionId[] = ['estadual', 'serie-b', 'serie-a', 'america-sul']
const LEGACY_NAMES = new Map<string, RegionId>()
for (const region of LEGACY_REGIONS) for (const name of CLUBS_BY_REGION[region]) LEGACY_NAMES.set(name, region)

/** Paródias antigas com equivalente real óbvio na mesma faixa (as demais viram um clube real sorteado de forma estável). */
const LEGACY_EQUIVALENT: Record<string, string> = {
  'Flamenguista FC': 'flamengo',
  'SE Palestrina': 'palmeiras',
  'SC Corinthiano': 'corinthians',
  'Tricolor Paulistano': 'sao-paulo',
  'Grêmio Portoalegrense': 'gremio',
  'Atlético Montanhês': 'atletico-mg',
  'Cruzeiro do Sul EC': 'cruzeiro',
  'Botafogo Carioca': 'botafogo',
  'Criciumense EC': 'criciuma',
  'Náutico Litorâneo': 'nautico',
  'Ponte Velha': 'ponte-preta',
  'River Plateado': 'river-plate',
  'Boca Portenha': 'boca-juniors',
  'Peñarol Oriental': 'penarol',
  'Nacional de Montevidéu': 'nacional',
  'Atlético Paisa': 'atletico-nacional',
  'Olimpia Guaraní': 'olimpia',
}

/** Troca, de forma estável, o nome de um clube fictício antigo pelo de um clube real da mesma região. */
export const migrateLegacyClubName = (name: string): string => {
  const region = LEGACY_NAMES.get(name)
  if (!region) return name
  const equivalent = getRealClub(LEGACY_EQUIVALENT[name])
  if (equivalent) return equivalent.name
  const real = realClubsOfRegion(region)
  if (real.length === 0) return name
  return real[Math.floor(seeded(`legado:${name}`) * real.length)]?.name ?? name
}

// ── Promessas reais (Sub-20/Sub-23) para agenciar

const fold = (s: string): string =>
  s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim()
    .toLowerCase()

/** Nomes e apelidos de todos os jogadores reais (sem acento/caixa). */
const REAL_NAMES = new Set(REAL_PLAYERS.flatMap((p) => [fold(p.name), fold(p.fullName)]))

/** Idade máxima de uma promessa real oferecida à agência. */
export const REAL_PROSPECT_MAX_AGE = 23

/** Chance de a jogada de olheiro achar uma promessa real em vez de um garoto desconhecido. */
export const REAL_SCOUT_CHANCE: Record<RegionId, number> = {
  varzea: 0,
  estadual: 0.6,
  'serie-b': 0.5,
  'serie-a': 0.8,
  'america-sul': 0.55,
  europa: 0,
}

/** Promessas reais de uma região: até 23 anos, com margem de evolução. */
export const realProspectsOf = (region: RegionId, excludeIds: ReadonlySet<string> = new Set()): RealPlayer[] => {
  const divisions = REGION_REAL_DIVISIONS[region]
  if (divisions.length === 0) return []
  return REAL_PLAYERS.filter((p) => {
    if (p.age > REAL_PROSPECT_MAX_AGE || excludeIds.has(p.id) || p.potential - p.overall < 3) return false
    const club = getRealClub(p.clubId)
    return club !== undefined && divisions.includes(club.division)
  })
}

/** Converte um jogador real em atleta observado pela agência (dados esportivos reais; moral e personalidade do jogo). */
export const realToAgentPlayer = (p: RealPlayer, region: RegionId): AgentPlayer => {
  const club = getRealClub(p.clubId)
  const r = getRegion(region)
  const overall = Math.min(r.overallRange[1] + 8, Math.max(r.overallRange[0] - 4, p.overall))
  const potential = Math.min(96, Math.max(overall + 3, p.potential))
  const salary = playerMarketSalary(overall, region)
  const id = uid('pl')
  const draft: Omit<AgentPlayer, 'clauses'> = {
    id,
    realId: p.id,
    name: p.fullName,
    nickname: p.name,
    age: p.age,
    position: GAME_POSITION[p.position],
    overall,
    potential,
    morale: randInt(58, 82),
    ownership: 0,
    salary,
    contractYears: Math.max(1, Math.min(5, p.contractUntil - REAL_DATA_SEASON + 1)),
    club: club?.name ?? pick(buyerClubsFor(region)),
    region,
    trainingXp: 0,
    hype: Math.min(40, Math.max(0, Math.round((p.overall - 60) * 2))),
    signedAt: 0,
    personality: personalityFromId(p.id),
    form: DEFAULT_FORM,
  }
  return { ...draft, clauses: defaultClauses(salary, playerMarketValue(draft)) }
}

/** Tenta achar uma promessa real ainda livre (fora da carteira e da lista de observados). */
export const findRealProspect = (region: RegionId, taken: ReadonlySet<string>, now: number): ScoutedPlayer | null => {
  if (!chance(REAL_SCOUT_CHANCE[region])) return null
  const pool = realProspectsOf(region, taken)
  if (pool.length === 0) return null
  // Olheiro chega primeiro nos mais badalados: sorteio pesado pelo potencial.
  const sorted = [...pool].sort((a, b) => b.potential - a.potential)
  const top = sorted.slice(0, Math.max(6, Math.ceil(sorted.length / 2)))
  const player = realToAgentPlayer(pick(chance(0.6) ? top : sorted), region)
  return { player, signingFee: signingFeeFor(player), expiresAt: now + SCOUTED_LIFETIME_MS }
}

/**
 * Jogada de olheiro: promessa real quando a sorte e o banco permitem; senão, um garoto desconhecido
 * que joga num clube (real ou de bairro) da região.
 */
export const scoutForRegion = (
  region: RegionId,
  scoutBonus: number,
  taken: ReadonlySet<string>,
  now: number,
): ScoutedPlayer => {
  const real = findRealProspect(region, taken, now)
  if (real) return real
  // Garoto inventado nunca usa nome ou apelido de jogador real.
  let found = createScouted(region, scoutBonus, now)
  for (let i = 0; i < 8 && (REAL_NAMES.has(fold(found.player.nickname)) || REAL_NAMES.has(fold(found.player.name))); i++) {
    found = createScouted(region, scoutBonus, now)
  }
  return { ...found, player: { ...found.player, club: pickBuyerClub(region) } }
}

/** Ids reais já vinculados à agência (carteira + observados), para não repetir o mesmo atleta. */
export const takenRealIds = (players: readonly Pick<AgentPlayer, 'realId'>[]): Set<string> =>
  new Set(players.flatMap((p) => (p.realId ? [p.realId] : [])))
