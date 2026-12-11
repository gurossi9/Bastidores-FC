/**
 * Calendário da temporada do Cartola. O jogo continua contando rodadas; o calendário só traduz cada
 * compromisso para um dia do ano, para o "Simular dias" e para mostrar as datas como num manager.
 *
 * Dia 0 = 1º de janeiro do ano da temporada. Estadual em janeiro e fevereiro, Brasileiro de abril a
 * novembro (uma rodada a cada 13 dias) e copas no meio da semana, 3 dias antes da rodada.
 */

export const SEASON_START_DAY = 10
export const SEMI_DAY = 45
export const FINAL_DAY = 52
export const SEASON_END_DAY = 340

export const seasonYear = (season: number): number => 2025 + season

export const estadualGroupDay = (matchday: number): number => 17 + Math.round((matchday - 1) * 3.5)

export const leagueDay = (round: number): number => 95 + (round - 1) * 13

export const cupDay = (round: number): number => leagueDay(round) - 3

const WEEKDAYS = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb']
const MONTHS = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez']

export const dateOf = (season: number, day: number): Date => new Date(Date.UTC(seasonYear(season), 0, 1 + day))

/** "qua, 21 jan" */
export const formatDay = (season: number, day: number): string => {
  const d = dateOf(season, day)
  return `${WEEKDAYS[d.getUTCDay()]}, ${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]}`
}

/** "21/01/2026" */
export const formatDate = (season: number, day: number): string => {
  const d = dateOf(season, day)
  return `${String(d.getUTCDate()).padStart(2, '0')}/${String(d.getUTCMonth() + 1).padStart(2, '0')}/${d.getUTCFullYear()}`
}
