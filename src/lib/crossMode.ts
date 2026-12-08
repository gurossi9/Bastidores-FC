import { playerMarketValue } from '../data/agent/players'
import { LEAGUE_RULES } from '../data/president/divisions'
import { salaryFor, transferValue } from '../data/president/squadPool'
import { useAgentStore } from '../stores/agentStore'
import { usePresidentStore } from '../stores/presidentStore'
import type { AgentPlayer, RegionId } from '../types/agent'
import type { LeagueDivisionId, SquadPlayer } from '../types/president'
import { defaultClauses } from './football'
import { isWindowOpen } from './presidentEngine'
import { chance, pick, uid } from './random'

/** Ligação entre os modos: a sua agência vende para o seu clube (e vice-versa). Conflito de interesses incluso. */

export interface OpResult {
  ok: boolean
  message: string
}

/** Região do Empresário equivalente a cada divisão do Cartola. */
export const DIVISION_REGION: Record<LeagueDivisionId, RegionId> = {
  'serie-d': 'estadual',
  'serie-c': 'estadual',
  'serie-b': 'serie-b',
  'serie-a': 'serie-a',
}

const bothCareers = () => {
  const agent = useAgentStore.getState()
  const president = usePresidentStore.getState()
  return agent.profile && president.profile && !president.gameOver ? { agent, president } : null
}

/** Atletas da agência com nível para jogar na divisão atual do seu clube. */
export const agencyListings = (): AgentPlayer[] => {
  const both = bothCareers()
  if (!both) return []
  const [min] = LEAGUE_RULES[both.president.division].baseStrength
  return both.agent.roster.filter((p) => p.overall >= min - 6)
}

/** Preço do atleta da agência na economia do Cartola. */
export const agencyAskingPrice = (p: AgentPlayer): number =>
  transferValue({ overall: p.overall, age: Math.floor(p.age), isStar: false })

export const agentToSquadPlayer = (p: AgentPlayer, agencyName: string): SquadPlayer => {
  const salary = salaryFor(p.overall)
  const workRate = p.personality === 'racudo' ? 0.95 : p.personality === 'vaidoso' || p.personality === 'baladeiro' ? 0.75 : 0.85
  return {
    id: uid('sq'),
    ...(p.realId ? { realId: p.realId } : {}),
    name: p.name,
    nickname: p.nickname,
    age: Math.floor(p.age),
    position: p.position,
    overall: p.overall,
    salary,
    morale: p.morale,
    workRate,
    fame: Math.round(p.hype / 2),
    isStar: false,
    starter: false,
    injuredRounds: 0,
    contractYears: 3,
    suspendedRounds: 0,
    fromClub: agencyName,
    personality: p.personality,
    form: p.form,
    clauses: defaultClauses(salary, agencyAskingPrice(p)),
  }
}

/** O seu clube compra um atleta da sua agência. */
export const buyFromOwnAgency = (agentPlayerId: string): OpResult => {
  const both = bothCareers()
  if (!both) return { ok: false, message: 'É preciso ter carreira ativa nos dois modos.' }
  const { agent, president } = both
  if (!isWindowOpen(president.round)) return { ok: false, message: 'A janela do Cartola está fechada.' }
  const player = agent.roster.find((p) => p.id === agentPlayerId)
  if (!player || !agent.profile) return { ok: false, message: 'Atleta não está mais na agência.' }
  const fee = agencyAskingPrice(player)
  const squadPlayer = agentToSquadPlayer(player, agent.profile.agencyName)
  const received = president.receiveFromAgency(squadPlayer, fee, agent.profile.agencyName)
  if (!received.ok) return received
  const sold = useAgentStore.getState().completeCrossSale(player.id, fee, president.profile?.clubName ?? 'seu clube')
  return { ok: sold.ok, message: `${received.message} ${sold.message}` }
}

/**
 * Na abertura da janela do Empresário, o seu clube pode fazer proposta por um atleta da agência
 * (se o cofre aguentar e o atleta servir para a divisão).
 */
export const maybeOfferFromOwnClub = (windowEndsAt: number): void => {
  const both = bothCareers()
  if (!both || !chance(0.45)) return
  const { agent, president } = both
  const listings = agencyListings().filter((p) => !agent.offers.some((o) => o.playerId === p.id))
  if (listings.length === 0) return
  const player = pick(listings)
  const fee = Math.round(agencyAskingPrice(player) * (0.9 + Math.random() * 0.3))
  if (president.resources.clubVault < fee * 1.1) return
  agent.addOffer({
    id: uid('aoffer'),
    playerId: player.id,
    club: president.profile?.clubName ?? 'Seu clube',
    region: DIVISION_REGION[president.division],
    fee,
    expiresAt: windowEndsAt,
    fromUserClub: true,
  })
}

/** Fecha uma proposta do seu próprio clube vinda pela caixa de propostas do Empresário. */
export const acceptOwnClubOffer = (offerId: string): OpResult => {
  const both = bothCareers()
  if (!both) return { ok: false, message: 'É preciso ter carreira ativa nos dois modos.' }
  const { agent, president } = both
  const offer = agent.offers.find((o) => o.id === offerId && o.fromUserClub)
  const player = offer ? agent.roster.find((p) => p.id === offer.playerId) : undefined
  if (!offer || !player || !agent.profile) return { ok: false, message: 'A proposta não está mais de pé.' }
  const squadPlayer = agentToSquadPlayer(player, agent.profile.agencyName)
  const received = president.receiveFromAgency(squadPlayer, offer.fee, agent.profile.agencyName)
  if (!received.ok) return received
  const sold = useAgentStore.getState().completeCrossSale(player.id, offer.fee, offer.club)
  return { ok: sold.ok, message: sold.message }
}

/** Valor de referência do atleta da agência (para exibição). */
export const agencyPlayerValue = (p: AgentPlayer): number => playerMarketValue(p)
