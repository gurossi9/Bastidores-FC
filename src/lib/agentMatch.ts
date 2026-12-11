import { COACHES, generateStartingSquad } from '../data/president/squadPool'
import { REAL_CLUBS } from '../data/realClubs'
import type { RealClub } from '../types/clubs'
import type { AgentPlayer } from '../types/agent'
import type { LeagueDivisionId, SquadPlayer } from '../types/president'
import { agentToSquadPlayer } from './crossMode'
import { createLiveMatch, type LiveMatch } from './matchEngine'
import { effectiveStarters, HOME_ADVANTAGE, teamStrength } from './presidentEngine'
import { buildRealSquad } from './realSquad'
import { pick, randInt } from './random'

/** Id fixo do seu atleta dentro do elenco montado para a partida. */
export const ATHLETE_ID = 'agent-athlete'
/** Um jogo assistido por atleta a cada janela de mercado (6 min reais). */
export const WATCH_COOLDOWN_MS = 6 * 60 * 1000
const COOLDOWN_KEY = 'bastidores-fc:agent-watch'

const fold = (s: string) =>
  s
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .trim()

const findClub = (name: string): RealClub | undefined => {
  const n = fold(name)
  return REAL_CLUBS.find((c) => fold(c.name) === n || fold(c.fullName) === n || fold(c.short) === n)
}

const divisionOf = (c: RealClub | undefined): LeagueDivisionId =>
  !c ? 'serie-c' : c.division === 'sul-americano' ? 'serie-a' : c.division

const readCooldowns = (): Record<string, number> => {
  try {
    const raw = JSON.parse(localStorage.getItem(COOLDOWN_KEY) ?? '{}') as unknown
    return raw && typeof raw === 'object' ? (raw as Record<string, number>) : {}
  } catch {
    return {}
  }
}

/** Milissegundos até poder assistir de novo (0 = liberado). */
export const watchCooldownLeft = (playerId: string, now = Date.now()): number =>
  Math.max(0, (readCooldowns()[playerId] ?? 0) + WATCH_COOLDOWN_MS - now)

export const markWatched = (playerId: string, now = Date.now()) => {
  const all = readCooldowns()
  // Limpa entradas antigas para o registro não crescer.
  for (const [k, v] of Object.entries(all)) if (now - v > WATCH_COOLDOWN_MS * 4) delete all[k]
  all[playerId] = now
  try {
    localStorage.setItem(COOLDOWN_KEY, JSON.stringify(all))
  } catch {
    /* sem armazenamento: o cooldown só vale nesta sessão */
  }
}

export interface AgentMatchSetup {
  match: LiveMatch
  squad: SquadPlayer[]
  clubName: string
  clubShort: string
  clubColors: { primary: string; secondary: string }
  opponentColor: string
  competition: string
}

/** Monta a partida do clube do seu atleta: elenco real quando o clube existe no banco, com ele no time titular. */
export const buildAgentMatch = (player: AgentPlayer, agencyName: string): AgentMatchSetup => {
  const club = findClub(player.club)
  const division = divisionOf(club)
  const base = (club ? buildRealSquad(club.id, division, 0) : null) ?? generateStartingSquad(division, 0)
  const others = base.filter((p) => p.realId === undefined || p.realId !== player.realId).map((p) => ({ ...p, starter: false }))
  const athlete: SquadPlayer = { ...agentToSquadPlayer(player, agencyName), id: ATHLETE_ID, starter: true }
  const xi = effectiveStarters(others)
  // O treinador escala o seu atleta no lugar do titular mais fraco da mesma posição.
  const samePos = xi.filter((p) => p.position === athlete.position).sort((a, b) => a.overall - b.overall)
  const dropped = samePos[0] ?? [...xi].sort((a, b) => a.overall - b.overall)[0]
  const starters = new Set([...xi.filter((p) => p !== dropped).map((p) => p.id), ATHLETE_ID])
  const squad = [athlete, ...others].map((p) => ({ ...p, starter: starters.has(p.id) }))
  const bench = squad.filter((p) => !starters.has(p.id)).slice(0, 9).map((p) => p.id)

  const pool = REAL_CLUBS.filter((c) => c.id !== club?.id && divisionOf(c) === division && c.country === 'BRA')
  const opp = pool.length ? pick(pool) : undefined
  const own = teamStrength(squad, COACHES[0]?.id ?? '', 1).total
  const oppStrength = Math.round(own + randInt(-5, 5))
  const home = Math.random() < 0.5
  const match = createLiveMatch({
    round: 0,
    opponentId: opp ? `opp-${opp.id}` : 'opp',
    opponentName: opp?.name ?? 'Adversário',
    opponentShort: opp?.short ?? 'ADV',
    home,
    derby: Boolean(club && opp && club.rivals.includes(opp.id)),
    oppStrength,
    edge: home ? HOME_ADVANTAGE : 0,
    starters: [...starters],
    bench,
  })
  return {
    match,
    squad,
    clubName: club?.name ?? player.club,
    clubShort: club?.short ?? player.club.slice(0, 3).toUpperCase(),
    clubColors: club ? { primary: club.primary, secondary: club.secondary } : { primary: '#3f3f46', secondary: '#e4e4e7' },
    opponentColor: opp?.primary ?? '#3f3f46',
    competition: club ? (division === 'serie-a' ? 'Brasileirão' : `Série ${division.slice(-1).toUpperCase()}`) : 'Campeonato',
  }
}

/** Gols e assistências do seu atleta na partida. */
export const athleteLine = (m: LiveMatch) => ({
  goals: m.goals.filter((g) => g.playerId === ATHLETE_ID).length,
  assists: m.goals.filter((g) => g.assistId === ATHLETE_ID).length,
  sentOff: m.sentOff.includes(ATHLETE_ID),
  injured: m.injured.includes(ATHLETE_ID),
})
