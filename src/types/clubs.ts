import type { LeagueDivisionId } from './president'

/** Padrões de escudo desenhados pelo gerador vetorial (`ClubBadge`). */
export type BadgePattern =
  | 'solid'
  | 'vertical'
  | 'horizontal'
  | 'band'
  | 'sash'
  | 'diagonal'
  | 'cross'
  | 'tricolor'
  | 'halves'

export const BADGE_PATTERNS: BadgePattern[] = [
  'solid',
  'vertical',
  'horizontal',
  'band',
  'sash',
  'diagonal',
  'cross',
  'tricolor',
  'halves',
]

/** Onde o clube real joga no começo de uma carreira. `sul-americano` só aparece na Libertadores. */
export type RealClubDivision = LeagueDivisionId | 'sul-americano'

export interface RealClub {
  id: string
  /** Nome popular, como aparece em tabela e manchete. */
  name: string
  fullName: string
  short: string
  city: string
  /** UF para clubes brasileiros (Estaduais); sigla do país para os sul-americanos. */
  state: string
  country: 'BRA' | 'ARG' | 'URU' | 'PAR' | 'CHI' | 'EQU' | 'COL'
  stadium: string
  capacity: number
  primary: string
  secondary: string
  tertiary?: string
  pattern: BadgePattern
  /** 1 a 100: tamanho da torcida, história e peso político. */
  prestige: number
  /** Receita anual aproximada em milhões de R$ (ordem de grandeza, não balanço oficial). */
  budgetMillions: number
  division: RealClubDivision
  /** Ids dos maiores rivais (clássicos dão pressão e bônus extra). */
  rivals: string[]
}

/** Posições detalhadas dos elencos reais (convertidas para as 7 posições do jogo na hora de montar o elenco). */
export type RealPlayerPosition = 'GOL' | 'ZAG' | 'LD' | 'LE' | 'VOL' | 'MC' | 'MEI' | 'PD' | 'PE' | 'ATA'

/** Jogador real de um clube real. Só participa de mecânicas esportivas (partidas, treinos, transferências). */
export interface RealPlayer {
  /** `clubId-nome` em kebab-case, estável entre execuções. */
  id: string
  /** Nome pelo qual o atleta é conhecido. */
  name: string
  /** Nome completo quando a fonte traz; senão repete o nome conhecido. */
  fullName: string
  clubId: string
  position: RealPlayerPosition
  /** Idade na temporada 2026. */
  age: number
  /** Código de país de 3 letras (BRA, ARG, URU…). */
  nationality: string
  /** Valor de mercado estimado em R$. */
  marketValue: number
  overall: number
  potential: number
  /** Ano de fim de contrato (estimado). */
  contractUntil: number
  /** Salário mensal estimado em R$. */
  salary: number
}
