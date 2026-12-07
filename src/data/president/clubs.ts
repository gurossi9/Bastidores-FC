import { randInt } from '../../lib/random'
import type { LeagueDivisionId, RivalClub } from '../../types/president'
import { LEAGUE_RULES } from './divisions'

type ClubSeed = Omit<RivalClub, 'id' | 'strength'>

const seed = (name: string, short: string, color: string): ClubSeed => ({ name, short, color })

export const RIVALS_BY_DIVISION: Record<LeagueDivisionId, ClubSeed[]> = {
  'serie-d': [
    seed('Tupi do Vale', 'TUP', '#facc15'),
    seed('Atlético Cerrado', 'ACE', '#16a34a'),
    seed('Ipiranga do Sertão', 'IPI', '#dc2626'),
    seed('Rio Branco Velho', 'RBV', '#fafafa'),
    seed('Treze de Março', 'TRE', '#18181b'),
    seed('Real Noroeste', 'RNO', '#2563eb'),
    seed('Aparecidense do Sul', 'APA', '#9333ea'),
    seed('Ceilândia Futebol', 'CEI', '#f97316'),
    seed('Linense Paulista', 'LIN', '#be123c'),
  ],
  'serie-c': [
    seed('Botafogo Ribeirense', 'BOR', '#fafafa'),
    seed('Ypiranga Gaúcho', 'YPI', '#facc15'),
    seed('Figueira do Litoral', 'FIG', '#18181b'),
    seed('Remo Paraense', 'REM', '#1e3a8a'),
    seed('Confiança Sergipana', 'CON', '#2563eb'),
    seed('Ferroviário Cearense', 'FCE', '#dc2626'),
    seed('São Bernardo Industrial', 'SBI', '#facc15'),
    seed('Volta Redonda Aço', 'VRA', '#fafafa'),
    seed('Londrinense EC', 'LON', '#0ea5e9'),
  ],
  'serie-b': [
    seed('Coritibano', 'CTB', '#16a34a'),
    seed('Goiás Esmeralda', 'GOE', '#15803d'),
    seed('Avaí da Ilha', 'AVI', '#2563eb'),
    seed('Ponte Campineira', 'PON', '#18181b'),
    seed('América Mineiro', 'AME', '#16a34a'),
    seed('Vila Nova Goiana', 'VNG', '#dc2626'),
    seed('Sport Recifense', 'SPR', '#dc2626'),
    seed('Novorizontino', 'NOV', '#facc15'),
    seed('CRB Alagoano', 'CRB', '#dc2626'),
  ],
  'serie-a': [
    seed('Flamenguista FC', 'FLA', '#dc2626'),
    seed('SE Palestrina', 'PAL', '#15803d'),
    seed('SC Corinthiano', 'COR', '#fafafa'),
    seed('Tricolor Paulistano', 'TRI', '#dc2626'),
    seed('Grêmio Portoalegrense', 'GRE', '#0ea5e9'),
    seed('Atlético Montanhês', 'ATM', '#18181b'),
    seed('Cruzeiro do Sul EC', 'CRU', '#1d4ed8'),
    seed('Botafogo Carioca', 'BOT', '#fafafa'),
    seed('Internacional Gaúcho', 'INT', '#dc2626'),
  ],
}

export const LIBERTADORES_CLUBS: ClubSeed[] = [
  seed('River Plateado', 'RIV', '#dc2626'),
  seed('Boca Portenha', 'BOC', '#1d4ed8'),
  seed('Peñarol Oriental', 'PEÑ', '#facc15'),
  seed('Nacional de Montevidéu', 'NAC', '#fafafa'),
  seed('Atlético Paisa', 'PAI', '#16a34a'),
  seed('Olimpia Guaraní', 'OLI', '#fafafa'),
  seed('Colo-Colo Andino', 'COL', '#fafafa'),
  seed('LDU Quitenha', 'LDU', '#fafafa'),
]

export const LIBERTADORES_STRENGTH: [number, number] = [70, 82]

/** Cria os 9 rivais de uma divisão para a temporada, com variação de força. */
export const buildRivals = (division: LeagueDivisionId, season: number): RivalClub[] => {
  const [min, max] = LEAGUE_RULES[division].baseStrength
  return RIVALS_BY_DIVISION[division].map((c, i) => ({
    ...c,
    id: `${division}-${i}`,
    strength: randInt(min, max) + Math.min(3, Math.floor(season / 4)),
  }))
}

/** Clássico regional: o primeiro rival de cada divisão. */
export const isDerby = (clubId: string): boolean => clubId.endsWith('-0')
