/** Tipos de futebol compartilhados pelos modos Empresário e Cartola. */

export type Personality = 'profissional' | 'baladeiro' | 'mercenario' | 'lider' | 'pipoqueiro' | 'racudo' | 'vaidoso'

export type AttributeKey =
  | 'finalizacao'
  | 'passe'
  | 'drible'
  | 'velocidade'
  | 'marcacao'
  | 'fisico'
  | 'cabeceio'
  | 'reflexos'

export type PlayerAttributes = Record<AttributeKey, number>

/** Cláusulas de contrato além de salário e duração. Valores em R$ na mesma unidade do salário do modo. */
export interface ContractClauses {
  /** Luvas pagas na assinatura. */
  signingBonus: number
  /** Multa rescisória: proposta igual ou maior libera o atleta. */
  releaseClause: number
  /** Bônus por gol ou por jogo, por ocorrência. */
  goalBonus: number
  /** % dos direitos de imagem que fica com o atleta. */
  imageRights: number
  /** % de uma venda futura que vai para quem negociou a cláusula. */
  sellOnPercent: number
  /** Pagamento por fora (dinheiro sujo), registrado só aqui. */
  underTable: number
  /** Contrato de gaveta: comissão de retorno combinada com o dirigente. */
  kickback: number
}

export interface FootballTraits {
  personality: Personality
  /** Forma recente de 1 a 10 (6,5 = normal). */
  form: number
  clauses: ContractClauses
}
