import type { Personality } from '../types/football'
import { PERSONALITIES } from './football'
import { createSession, moneyStep, roundTo, type NegotiationSession } from './negotiation'

/** Modelos de negociação usados pelos dois modos. */

interface ContractTarget {
  name: string
  nickname: string
  age: number
  personality: Personality
}

const persona = (p: Personality) => PERSONALITIES[p]

/** Anos que o atleta quer e se prefere contrato longo (segurança) ou curto (liberdade). */
const yearsPreference = (age: number, personality: Personality): { ideal: number; wants: 'more' | 'less' } => {
  const w = persona(personality).weights
  if (age >= 29 || w.security > w.freedom) return { ideal: age >= 32 ? 2 : 3, wants: 'more' }
  return { ideal: age <= 22 ? 2 : 3, wants: 'less' }
}

/**
 * Cartola: o clube (você) oferece contrato ao atleta. O atleta é o outro lado.
 * Campos ilegais: pagamento por fora (sai do seu bolso) e retorno para o presidente (o atleta paga).
 */
export const clubToPlayerSession = (input: {
  player: ContractTarget
  /** Salário de referência por rodada. */
  baseSalary: number
  marketValue: number
  renewal: boolean
  clubName: string
}): NegotiationSession => {
  const { player, baseSalary, marketValue, renewal } = input
  const w = persona(player.personality).weights
  const step = moneyStep(baseSalary)
  const salaryIdeal = roundTo(baseSalary * (renewal ? 1.12 : 1.22) * (0.85 + w.money * 0.15), step)
  const years = yearsPreference(player.age, player.personality)
  const bigStep = moneyStep(marketValue)
  return createSession({
    title: renewal ? `Renovação de ${player.nickname}` : `Contrato de ${player.nickname}`,
    subtitle: renewal ? `Atleta do ${input.clubName}` : `Chegada ao ${input.clubName}`,
    counterpart: player.nickname,
    counterpartRole: 'Atleta e staff (pai, assessor e o primo "advogado")',
    personality: player.personality,
    moneySuffix: '/rod.',
    illegalReference: salaryIdeal * 6,
    opening: renewal
      ? `${player.nickname} chega com o pai, o assessor e um primo que se apresenta como advogado. "Vamos conversar, mas o mercado está de olho."`
      : `${player.nickname} chega de óculos escuros: "Eu tenho outras três propostas. Uma é da Arábia."`,
    fields: [
      {
        key: 'salary',
        label: 'Salário',
        hint: 'Por rodada. Pesa na folha toda semana.',
        unit: 'money',
        periodic: true,
        min: roundTo(baseSalary * 0.5, step),
        max: roundTo(baseSalary * 4, step),
        step,
        ideal: salaryIdeal,
        wants: 'more',
        aspect: 'money',
        weight: 3,
      },
      {
        key: 'years',
        label: 'Duração',
        hint: 'Temporadas de contrato.',
        unit: 'years',
        min: 1,
        max: 5,
        step: 1,
        ideal: years.ideal,
        wants: years.wants,
        aspect: 'security',
        weight: 1.2,
      },
      {
        key: 'signingBonus',
        label: 'Luvas',
        hint: 'Pagas de uma vez, na assinatura.',
        unit: 'money',
        min: 0,
        max: roundTo(salaryIdeal * 20, step),
        step,
        ideal: roundTo(salaryIdeal * (renewal ? 2 : 3), step),
        wants: 'more',
        aspect: 'money',
        weight: 1.2,
      },
      {
        key: 'releaseClause',
        label: 'Multa rescisória',
        hint: 'Proposta igual ou maior tira o atleta do clube.',
        unit: 'money',
        min: roundTo(marketValue * 0.5, bigStep),
        max: roundTo(marketValue * 6, bigStep),
        step: bigStep,
        ideal: roundTo(marketValue * 1.4, bigStep),
        wants: 'less',
        aspect: 'freedom',
        weight: 0.9,
        value: roundTo(marketValue * 2, bigStep),
      },
      {
        key: 'goalBonus',
        label: 'Bônus por gol',
        hint: 'Pago a cada gol marcado.',
        unit: 'money',
        min: 0,
        max: roundTo(salaryIdeal * 0.5, step),
        step,
        ideal: roundTo(salaryIdeal * 0.08, step),
        wants: 'more',
        aspect: 'bonus',
        weight: 0.6,
      },
      {
        key: 'imageRights',
        label: 'Direitos de imagem',
        hint: '% da imagem que fica com o atleta.',
        unit: 'percent',
        min: 0,
        max: 100,
        step: 5,
        ideal: player.personality === 'vaidoso' ? 80 : 50,
        wants: 'more',
        aspect: 'image',
        weight: 0.6,
      },
      {
        key: 'underTable',
        label: 'Pagamento por fora',
        hint: 'Sai do seu bolso, em espécie. Ilegal: aumenta a investigação.',
        unit: 'money',
        min: 0,
        max: roundTo(salaryIdeal * 30, step),
        step,
        ideal: 0,
        wants: 'more',
        aspect: 'money',
        weight: 0,
        illegal: true,
      },
      {
        key: 'kickback',
        label: 'Retorno para o presidente',
        hint: 'Contrato de gaveta: o staff devolve parte para você. Ilegal.',
        unit: 'money',
        min: 0,
        max: roundTo(salaryIdeal * 15, step),
        step,
        ideal: 0,
        wants: 'less',
        aspect: 'money',
        weight: 0,
        illegal: true,
      },
    ],
  })
}

/**
 * Cartola: compra do passe com o clube vendedor. O diretor de futebol do outro clube é o outro lado.
 * Campo ilegal: propina para o diretor (sai do seu bolso e amolece o preço).
 */
export const transferFeeSession = (input: {
  player: ContractTarget
  sellerClub: string
  marketValue: number
  directorPersonality: Personality
}): NegotiationSession => {
  const step = moneyStep(input.marketValue)
  const fee = roundTo(input.marketValue * 1.1, step)
  return createSession({
    title: `Compra de ${input.player.nickname}`,
    subtitle: `Negociação com o ${input.sellerClub}`,
    counterpart: `Diretor de futebol do ${input.sellerClub}`,
    counterpartRole: 'Dirigente do clube vendedor',
    personality: input.directorPersonality,
    moneySuffix: '',
    illegalReference: fee * 0.15,
    patienceBonus: 1,
    opening: `"${input.player.nickname} não está à venda. Mas tudo tem um preço, presidente. Café?"`,
    fields: [
      {
        key: 'fee',
        label: 'Valor do passe',
        hint: 'Sai do cofre do clube na assinatura.',
        unit: 'money',
        min: roundTo(input.marketValue * 0.3, step),
        max: roundTo(input.marketValue * 4, step),
        step,
        ideal: fee,
        wants: 'more',
        aspect: 'fee',
        weight: 3,
      },
      {
        key: 'sellOnPercent',
        label: '% de revenda',
        hint: 'Parte de uma venda futura que volta para eles.',
        unit: 'percent',
        min: 0,
        max: 50,
        step: 5,
        ideal: 15,
        wants: 'more',
        aspect: 'fee',
        weight: 0.6,
      },
      {
        key: 'bribe',
        label: 'Agrado para o intermediário',
        hint: 'Do seu bolso, para uma "consultoria" de fachada que jura destravar o negócio. Ilegal: aumenta a investigação.',
        unit: 'money',
        min: 0,
        max: roundTo(fee * 0.5, step),
        step,
        ideal: 0,
        wants: 'more',
        aspect: 'money',
        weight: 0,
        illegal: true,
      },
    ],
  })
}

/**
 * Empresário: você negocia o contrato do seu atleta com o clube. O diretor do clube é o outro lado.
 * Campo ilegal: comissão por fora para a agência (Caixa 2).
 */
export const agentToClubSession = (input: {
  player: ContractTarget
  clubName: string
  /** Salário de mercado mensal. */
  marketSalary: number
  marketValue: number
  renewal: boolean
  directorPersonality: Personality
  labia: number
}): NegotiationSession => {
  const step = moneyStep(input.marketSalary)
  const bigStep = moneyStep(input.marketValue)
  const salaryIdeal = roundTo(input.marketSalary * (input.renewal ? 1.05 : 1), step)
  const labiaBonus = Math.max(0, input.labia - 5)
  return createSession({
    title: input.renewal ? `Renovação de ${input.player.nickname}` : `Contrato de ${input.player.nickname}`,
    subtitle: `Mesa com o ${input.clubName}`,
    counterpart: `Diretor de futebol do ${input.clubName}`,
    counterpartRole: 'Dirigente do clube',
    personality: input.directorPersonality,
    moneySuffix: '/mês',
    illegalReference: input.marketValue * 0.05,
    patienceBonus: Math.floor(labiaBonus / 15),
    opening: input.renewal
      ? `"O ${input.player.nickname} é importante, mas o clube vive um momento de contenção." Ele diz isso de Rolex no pulso.`
      : `"Gostamos do ${input.player.nickname}. Mas o orçamento está apertado." Atrás dele, um quadro de R$ 40 mil.`,
    fields: [
      {
        key: 'salary',
        label: 'Salário do atleta',
        hint: 'Mensal. Quanto maior, mais a agência fatura com o atleta.',
        unit: 'money',
        periodic: true,
        min: roundTo(input.marketSalary * 0.5, step),
        max: roundTo(input.marketSalary * 4, step),
        step,
        ideal: salaryIdeal,
        wants: 'less',
        aspect: 'fee',
        weight: 2.5,
        value: roundTo(salaryIdeal * 1.15, step),
      },
      {
        key: 'years',
        label: 'Duração',
        hint: 'O clube prefere contratos longos.',
        unit: 'years',
        min: 1,
        max: 5,
        step: 1,
        ideal: 4,
        wants: 'more',
        aspect: 'security',
        weight: 0.8,
        value: 3,
      },
      {
        key: 'signingBonus',
        label: 'Luvas do atleta',
        hint: 'Pagas ao atleta na assinatura.',
        unit: 'money',
        min: 0,
        max: roundTo(salaryIdeal * 12, step),
        step,
        ideal: roundTo(salaryIdeal * 1, step),
        wants: 'less',
        aspect: 'fee',
        weight: 1,
        value: roundTo(salaryIdeal * 1.6, step),
      },
      {
        key: 'releaseClause',
        label: 'Multa rescisória',
        hint: 'Multa baixa facilita a sua próxima venda.',
        unit: 'money',
        min: roundTo(input.marketValue * 0.5, bigStep),
        max: roundTo(input.marketValue * 6, bigStep),
        step: bigStep,
        ideal: roundTo(input.marketValue * 3, bigStep),
        wants: 'more',
        aspect: 'fee',
        weight: 0.8,
        value: roundTo(input.marketValue * 2.2, bigStep),
      },
      {
        key: 'agentFee',
        label: 'Comissão da agência',
        hint: 'Paga à agência, no caixa limpo.',
        unit: 'money',
        min: 0,
        max: roundTo(input.marketValue * 0.3, bigStep),
        step: bigStep,
        ideal: roundTo(input.marketValue * 0.05, bigStep),
        wants: 'less',
        aspect: 'fee',
        weight: 1.2,
        value: roundTo(input.marketValue * 0.08, bigStep),
      },
      {
        key: 'underTable',
        label: 'Comissão por fora',
        hint: 'Vai para o Caixa 2 da agência. Ilegal: aumenta o risco.',
        unit: 'money',
        min: 0,
        max: roundTo(input.marketValue * 0.3, bigStep),
        step: bigStep,
        ideal: 0,
        wants: 'less',
        aspect: 'money',
        weight: 0,
        illegal: true,
      },
    ],
  })
}

/**
 * Cartola: um clube quer comprar um atleta seu. O diretor comprador quer pagar menos.
 * Campo ilegal: retorno para o presidente (o comprador paga por fora para você liberar).
 */
export const clubSaleSession = (input: {
  player: ContractTarget
  buyerClub: string
  offerFee: number
  marketValue: number
  directorPersonality: Personality
}): NegotiationSession => {
  const step = moneyStep(input.offerFee)
  return createSession({
    title: `Venda de ${input.player.nickname}`,
    subtitle: `Proposta do ${input.buyerClub}`,
    counterpart: `Diretor de futebol do ${input.buyerClub}`,
    counterpartRole: 'Dirigente do clube comprador',
    personality: input.directorPersonality,
    moneySuffix: '',
    illegalReference: input.offerFee * 0.12,
    patienceBonus: 1,
    opening: `"A proposta é boa, presidente. Pensa no caixa do clube. E no seu também, se é que me entende."`,
    fields: [
      {
        key: 'fee',
        label: 'Valor da venda',
        hint: 'Entra no cofre do clube.',
        unit: 'money',
        min: roundTo(input.offerFee * 0.5, step),
        max: roundTo(Math.max(input.offerFee, input.marketValue) * 3, step),
        step,
        ideal: roundTo(input.offerFee, step),
        wants: 'less',
        aspect: 'fee',
        weight: 3,
        value: roundTo(input.offerFee * 1.2, step),
      },
      {
        key: 'kickback',
        label: 'Retorno via consultoria',
        hint: 'Uma consultoria de fachada fatura "assessoria" e deposita na sua conta para você liberar. Ilegal: aumenta a investigação.',
        unit: 'money',
        min: 0,
        max: roundTo(input.offerFee * 0.3, step),
        step,
        ideal: 0,
        wants: 'less',
        aspect: 'money',
        weight: 0,
        illegal: true,
      },
    ],
  })
}

/**
 * Empresário: um clube quer o passe do seu atleta. O diretor comprador quer pagar menos.
 * A agência pode manter uma % do passe para a próxima venda. Campo ilegal: luvas em dinheiro vivo para a agência.
 */
export const agentSaleSession = (input: {
  player: ContractTarget
  buyerClub: string
  offerFee: number
  ownership: number
  directorPersonality: Personality
  labia: number
}): NegotiationSession => {
  const step = moneyStep(input.offerFee)
  return createSession({
    title: `Venda de ${input.player.nickname}`,
    subtitle: `Proposta do ${input.buyerClub} · sua parte: ${input.ownership}% do passe`,
    counterpart: `Diretor de futebol do ${input.buyerClub}`,
    counterpartRole: 'Dirigente do clube comprador',
    personality: input.directorPersonality,
    moneySuffix: '',
    illegalReference: input.offerFee * 0.1,
    patienceBonus: Math.floor(Math.max(0, input.labia - 5) / 15),
    opening: `"Viemos por respeito ao ${input.player.nickname}. Mas é a nossa última proposta." Foi a primeira.`,
    fields: [
      {
        key: 'fee',
        label: 'Valor do passe (100%)',
        hint: 'Você recebe a parte que é da agência.',
        unit: 'money',
        min: roundTo(input.offerFee * 0.5, step),
        max: roundTo(input.offerFee * 3, step),
        step,
        ideal: roundTo(input.offerFee, step),
        wants: 'less',
        aspect: 'fee',
        weight: 3,
        value: roundTo(input.offerFee * 1.2, step),
      },
      {
        key: 'sellOnPercent',
        label: '% do passe que a agência mantém',
        hint: 'Garante uma fatia da próxima venda.',
        unit: 'percent',
        min: 0,
        max: 50,
        step: 5,
        ideal: 0,
        wants: 'less',
        aspect: 'fee',
        weight: 0.9,
        value: 10,
      },
      {
        key: 'underTable',
        label: 'Luvas em dinheiro vivo',
        hint: 'Pagas por um "parceiro" de fachada numa mala no estacionamento, direto para o Caixa 2. Ilegal: aumenta o risco.',
        unit: 'money',
        min: 0,
        max: roundTo(input.offerFee * 0.25, step),
        step,
        ideal: 0,
        wants: 'less',
        aspect: 'money',
        weight: 0,
        illegal: true,
      },
    ],
  })
}
