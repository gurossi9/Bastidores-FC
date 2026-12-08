import { formatCompactMoney } from '../../lib/format'
import { uid } from '../../lib/random'
import type { PhoneReplyOption } from '../../types/phone'
import type { ThreadDraft } from '../../stores/phoneStore'

/**
 * Conversas do Bastidores Phone nos Modos 3 (carreira de jogador) e 4 (torcida organizada).
 * Todos os personagens são fictícios; clubes reais aparecem só como cenário esportivo.
 */

const opt = (o: Omit<PhoneReplyOption, 'id'>): PhoneReplyOption => ({ id: uid('o'), ...o })

export interface LifeContext {
  /** Caixa do atleta (Modo 3) ou da organizada (Modo 4). */
  cash: number
  energy: number
}

const cashFor = (ctx: LifeContext, pct: number, min: number, max: number): number =>
  Math.round(Math.min(max, Math.max(min, Math.max(0, ctx.cash) * pct)))

// ——— Modo 3: Da Várzea ao Topo ———

const playerDraft = (
  contactName: string,
  role: string,
  initials: string,
  color: string,
  opening: string[],
  options: PhoneReplyOption[],
  ttlMs?: number,
): ThreadDraft => ({
  mode: 'player',
  kind: 'contact',
  contactName,
  role,
  initials,
  color,
  opening,
  options,
  ...(ttlMs ? { ttlMs } : {}),
})

export const coachTalk = (ctx: LifeContext): ThreadDraft => {
  const extra = cashFor(ctx, 0.01, 80, 20000)
  return playerDraft(
    'Professor Almeida',
    'Treinador',
    'PA',
    '#10b981',
    ['Tenho visto sua dedicação nos treinos.', 'Quer fazer um trabalho extra com a comissão depois do treino coletivo?'],
    [
      opt({
        text: 'Fechou, fico depois do treino',
        hint: 'Energia −5',
        answer: 'Gosto de quem fica. Vou lembrar disso na hora de escalar.',
        effect: { coachRel: 6, discipline: 2, energy: -5 },
      }),
      opt({
        text: 'Pago um curso de análise de jogo',
        hint: `Custa ${formatCompactMoney(extra)}`,
        answer: 'Olha só, jogador pensante. Vai render.',
        effect: { cash: -extra, coachRel: 4, discipline: 3 },
      }),
      opt({ text: 'Hoje não dá, professor', answer: 'Tudo bem. Descansa que amanhã tem coletivo.', effect: { coachRel: -2, energy: 2 } }),
    ],
    5 * 60_000,
  )
}

export const sponsorPitch = (ctx: LifeContext): ThreadDraft => {
  const fee = cashFor(ctx, 0.05, 400, 150000)
  return playerDraft(
    'Zé Comissão',
    'Empresário de confiança',
    'ZC',
    '#3b82f6',
    ['Apareceu uma marca de suplementos querendo fazer uma foto contigo.', 'É coisa rápida, mas rende uns trocados e uns seguidores.'],
    [
      opt({
        text: 'Topo, marca o horário',
        hint: `Rende ${formatCompactMoney(fee)}`,
        answer: 'Fechado. Sorri bastante e não esquece de agradecer.',
        effect: { cash: fee, fame: 3, energy: -4 },
      }),
      opt({ text: 'Prefiro focar no jogo', answer: 'Beleza. Quem foca no jogo, o jogo premia.', effect: { discipline: 2, coachRel: 2 } }),
    ],
    5 * 60_000,
  )
}

export const nightOutInvite = (): ThreadDraft =>
  playerDraft(
    'Binho do Elenco',
    'Colega de equipe',
    'BE',
    '#f59e0b',
    ['Tem resenha hoje depois do treino, sem pressa.', 'Vai todo mundo. Vai dar essa de caseiro?'],
    [
      opt({
        text: 'Vou, mas só um pouquinho',
        hint: 'Condição −, moral +',
        answer: 'Esse é o espírito! Só um pouquinho, claro, claro.',
        effect: { mood: 8, coachRel: -3, discipline: -3, condition: -4 },
      }),
      opt({
        text: 'Fico em casa e descanso',
        hint: 'Condição +',
        answer: 'Respeito. Quem dorme bem joga bem.',
        effect: { discipline: 3, condition: 5, energy: 4, mood: -2 },
      }),
    ],
    5 * 60_000,
  )

export const fanMessage = (): ThreadDraft =>
  playerDraft(
    'Torcedor Mirim',
    'Seguidor nas redes',
    'TM',
    '#ef4444',
    ['Você é meu jogador favorito! Posso mostrar seu gol pro pessoal da escola?', 'Faz um vídeo rapidinho pra mim?'],
    [
      opt({
        text: 'Grava o vídeo agora',
        hint: 'Fama +, energia −',
        answer: 'Obrigado! Vou colocar na parede do quarto!',
        effect: { fame: 3, mood: 5, energy: -3 },
      }),
      opt({ text: 'Manda um abraço e boa sorte', answer: 'Valeu demais, vou te apoiar sempre!', effect: { fame: 1, mood: 2 } }),
    ],
    5 * 60_000,
  )

export const momCall = (): ThreadDraft =>
  playerDraft(
    'Dona Cida',
    'Mãe',
    'DC',
    '#ec4899',
    ['Filho, você tá se alimentando direito?', 'Vi seu jogo e fiquei com o coração na mão.'],
    [
      opt({ text: 'Tô sim, mãe, pode ficar tranquila', answer: 'Então tá. Mas liga mais.', effect: { mood: 5 } }),
      opt({
        text: 'Vou aí no domingo almoçar',
        hint: 'Energia +, condição +',
        answer: 'Faço aquele feijão que você gosta! Traz o pessoal.',
        effect: { mood: 8, condition: 4, energy: 4, discipline: 1 },
      }),
    ],
    6 * 60_000,
  )

export const careerMatchReaction = (
  opponent: string,
  rating: number,
  goals: number,
  assists: number,
  score: string,
  ctx: LifeContext,
): ThreadDraft => {
  const great = rating >= 7.5
  const poor = rating < 6
  const bonus = cashFor(ctx, 0.01, 100, 50000)
  const line = great
    ? `${score} contra o ${opponent} e nota ${rating.toFixed(1)}${goals ? `, ${goals} gol(s)` : ''}${assists ? `, ${assists} assistência(s)` : ''}. Jogou demais!`
    : poor
      ? `${score} contra o ${opponent}. Nota ${rating.toFixed(1)}: a gente precisa conversar sobre a atuação.`
      : `${score} contra o ${opponent}. Nota ${rating.toFixed(1)}: jogo correto, dá pra melhorar.`
  return playerDraft(
    'Zé Comissão',
    'Empresário de confiança',
    'ZC',
    '#3b82f6',
    [line, great ? 'A imprensa já está ligando. O que você quer fazer?' : 'Como você quer reagir?'],
    great
      ? [
          opt({ text: 'Dar entrevista e agradecer o time', hint: 'Fama +', answer: 'Perfeito. Humildade vende bem.', effect: { fame: 3, coachRel: 2, energy: -3 } }),
          opt({ text: 'Pagar um jantar pro elenco', hint: `Custa ${formatCompactMoney(bonus)}`, answer: 'Os caras vão adorar. Capricha.', effect: { cash: -bonus, mood: 4, coachRel: 2 } }),
        ]
      : [
          opt({ text: 'Fico mais uma hora no treino', hint: 'Energia −', answer: 'É assim que se evolui. Sem desculpa.', effect: { discipline: 3, coachRel: 3, energy: -4 } }),
          opt({ text: 'Dia de cabeça fria e descanso', answer: 'Às vezes é isso mesmo. Amanhã é outro dia.', effect: { mood: 3, energy: 4 } }),
        ],
    5 * 60_000,
  )
}

export const careerOfferAlert = (club: string, salary: number, offerId: string, ttlMs: number): ThreadDraft =>
  playerDraft(
    'Zé Comissão',
    'Empresário de confiança',
    'ZC',
    '#3b82f6',
    [`Chegou proposta do ${club}.`, `Salário de ${formatCompactMoney(salary)} por mês. Os detalhes estão na aba Mercado, mas dá pra decidir por aqui.`],
    [
      opt({
        text: 'Aceito a proposta',
        hint: 'Assina o contrato',
        answer: 'Fechado! Vou cuidar da papelada e avisar o clube.',
        effect: {},
        call: { type: 'accept-offer', offerId },
      }),
      opt({
        text: 'Recuso, fico por aqui',
        answer: 'Beleza. Sem pressa, outras vão aparecer.',
        effect: {},
        call: { type: 'reject-offer', offerId },
      }),
      opt({ text: 'Vou analisar com calma', answer: 'Combinado. Só não deixa passar do prazo.', effect: {} }),
    ],
    ttlMs,
  )

// ——— Modo 4: Rei da Arquibancada ———

const fansDraft = (
  contactName: string,
  role: string,
  initials: string,
  color: string,
  opening: string[],
  options: PhoneReplyOption[],
  ttlMs?: number,
): ThreadDraft => ({
  mode: 'fans',
  kind: 'crowd',
  contactName,
  role,
  initials,
  color,
  opening,
  options,
  ...(ttlMs ? { ttlMs } : {}),
})

export const boardRequest = (ctx: LifeContext): ThreadDraft => {
  const cost = cashFor(ctx, 0.03, 150, 40000)
  return fansDraft(
    'Sr. Vasconcelos',
    'Diretoria do clube',
    'SV',
    '#3b82f6',
    ['A diretoria quer ver a organizada no projeto de ingresso solidário.', 'Se vocês toparem, melhora a relação e saem mais ingressos pro setor.'],
    [
      opt({
        text: 'Topamos, vamos organizar',
        hint: `Custa ${formatCompactMoney(cost)}`,
        answer: 'Perfeito. Vou avisar o departamento de marketing.',
        effect: { cash: -cost, boardRel: 6, image: 4, energy: -4 },
      }),
      opt({ text: 'Agora não dá, mas fica de pé', answer: 'Entendo. A proposta continua de pé.', effect: { boardRel: -1 } }),
    ],
    5 * 60_000,
  )
}

export const policeBriefing = (): ThreadDraft =>
  fansDraft(
    'Tenente Rocha',
    'Policiamento do estádio',
    'TR',
    '#64748b',
    ['Preciso da lista de saída das caravanas e do plano de entrada.', 'Se vocês entregarem organizado, facilita todo o dia do jogo.'],
    [
      opt({
        text: 'Mando a lista agora',
        hint: 'Autoridades +, calor −',
        answer: 'Obrigado pela colaboração. Dia de jogo vai ser mais tranquilo.',
        effect: { authRel: 5, heat: -5, energy: -3 },
      }),
      opt({ text: 'Mando amanhã de manhã', answer: 'Combinado. Não demora que a escala fecha.', effect: { authRel: 1 } }),
    ],
    5 * 60_000,
  )

export const wingFunding = (ctx: LifeContext): ThreadDraft => {
  const cost = cashFor(ctx, 0.04, 200, 60000)
  return fansDraft(
    'Mestre Tamborim',
    'Líder da bateria',
    'MT',
    '#ef4444',
    ['A bateria precisa de couro novo e de manutenção nos surdos.', 'Sem isso o jogo de domingo fica sem som.'],
    [
      opt({
        text: 'Pago o material da bateria',
        hint: `Custa ${formatCompactMoney(cost)}`,
        answer: 'Domingo vai ter surdão! Obrigado, líder.',
        effect: { cash: -cost, respect: 2, unity: 4, image: 2 },
      }),
      opt({ text: 'Fazemos uma vaquinha entre as alas', answer: 'Sem problema. Vou passar a lata.', effect: { unity: 1, energy: -3 } }),
      opt({ text: 'Esse mês não tem verba', answer: 'Beleza... mas assim a festa perde força.', effect: { unity: -3, respect: -1 } }),
    ],
    5 * 60_000,
  )
}

export const reporterInterview = (): ThreadDraft =>
  fansDraft(
    'Nana Microfone',
    'Repórter de arquibancada',
    'NM',
    '#f59e0b',
    ['Posso fazer uma reportagem com a organizada antes do jogo?', 'Quero mostrar a parte bonita da arquibancada.'],
    [
      opt({
        text: 'Pode vir, a festa é de todo mundo',
        hint: 'Imagem +, energia −',
        answer: 'Combinado. Vou levar o câmera e um lanche pra galera.',
        effect: { image: 6, respect: 1, energy: -4 },
      }),
      opt({ text: 'Agora não, estamos organizando tudo', answer: 'Tranquilo. Fica o convite aberto.', effect: { image: -1 } }),
    ],
    5 * 60_000,
  )

export const fansMatchReaction = (opponent: string, result: 'W' | 'D' | 'L', score: string, ctx: LifeContext): ThreadDraft => {
  const cost = cashFor(ctx, 0.02, 150, 30000)
  const opening =
    result === 'W'
      ? [`${score} em cima do ${opponent}! A festa funcionou.`, 'A galera quer comemorar. Libera uma resenha?']
      : result === 'D'
        ? [`${score} com o ${opponent}. Foi duro, mas a torcida cantou o jogo todo.`, 'Vamos manter o astral?']
        : [`${score} pro ${opponent}. Time caiu, mas a arquibancada não pode cair.`, 'A galera tá abalada. Algum recado?']
  return fansDraft(
    'Seu Dida',
    'Diretor da organizada',
    'SD',
    '#ef4444',
    opening,
    [
      opt({
        text: result === 'W' ? 'Libera a resenha' : 'Pago um lanche pra galera',
        hint: `Custa ${formatCompactMoney(cost)}`,
        answer: 'Aí sim! Hoje ninguém volta pra casa de cabeça baixa.',
        effect: { cash: -cost, unity: 4, respect: result === 'W' ? 2 : 1 },
      }),
      opt({ text: 'Manda um recado de apoio no grupo', answer: 'Mandei. A galera já respondeu com emoji.', effect: { unity: 2, energy: -2 } }),
    ],
    5 * 60_000,
  )
}

export const fansEventAlert = (title: string): ThreadDraft =>
  fansDraft(
    'Seu Dida',
    'Diretor da organizada',
    'SD',
    '#ef4444',
    [`Líder, apareceu um assunto sério: "${title}".`, 'Está na aba de decisões esperando a sua resposta.'],
    [opt({ text: 'Vou resolver já', answer: 'Combinado. A galera aguarda.', effect: {} })],
    6 * 60_000,
  )

export const LIFE_RUMORS_PLAYER = [
  'Olheiros circulam pelas peneiras da cidade, de olho em jovens promessas.',
  'Treino aberto vira atração: moleque do bairro faz golaço e vira assunto no zap.',
  'Clube de Série B estuda reforçar o ataque para a próxima janela.',
  'Mercado aquece e empresários trocam mensagens de madrugada.',
  'Convocação da seleção sub-20 sai na sexta; a expectativa é grande.',
]

export const LIFE_RUMORS_FANS = [
  'Festa nas arquibancadas: mosaico de 40 metros vira assunto da semana.',
  'Clube anuncia novo setor popular e a torcida já faz planos de ocupar.',
  'Caravana lota 12 ônibus e atravessa o estado para apoiar o time.',
  'Bateria da organizada ganha elogio em rede nacional de TV.',
  'Federação reforça orientação de segurança para jogos de grande público.',
]
