import type { AgentAttributes, AgentRank, AgentResources } from '../../types/agent'
import { first } from '../../lib/safe'

export const AGENT_RANKS: AgentRank[] = [
  { id: 'olheiro-varzea', index: 0, name: 'Olheiro de Várzea', minPrestige: 0 },
  { id: 'agente-local', index: 1, name: 'Agente Local', minPrestige: 400 },
  { id: 'empresario-serie-b', index: 2, name: 'Empresário Série B', minPrestige: 2500 },
  { id: 'tubarao-serie-a', index: 3, name: 'Tubarão da Série A', minPrestige: 12000 },
  { id: 'superagente-fifa', index: 4, name: 'Superagente FIFA', minPrestige: 50000 },
]

/** Escala monetária por patente, usada em eventos aleatórios e custos genéricos. */
export const RANK_SCALE = [1, 4, 15, 60, 250]

export const getAgentRank = (prestige: number): AgentRank => {
  let current = first(AGENT_RANKS)
  for (const rank of AGENT_RANKS) {
    if (prestige >= rank.minPrestige) current = rank
  }
  return current
}

export const getNextAgentRank = (prestige: number): AgentRank | null =>
  AGENT_RANKS.find((rank) => rank.minPrestige > prestige) ?? null

export const AGENT_STARTING_RESOURCES: AgentResources = {
  cleanCash: 5000,
  dirtyCash: 0,
  energy: 100,
  maxEnergy: 100,
  prestige: 0,
  risk: 0,
}

export const AGENT_STARTING_ATTRIBUTES: AgentAttributes = {
  labia: 5,
  contatos: 5,
  olhoClinico: 5,
  frieza: 5,
}

export const AGENT_ATTRIBUTE_LABELS: Record<keyof AgentAttributes, { name: string; hint: string }> = {
  labia: { name: 'Lábia', hint: 'Negociação de salários e comissões' },
  contatos: { name: 'Contatos', hint: 'Acesso a dirigentes e jornalistas' },
  olhoClinico: { name: 'Olho Clínico', hint: 'Encontrar jovens talentos' },
  frieza: { name: 'Frieza', hint: 'Blindagem contra crises e CPIs' },
}

export const ATTRIBUTE_MAX = 100

/** Custo em R$ limpo para treinar um atributo do nível atual para o próximo. */
export const attributeTrainingCost = (level: number): number => Math.round(400 * Math.pow(1.28, level - 5))

export const ATTRIBUTE_TRAINING_ENERGY = 12
