import type { Personality } from '../types/football'
import { clamp, formatCompactMoney } from './format'
import { PERSONALITIES } from './football'
import { chance, pick, uid } from './random'

/** Mesa de negociação genérica, no estilo do formulário de contrato do Football Manager. */

export type FieldUnit = 'money' | 'years' | 'percent'
export type FieldAspect = 'money' | 'bonus' | 'security' | 'freedom' | 'image' | 'fee'

export interface NegotiationField {
  key: string
  label: string
  hint: string
  unit: FieldUnit
  min: number
  max: number
  step: number
  /** Valor da sua proposta atual. */
  value: number
  /** O que o outro lado quer (vai cedendo a cada contraproposta). */
  ideal: number
  /** Se o outro lado prefere este campo mais alto ou mais baixo. */
  wants: 'more' | 'less'
  aspect: FieldAspect
  weight: number
  /** Campo ilegal (por fora / retorno). */
  illegal?: boolean
  /** Valor recorrente (salário): recebe o sufixo do período, como "/rod.". */
  periodic?: boolean
}

export interface NegotiationMessage {
  id: string
  from: 'you' | 'them' | 'system'
  text: string
}

export type NegotiationStatus = 'open' | 'accepted' | 'walked' | 'reported' | 'cancelled'

export interface NegotiationSession {
  id: string
  title: string
  subtitle: string
  counterpart: string
  counterpartRole: string
  /** Personalidade de quem está do outro lado (atleta ou dirigente). */
  personality: Personality
  /** Humor de 0 a 100; cai com propostas ruins. */
  mood: number
  patience: number
  maxPatience: number
  /** Unidade exibida ao lado dos valores em R$ (ex.: "/rod."). */
  moneySuffix: string
  fields: NegotiationField[]
  messages: NegotiationMessage[]
  status: NegotiationStatus
  round: number
  /** Valor de referência em R$ para medir o tamanho de um pagamento ilegal. */
  illegalReference: number
  /** Quanto o outro lado gosta de dinheiro por fora (−1 a 1). */
  illegalTaste: number
  /** Chance de denunciar uma proposta ilegal quando não gosta dela. */
  snitchChance: number
  /** Último nível de satisfação calculado (0 a ~1,2), para a barra de clima. */
  lastScore: number
}

export interface NegotiationResult {
  status: NegotiationStatus
  values: Record<string, number>
  rounds: number
}

const msg = (from: NegotiationMessage['from'], text: string): NegotiationMessage => ({ id: uid('msg'), from, text })

export const formatFieldValue = (f: Pick<NegotiationField, 'unit' | 'value'>, value: number, moneySuffix = ''): string => {
  if (f.unit === 'money') return `${formatCompactMoney(value)}${moneySuffix}`
  if (f.unit === 'years') return `${value} ano${value === 1 ? '' : 's'}`
  return `${value}%`
}

/** Quão perto da exigência está um campo (0 = longe, 1 = atendido, >1 = acima). */
export const fieldSatisfaction = (f: NegotiationField): number => {
  const span = Math.max(Math.abs(f.ideal) * 0.8, f.step * 4, 1)
  const shortfall = f.wants === 'more' ? f.ideal - f.value : f.value - f.ideal
  return clamp(1 - shortfall / span, 0, 1.25)
}

const aspectWeight = (s: NegotiationSession, aspect: FieldAspect): number => {
  if (aspect === 'fee') return 1.4
  return PERSONALITIES[s.personality].weights[aspect]
}

/** Satisfação geral do outro lado com a proposta atual. */
export const evaluateOffer = (s: NegotiationSession): { score: number; illegalAmount: number } => {
  let total = 0
  let weights = 0
  let illegalAmount = 0
  let illegalGain = 0
  let illegalCost = 0
  for (const f of s.fields) {
    if (f.illegal) {
      // Ilegal: quem recebe por fora reage pelo gosto por dinheiro sujo; quem paga por fora sente no bolso.
      illegalAmount += f.value
      if (f.wants === 'more') illegalGain += f.value
      else illegalCost += f.value
      continue
    }
    const w = f.weight * aspectWeight(s, f.aspect)
    total += fieldSatisfaction(f) * w
    weights += w
  }
  const base = weights > 0 ? total / weights : 1
  const ref = Math.max(1, s.illegalReference)
  const gainShare = Math.min(1.5, illegalGain / ref)
  const costShare = Math.min(2, illegalCost / ref)
  const illegalEffect =
    (illegalGain > 0 ? s.illegalTaste * 0.18 * Math.max(0.3, gainShare) : 0) -
    (illegalCost > 0 ? costShare * (0.25 - Math.max(0, s.illegalTaste) * 0.12) + (s.illegalTaste < 0 ? 0.08 : 0) : 0)
  const moodEffect = (s.mood - 50) / 600
  return { score: base + illegalEffect + moodEffect, illegalAmount }
}

const describeDemand = (s: NegotiationSession, f: NegotiationField): string => {
  const v = formatFieldValue(f, Math.round(f.ideal), f.periodic ? s.moneySuffix : '')
  if (f.wants === 'more') return `${f.label}: no mínimo ${v}`
  return `${f.label}: no máximo ${v}`
}

const ACCEPT_LINES = [
  'Fechado. Pode chamar o fotógrafo.',
  'Negócio feito. Mas o camarote da mãe é por conta de vocês.',
  'Aceito. Vou postar foto com a camisa agora.',
  'Fechou. Manda o contrato que eu assino de caneta dourada.',
]

const COUNTER_LINES = [
  'Tá perto, mas não chegou lá.',
  'Gostei do caminho. Agora melhora.',
  'Assim não dá pra tirar foto beijando o escudo.',
  'Meu cliente pediu para eu ser firme.',
]

const REJECT_LINES = [
  'Isso é uma piada? A gente veio de longe.',
  'Com essa proposta, prefiro jogar a Série D da Mongólia.',
  'Vou fingir que não li isso.',
  'Proposta de padaria. Próxima.',
]

const WALK_LINES = [
  'Chega. A gente vai escutar outras propostas.',
  'Perdemos a paciência. Boa sorte no mercado.',
  'Levantamos da mesa. Não liga mais.',
]

const SNITCH_LINES = [
  'Por fora? Vou levar isso ao jurídico do sindicato. E à imprensa.',
  'Isso tá gravado, presidente. Até logo.',
]

/** Envia a proposta atual e devolve a sessão atualizada com a reação do outro lado. */
export const submitOffer = (session: NegotiationSession): NegotiationSession => {
  if (session.status !== 'open') return session
  const s: NegotiationSession = { ...session, fields: session.fields.map((f) => ({ ...f })), round: session.round + 1 }
  const { score, illegalAmount } = evaluateOffer(s)
  s.lastScore = score
  const offerText = s.fields
    .filter((f) => f.value !== 0 || !f.illegal)
    .map((f) => `${f.label} ${formatFieldValue(f, f.value, f.periodic ? s.moneySuffix : '')}`)
    .join(' · ')
  s.messages = [...s.messages, msg('you', `Proposta ${s.round}: ${offerText}`)]

  // Proposta ilegal para quem não gosta: pode virar denúncia.
  if (illegalAmount > 0 && s.illegalTaste < 0 && chance(s.snitchChance)) {
    s.status = 'reported'
    s.messages = [...s.messages, msg('them', pick(SNITCH_LINES)), msg('system', 'O outro lado denunciou a proposta por fora.')]
    return s
  }

  if (score >= 0.95) {
    s.status = 'accepted'
    s.messages = [...s.messages, msg('them', pick(ACCEPT_LINES))]
    return s
  }

  // Proposta perto do pedido não gasta paciência; proposta ruim gasta; proposta ofensiva gasta em dobro.
  const insulting = score < 0.5
  const patienceCost = score >= 0.85 ? 0 : insulting ? 2 : 1
  s.patience = Math.max(0, s.patience - patienceCost)
  s.mood = clamp(s.mood - (insulting ? 18 : score < 0.8 ? 9 : 3), 0, 100)

  if (s.patience <= 0) {
    s.status = 'walked'
    s.messages = [...s.messages, msg('them', pick(WALK_LINES))]
    return s
  }

  // Contraproposta: cede um pouco nos campos em que a sua oferta ficou abaixo e repete as exigências principais.
  const concede = score >= 0.85 ? 0.45 : score >= 0.7 ? 0.25 : 0.1
  const unmet = s.fields
    .filter((f) => !f.illegal && fieldSatisfaction(f) < 0.98)
    .sort((a, b) => b.weight * aspectWeight(s, b.aspect) - a.weight * aspectWeight(s, a.aspect))
  for (const f of unmet) {
    const next = f.ideal - (f.ideal - f.value) * concede
    f.ideal = f.unit === 'money' ? Math.round(next / f.step) * f.step : Math.round(next)
  }
  const demands = unmet.slice(0, 3).map((f) => describeDemand(s, f))
  const opener = insulting ? pick(REJECT_LINES) : pick(COUNTER_LINES)
  s.messages = [...s.messages, msg('them', demands.length ? `${opener} ${demands.join('; ')}.` : opener)]
  return s
}

export const sessionValues = (s: NegotiationSession): Record<string, number> =>
  Object.fromEntries(s.fields.map((f) => [f.key, f.value]))

export const fieldValue = (values: Record<string, number>, key: string): number => values[key] ?? 0

/** Arredonda um valor monetário para um passo "redondo" proporcional à grandeza. */
export const moneyStep = (reference: number): number => {
  const ref = Math.max(100, reference)
  const mag = Math.pow(10, Math.max(2, Math.floor(Math.log10(ref)) - 1))
  // Passos de ~2% a 10% do valor de referência: poucos toques para mexer na proposta.
  return ref / mag > 50 ? mag * 5 : mag
}

export const roundTo = (value: number, step: number): number => Math.max(0, Math.round(value / step) * step)

export interface SessionInit {
  title: string
  subtitle: string
  counterpart: string
  counterpartRole: string
  personality: Personality
  moneySuffix: string
  fields: (Omit<NegotiationField, 'value'> & { value?: number })[]
  illegalReference: number
  illegalTaste?: number
  snitchChance?: number
  opening: string
  patienceBonus?: number
}

/** Abertura padrão: um pouco abaixo do que o outro lado quer (ilegais começam zerados). */
const openingValue = (f: Omit<NegotiationField, 'value'>): number => {
  if (f.illegal) return 0
  const raw = f.wants === 'more' ? f.ideal * 0.85 : f.ideal * 1.2
  const stepped = f.unit === 'money' ? roundTo(raw, f.step) : Math.round(raw)
  return clamp(stepped, f.min, f.max)
}

export const createSession = (init: SessionInit): NegotiationSession => {
  const persona = PERSONALITIES[init.personality]
  const patience = Math.max(2, persona.patience + (init.patienceBonus ?? 0))
  return {
    id: uid('neg'),
    title: init.title,
    subtitle: init.subtitle,
    counterpart: init.counterpart,
    counterpartRole: init.counterpartRole,
    personality: init.personality,
    mood: 60,
    patience,
    maxPatience: patience,
    moneySuffix: init.moneySuffix,
    fields: init.fields.map((f) => ({ ...f, value: f.value ?? openingValue(f) })),
    messages: [msg('them', init.opening)],
    status: 'open',
    round: 0,
    illegalReference: init.illegalReference,
    illegalTaste: init.illegalTaste ?? persona.underTableTaste,
    snitchChance: init.snitchChance ?? persona.snitchChance,
    lastScore: 0,
  }
}
