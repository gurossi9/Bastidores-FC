import { pick, randInt } from '../../lib/random'
import type { CupId, CupState, LeagueDivisionId } from '../../types/president'
import { realClubsOfState } from '../realClubs'
import { divisionSeeds, LIBERTADORES_CLUBS, RIVALS_BY_DIVISION } from './clubs'
import { DIVISION_SCALE, LEAGUE_RULES } from './divisions'

export interface CupDef {
  id: CupId
  name: string
  short: string
  /** Rodadas da liga em que cada fase acontece (meio de semana). */
  rounds: number[]
  stages: string[]
  /** Prêmio por fase vencida (R$). `scaled` multiplica pela escala da divisão. */
  prizes: number[]
  scaled: boolean
  /** Aprovação ganha com o título. */
  titleApproval: number
  /** Vitórias em casa nesta copa contam como clássico para pipoqueiros? */
  bigGame: boolean
  /** Peso da diferença técnica em jogo único (menor = mais zebra). */
  upset: number
}

export const CUPS: Record<CupId, CupDef> = {
  estadual: {
    id: 'estadual',
    name: 'Campeonato Estadual',
    short: 'Estadual',
    rounds: [1, 5, 9],
    stages: ['Quartas', 'Semifinal', 'Final'],
    prizes: [20000, 50000, 150000],
    scaled: true,
    titleApproval: 8,
    bigGame: false,
    upset: 0.6,
  },
  'copa-do-brasil': {
    id: 'copa-do-brasil',
    name: 'Copa do Brasil',
    short: 'Copa do Brasil',
    rounds: [3, 7, 11, 14, 17],
    stages: ['3ª fase', 'Oitavas', 'Quartas', 'Semifinal', 'Final'],
    prizes: [400000, 1200000, 3000000, 6000000, 18000000],
    scaled: false,
    titleApproval: 20,
    bigGame: true,
    upset: 0.6,
  },
  libertadores: {
    id: 'libertadores',
    name: 'Copa Libertadores',
    short: 'Libertadores',
    rounds: [4, 8, 12, 16],
    stages: ['Oitavas', 'Quartas', 'Semifinal', 'Final'],
    prizes: [2000000, 4000000, 9000000, 25000000],
    scaled: false,
    titleApproval: 25,
    bigGame: true,
    upset: 0.8,
  },
}

/**
 * Copas disputadas no meio da semana do Brasileiro. Desde o Ciclo 27 o Estadual é uma fase própria
 * no começo da temporada (`lib/estadual.ts`); a definição acima continua para prêmios e títulos.
 */
export const CUP_ORDER: CupId[] = ['copa-do-brasil', 'libertadores']

/** Grandes genéricos (quando o estado do clube não tem gigante no banco). */
const FALLBACK_GIANTS = RIVALS_BY_DIVISION['serie-a'].slice(0, 4)

/** Contexto do clube do usuário para sortear adversários reais sem cruzar com ele mesmo. */
export interface CupContext {
  userRealId?: string | null
  /** UF do clube (Estadual com os clubes do próprio estado). */
  state?: string | null
}

export const newCupState = (): CupState => ({ active: true, stageIndex: 0, eliminated: false, champion: false, results: [] })

/** Copas que o clube disputa numa temporada. */
export const seasonCups = (qualifiedLibertadores: boolean): Partial<Record<CupId, CupState>> => ({
  'copa-do-brasil': newCupState(),
  ...(qualifiedLibertadores ? { libertadores: newCupState() } : {}),
})

/** Adversário de uma fase: fica mais forte a cada fase (na Copa do Brasil, os grandes entram cedo). */
export const cupOpponent = (
  cup: CupId,
  stageIndex: number,
  division: LeagueDivisionId,
  ctx: CupContext = {},
): { name: string; strength: number } => {
  const [min, max] = LEAGUE_RULES[division].baseStrength
  if (cup === 'libertadores') {
    const club = pick(LIBERTADORES_CLUBS)
    return { name: club.name, strength: randInt(70, 82) + stageIndex }
  }
  if (cup === 'estadual') {
    const stateClubs = ctx.state ? realClubsOfState(ctx.state).filter((c) => c.id !== ctx.userRealId) : []
    const giants = stateClubs.filter((c) => c.prestige >= 75)
    const locals = stateClubs.filter((c) => c.prestige < 75)
    // Grande do estado só aparece na final e, no Estadual, joga com time misto.
    if (stageIndex >= 2 && division !== 'serie-a') {
      const giant = giants.length > 0 ? pick(giants).name : pick(FALLBACK_GIANTS).name
      return { name: giant, strength: randInt(56, 64) }
    }
    // Sendo da Série A, a final do Estadual é contra outro grande (se houver) e vale a força da elite.
    if (stageIndex >= 2 && giants.length > 0) {
      return { name: pick(giants).name, strength: randInt(min, max) }
    }
    const pool = locals.length >= 2 ? locals.map((c) => c.name) : [...divisionSeeds('serie-d', ctx.userRealId), ...divisionSeeds('serie-c', ctx.userRealId)].map((c) => c.name)
    return { name: pick(pool), strength: randInt(min - 2, max) + stageIndex }
  }
  // Copa do Brasil: o sorteio mistura divisões e os grandes aparecem a partir das oitavas.
  const pools: LeagueDivisionId[] =
    stageIndex === 0 ? ['serie-c', 'serie-b'] : stageIndex <= 2 ? ['serie-b', 'serie-a'] : ['serie-a']
  const div = pick(pools)
  const club = pick(divisionSeeds(div, ctx.userRealId))
  const [dMin, dMax] = LEAGUE_RULES[div].baseStrength
  return { name: club.name, strength: randInt(dMin, dMax) + stageIndex * 2 }
}

export const cupPrize = (cup: CupId, stageIndex: number, division: LeagueDivisionId): number => {
  const def = CUPS[cup]
  const base = def.prizes[stageIndex] ?? 0
  return def.scaled ? base * DIVISION_SCALE[division] : base
}
