export type TourId = 'agent' | 'president' | 'player' | 'ultras'

export type TutorialPhoneApp = 'zap' | 'bank' | 'plantao' | 'contatos' | 'resumo'

export interface TutorialStepDef {
  id: string
  /** Aba do modo que precisa estar aberta neste passo. */
  tab?: string
  /** Valores de `data-tutorial` a procurar, em ordem; vale o primeiro visível. */
  targets: string[]
  title: string
  body: string
  /** Abre o celular durante o passo. */
  phone?: boolean
}

export interface TutorialBonus {
  label: string
  description: string
  cash?: number
  energy?: number
  vault?: number
  approval?: number
}

export interface TutorialPersistedState {
  version: number
  hasCompletedAgentTutorial: boolean
  hasCompletedPresidentTutorial: boolean
  hasCompletedPlayerTutorial: boolean
  hasCompletedUltrasTutorial: boolean
  agentBonusClaimed: boolean
  presidentBonusClaimed: boolean
}
