import type { Position } from '../types/agent'
import type { AttributeKey, ContractClauses, Personality, PlayerAttributes } from '../types/football'
import { clamp } from './format'

export const ATTRIBUTE_LABELS: Record<AttributeKey, string> = {
  finalizacao: 'Finalização',
  passe: 'Passe',
  drible: 'Drible',
  velocidade: 'Velocidade',
  marcacao: 'Marcação',
  fisico: 'Físico',
  cabeceio: 'Cabeceio',
  reflexos: 'Reflexos',
}

export const ATTRIBUTE_KEYS = Object.keys(ATTRIBUTE_LABELS) as AttributeKey[]

/** Perfil de cada posição: quanto cada atributo fica acima/abaixo do overall. */
const POSITION_PROFILE: Record<Position, PlayerAttributes> = {
  GOL: { finalizacao: -35, passe: -12, drible: -30, velocidade: -18, marcacao: -20, fisico: 0, cabeceio: -10, reflexos: 6 },
  ZAG: { finalizacao: -22, passe: -6, drible: -18, velocidade: -6, marcacao: 6, fisico: 5, cabeceio: 6, reflexos: -40 },
  LAT: { finalizacao: -14, passe: 2, drible: -2, velocidade: 6, marcacao: 2, fisico: 1, cabeceio: -8, reflexos: -40 },
  VOL: { finalizacao: -12, passe: 4, drible: -6, velocidade: -3, marcacao: 5, fisico: 5, cabeceio: -2, reflexos: -40 },
  MEI: { finalizacao: 0, passe: 6, drible: 5, velocidade: -1, marcacao: -10, fisico: -4, cabeceio: -10, reflexos: -40 },
  PNT: { finalizacao: 1, passe: 0, drible: 6, velocidade: 7, marcacao: -16, fisico: -5, cabeceio: -10, reflexos: -40 },
  ATA: { finalizacao: 7, passe: -5, drible: 2, velocidade: 2, marcacao: -22, fisico: 3, cabeceio: 4, reflexos: -40 },
}

/** Os atributos que mais pesam na posição (para destaque na ficha). */
export const KEY_ATTRIBUTES: Record<Position, AttributeKey[]> = {
  GOL: ['reflexos', 'fisico'],
  ZAG: ['marcacao', 'cabeceio', 'fisico'],
  LAT: ['velocidade', 'passe', 'marcacao'],
  VOL: ['marcacao', 'passe', 'fisico'],
  MEI: ['passe', 'drible', 'finalizacao'],
  PNT: ['velocidade', 'drible', 'finalizacao'],
  ATA: ['finalizacao', 'cabeceio', 'fisico'],
}

/** Hash simples e estável de uma string para 0..1. */
export const seeded = (seed: string): number => {
  let h = 2166136261
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return ((h >>> 0) % 100000) / 100000
}

/**
 * Atributos derivados do overall, da posição e da identidade do atleta.
 * São estáveis (mesmo atleta, mesmos números) e acompanham a evolução do overall.
 */
export const playerAttributes = (p: { id: string; position: Position; overall: number }): PlayerAttributes => {
  const profile = POSITION_PROFILE[p.position]
  const out = {} as PlayerAttributes
  for (const key of ATTRIBUTE_KEYS) {
    const noise = Math.round((seeded(`${p.id}:${key}`) - 0.5) * 12)
    out[key] = clamp(Math.round(p.overall + profile[key] + noise), 5, 99)
  }
  return out
}

export interface PersonalityDef {
  id: Personality
  label: string
  description: string
  /** Peso de cada aspecto na negociação (dinheiro, segurança, liberdade, ilegal). */
  weights: { money: number; bonus: number; security: number; freedom: number; image: number }
  /** Reação a pagamento por fora: >0 gosta, <0 rejeita. */
  underTableTaste: number
  /** Chance de denunciar uma proposta ilegal (vira caso de investigação). */
  snitchChance: number
  /** Paciência na mesa (rodadas de proposta antes de levantar). */
  patience: number
}

export const PERSONALITIES: Record<Personality, PersonalityDef> = {
  profissional: {
    id: 'profissional',
    label: 'Profissional',
    description: 'Treina sozinho no feriado, lê o contrato inteiro e não aceita nada por fora.',
    weights: { money: 1, bonus: 0.6, security: 1.2, freedom: 0.6, image: 0.3 },
    underTableTaste: -1,
    snitchChance: 0.35,
    patience: 4,
  },
  baladeiro: {
    id: 'baladeiro',
    label: 'Baladeiro',
    description: 'Conhece todo DJ da cidade. Forma oscila, mas o camarote está sempre reservado.',
    weights: { money: 1.1, bonus: 1.2, security: 0.5, freedom: 0.8, image: 0.8 },
    underTableTaste: 0.6,
    snitchChance: 0.02,
    patience: 3,
  },
  mercenario: {
    id: 'mercenario',
    label: 'Mercenário',
    description: 'Beija o escudo de quem pagar mais. Aceita qualquer coisa, desde que venha em dinheiro.',
    weights: { money: 1.6, bonus: 1, security: 0.5, freedom: 1.2, image: 0.4 },
    underTableTaste: 1,
    snitchChance: 0,
    patience: 5,
  },
  lider: {
    id: 'lider',
    label: 'Líder de vestiário',
    description: 'Puxa a oração, cobra o grupo e quer ser tratado como capitão (e paga como tal).',
    weights: { money: 1, bonus: 0.7, security: 1.3, freedom: 0.5, image: 0.6 },
    underTableTaste: -0.3,
    snitchChance: 0.15,
    patience: 4,
  },
  pipoqueiro: {
    id: 'pipoqueiro',
    label: 'Pipoqueiro',
    description: 'Joga muito contra o lanterna. Em clássico e final, some do mapa.',
    weights: { money: 1.1, bonus: 0.6, security: 1.1, freedom: 0.7, image: 0.5 },
    underTableTaste: 0.3,
    snitchChance: 0.05,
    patience: 3,
  },
  racudo: {
    id: 'racudo',
    label: 'Raçudo',
    description: 'Dá carrinho em lateral e a torcida ama. Quer contrato longo e respeito.',
    weights: { money: 0.9, bonus: 0.8, security: 1.4, freedom: 0.4, image: 0.3 },
    underTableTaste: 0,
    snitchChance: 0.1,
    patience: 4,
  },
  vaidoso: {
    id: 'vaidoso',
    label: 'Vaidoso',
    description: 'Mais seguidores que gols. Exige direitos de imagem e não abre mão da sobrancelha feita.',
    weights: { money: 1.1, bonus: 0.6, security: 0.7, freedom: 1, image: 1.8 },
    underTableTaste: 0.4,
    snitchChance: 0.05,
    patience: 3,
  },
}

const PERSONALITY_POOL: Personality[] = [
  'profissional',
  'profissional',
  'baladeiro',
  'mercenario',
  'lider',
  'pipoqueiro',
  'racudo',
  'racudo',
  'vaidoso',
]

/** Personalidade estável derivada do id (usada em atletas sem personalidade salva). */
export const personalityFromId = (id: string): Personality =>
  PERSONALITY_POOL[Math.floor(seeded(`${id}:persona`) * PERSONALITY_POOL.length)] ?? 'profissional'

export const DEFAULT_FORM = 6.5

export const formLabel = (form: number): { label: string; tone: 'money' | 'gold' | 'crisis' } => {
  if (form >= 8) return { label: 'Voando', tone: 'money' }
  if (form >= 7) return { label: 'Em alta', tone: 'money' }
  if (form >= 5.5) return { label: 'Regular', tone: 'gold' }
  if (form >= 4.5) return { label: 'Oscilando', tone: 'gold' }
  return { label: 'Em crise', tone: 'crisis' }
}

/** Cláusulas padrão de um contrato novo, a partir do salário e do valor de mercado. */
export const defaultClauses = (salary: number, marketValue: number): ContractClauses => ({
  signingBonus: Math.round(salary * 2),
  releaseClause: Math.round(Math.max(marketValue * 2, salary * 40)),
  goalBonus: Math.round(salary * 0.05),
  imageRights: 50,
  sellOnPercent: 0,
  underTable: 0,
  kickback: 0,
})

/** Completa cláusulas ausentes ou inválidas (saves antigos). */
export const sanitizeClauses = (raw: unknown, salary: number, marketValue: number): ContractClauses => {
  const base = defaultClauses(salary, marketValue)
  if (typeof raw !== 'object' || raw === null) return base
  const src = raw as Record<string, unknown>
  const out = { ...base }
  for (const key of Object.keys(base) as (keyof ContractClauses)[]) {
    const v = src[key]
    if (typeof v === 'number' && Number.isFinite(v) && v >= 0) out[key] = v
  }
  return out
}

/** Atualiza a forma com a nota de um jogo (média móvel). */
export const updateForm = (form: number, rating: number): number => clamp(form * 0.65 + rating * 0.35, 1, 10)

const PERSONALITY_IDS = Object.keys(PERSONALITIES) as Personality[]

/** Garante personalidade, forma e cláusulas válidas num atleta vindo de save antigo. */
export const normalizeTraits = <T extends { id: string; salary: number }>(
  p: T & Partial<{ personality: unknown; form: unknown; clauses: unknown }>,
  marketValue: number,
): T & { personality: Personality; form: number; clauses: ContractClauses } => ({
  ...p,
  personality: PERSONALITY_IDS.includes(p.personality as Personality) ? (p.personality as Personality) : personalityFromId(p.id),
  form: typeof p.form === 'number' && Number.isFinite(p.form) ? clamp(p.form, 1, 10) : DEFAULT_FORM,
  clauses: sanitizeClauses(p.clauses, p.salary, marketValue),
})
