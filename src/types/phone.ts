/** Tipos do Bastidores Phone: o celular flutuante dos quatro modos. */

export type PhoneMode = 'agent' | 'president' | 'player' | 'fans'

export const PHONE_MODES: readonly PhoneMode[] = ['agent', 'president', 'player', 'fans']

export type PhoneAppId = 'resumo' | 'zap' | 'bank' | 'plantao' | 'contatos'

export type PhoneTone = 'good' | 'bad' | 'neutral' | 'scandal'

/** Mudanças que uma resposta, um contato ou um atalho aplica nas stores do modo ativo. */
export interface PhoneEffect {
  // Empresário
  cleanCash?: number
  dirtyCash?: number
  risk?: number
  prestige?: number
  energy?: number
  // Cartola
  vault?: number
  personal?: number
  approval?: number
  pressure?: number
  investigation?: number
  politicalEnergy?: number
  // Carreira de jogador (Modo 3)
  fame?: number
  discipline?: number
  coachRel?: number
  condition?: number
  mood?: number
  // Torcida organizada (Modo 4)
  respect?: number
  heat?: number
  image?: number
  boardRel?: number
  authRel?: number
  unity?: number
  // Dinheiro do Modo 3 e do Modo 4 (conta pessoal do atleta, caixa da organizada)
  cash?: number
  // Atleta citado na conversa (ou todo o elenco, no caso de `teamMorale`)
  morale?: number
  hype?: number
  teamMorale?: number
}

/** Ações reais das stores disparadas por uma resposta (propostas de clube de verdade). */
export type PhoneCall = { type: 'accept-offer'; offerId: string } | { type: 'reject-offer'; offerId: string }

export interface PhoneReplyOption {
  id: string
  text: string
  effect?: PhoneEffect
  call?: PhoneCall
  /** Entrega um talento novo ao jogador (olheiro). */
  scout?: boolean
  /** Resposta do contato depois que o jogador escolhe. */
  answer: string
  /** Texto curto do que a opção custa ou rende (mostrado no botão). */
  hint?: string
}

export interface PhoneMessage {
  id: string
  at: number
  from: 'them' | 'me' | 'sys'
  text: string
}

export type ThreadKind = 'player' | 'club' | 'contact' | 'crowd'

export interface PhoneThread {
  id: string
  mode: PhoneMode
  kind: ThreadKind
  contactName: string
  role: string
  /** Letras do avatar. */
  initials: string
  /** Cor do avatar (hex). */
  color: string
  /** Atleta citado (id do roster ou do elenco). */
  subjectId?: string
  messages: PhoneMessage[]
  /** Respostas que o jogador pode mandar agora (vazio = conversa sem pendência). */
  options: PhoneReplyOption[]
  /** Resposta do contato ainda "digitando": entregue quando `deliverAt` passar. */
  pending: { text: string; deliverAt: number } | null
  /** Opções somem depois deste horário (propostas relâmpago). */
  expiresAt: number | null
  unread: number
  updatedAt: number
}

export interface PhoneFeedItem {
  id: string
  at: number
  mode: PhoneMode
  author: string
  handle: string
  text: string
  kind: 'rumor' | 'torcida' | 'oficial' | 'plantada'
  tone: PhoneTone
  likes: number
}

export interface PhoneLedgerEntry {
  id: string
  at: number
  mode: PhoneMode
  label: string
  amount: number
  /** Dinheiro do Caixa 2 (modo Empresário) ou patrimônio pessoal (Cartola). */
  alt: boolean
}

export interface PhoneBaseline {
  at: number
  main: number
  alt: number
  approval: number
  risk: number
}

export interface PhonePersistedState {
  version: number
  threads: PhoneThread[]
  feed: PhoneFeedItem[]
  ledger: PhoneLedgerEntry[]
  /** Quando cada contato volta a atender (ms). */
  cooldowns: Record<string, number>
  /** Fotografia do começo do "dia" (janela de 10 min) para o resumo. */
  baselines: Partial<Record<PhoneMode, PhoneBaseline>>
  /** Próxima mensagem espontânea por modo (ms). */
  nextMessageAt: Partial<Record<PhoneMode, number>>
  /** Mensagens espontâneas já enviadas (alimenta o rodízio de assuntos). */
  sent: number
}
