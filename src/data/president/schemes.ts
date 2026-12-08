export type SchemeId = 'combinar-resultado' | 'mala-branca' | 'apostar-contra' | 'aliciar-rival'

export interface SchemeDef {
  id: SchemeId
  name: string
  description: string
  /** Custo do próprio bolso (R$), multiplicado pela escala da divisão. */
  personalCost: number
  /** Quanto a investigação sobe se ninguém descobrir na hora. */
  investigation: number
  /** Chance-base de virar escândalo na hora. */
  scandalChance: number
  cooldownRounds: number
  effectText: string
  successText: string
  scandalText: string
}

/** Vantagem no jogo combinado com o adversário. */
export const FIX_EDGE = 14
/** Desvantagem quando o presidente "entrega" o jogo para ganhar na aposta. */
export const THROW_EDGE = 16
/** Desvantagem do concorrente que enfrenta um time "motivado" pela mala branca. */
export const MALA_EDGE = 12
/** Força que o concorrente perde até o fim da temporada depois de ter o craque aliciado. */
export const ALICIAR_STRENGTH = 5
/** Quanto a casa de apostas paga por real apostado na derrota do próprio time. */
export const BET_ODDS = 2.8
/** Parte do patrimônio pessoal apostada contra o próprio time. */
export const BET_SHARE = 0.25

export const SCHEMES: SchemeDef[] = [
  {
    id: 'combinar-resultado',
    name: 'Combinar resultado',
    description:
      'Um envelope para o presidente do adversário da rodada. O goleiro deles vai sentir "um incômodo na panturrilha".',
    personalCost: 15000,
    investigation: 14,
    scandalChance: 0.12,
    cooldownRounds: 3,
    effectText: 'Grande vantagem no próximo jogo da liga.',
    successText: 'Aperto de mão no estacionamento. O resultado da rodada está "encaminhado".',
    scandalText: 'Vazou o áudio: "é só não marcar o camisa 9, o resto a gente acerta". Está no grupo de todos os conselheiros.',
  },
  {
    id: 'mala-branca',
    name: 'Mala branca',
    description:
      'Paga o time que vai enfrentar o seu concorrente direto. Ninguém joga tão bem quanto quem tem bicho de terceiro.',
    personalCost: 10000,
    investigation: 10,
    scandalChance: 0.1,
    cooldownRounds: 2,
    effectText: 'O concorrente direto fica em desvantagem na rodada.',
    successText: 'A mala foi entregue num posto de gasolina da BR. O adversário do concorrente prometeu "jogar a vida".',
    scandalText: 'Jogador do time pago comemorou a vitória gritando seu nome. Na frente das câmeras.',
  },
  {
    id: 'apostar-contra',
    name: 'Apostar contra o próprio time',
    description: `Aposta ${Math.round(BET_SHARE * 100)}% do seu patrimônio na derrota do clube (paga ${BET_ODDS}×) e escala o time para perder.`,
    personalCost: 0,
    investigation: 18,
    scandalChance: 0.16,
    cooldownRounds: 4,
    effectText: 'Seu time joga muito pior no próximo jogo. Se perder, a aposta paga.',
    successText: 'Aposta feita numa casa de Curaçao, no nome do motorista. O goleiro reserva vai começar jogando.',
    scandalText: 'A casa de apostas acendeu o alerta de "movimentação atípica". O motorista não sabia nem o que era odd.',
  },
  {
    id: 'aliciar-rival',
    name: 'Aliciar o craque do concorrente',
    description: 'Promete contrato milionário ao melhor jogador do concorrente direto se ele "tirar o pé" até o fim do ano.',
    personalCost: 25000,
    investigation: 12,
    scandalChance: 0.14,
    cooldownRounds: 6,
    effectText: `O concorrente direto perde ${ALICIAR_STRENGTH} de força até o fim da temporada.`,
    successText: 'O craque deles postou foto de chinelo com a legenda "foco na recuperação". Missão cumprida.',
    scandalText: 'O craque printou a conversa e mandou para o presidente do clube dele. Que mandou para a imprensa.',
  },
]

export const getScheme = (id: string): SchemeDef | undefined => SCHEMES.find((s) => s.id === id)

/** Advogado criminalista: baixa a investigação, cobrado do próprio bolso. */
export const CRIMINAL_LAWYER = { cost: 20000, reduction: 15, cooldownRounds: 4 }
export const INVESTIGATION_DECAY_PER_ROUND = 1.5
export const DELATION_CHANCE = 0.12

export interface JusticeStage {
  level: number
  threshold: number
  name: string
  short: string
  description: string
}

/** Patamares da investigação. Ao cruzar cada um, a consequência acontece uma vez. */
export const JUSTICE_STAGES: JusticeStage[] = [
  {
    level: 1,
    threshold: 35,
    name: 'Inquérito aberto',
    short: 'Inquérito',
    description: 'O Ministério Público abriu inquérito. A imprensa fareja.',
  },
  {
    level: 2,
    threshold: 60,
    name: 'Operação da PF',
    short: 'Operação PF',
    description: 'Busca e apreensão às 6h: confisca 35% do patrimônio, derruba a aprovação e trava os esquemas por 3 rodadas.',
  },
  {
    level: 3,
    threshold: 80,
    name: 'Denúncia no STJD',
    short: 'STJD',
    description: 'O tribunal tira 6 pontos do clube na tabela.',
  },
  { level: 4, threshold: 100, name: 'Prisão', short: 'Prisão', description: 'Fim da gestão. Você sai do clube algemado.' },
]

export const PF_CONFISCATION = 0.35
export const PF_SCHEME_BLOCK_ROUNDS = 3
export const STJD_POINTS = 6

export const OPERATION_NAMES = [
  'Operação Cartão Vermelho',
  'Operação Impedimento',
  'Operação Apito Final',
  'Operação Bola Murcha',
  'Operação Gol Contra',
  'Operação Fair Play',
  'Operação Mala Branca',
  'Operação Tapetão',
]

export const DELATION_HEADLINES = [
  'Ex-diretor financeiro fecha delação premiada e entrega planilha com apelidos: "Chefe", "Grandão" e "O Homem do Envelope".',
  'Motorista do presidente vira delator. Lembrou de todos os postos de gasolina em que parou.',
  'Ex-vice de futebol faz delação e diz que "só cumpria ordens". Anexou 400 prints.',
  'Contador do clube aceita delação. Pediu para ser chamado de "colaborador", não de "x-9".',
]
