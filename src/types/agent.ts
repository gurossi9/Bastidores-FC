export type AgentRankId =
  | 'olheiro-varzea'
  | 'agente-local'
  | 'empresario-serie-b'
  | 'tubarao-serie-a'
  | 'superagente-fifa'

export interface AgentRank {
  id: AgentRankId
  name: string
  minPrestige: number
}

export interface AgentAttributes {
  labia: number
  contatos: number
  olhoClinico: number
  frieza: number
}

export type AgentAttributeKey = keyof AgentAttributes

export interface AgentResources {
  cleanCash: number
  dirtyCash: number
  energy: number
  maxEnergy: number
  prestige: number
  risk: number
}

export interface AgentProfile {
  agencyName: string
  agentName: string
  startedAt: number
}
