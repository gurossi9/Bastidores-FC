import { formatCompactMoney } from '../../lib/format'
import { pick, uid } from '../../lib/random'
import type { PhoneMode, PhoneReplyOption } from '../../types/phone'
import type { ThreadDraft } from '../../stores/phoneStore'

/** Atleta citado numa mensagem (do roster da agência ou do elenco do clube). */
export interface PhoneSubject {
  id: string
  nickname: string
  salary: number
  position: string
  /** Atleta de verdade do banco de jogadores: só assuntos esportivos e de contrato. */
  real: boolean
  starter?: boolean
}

export interface PhoneBuildContext {
  mode: PhoneMode
  /** Saldo principal (caixa limpo ou cofre) e secundário (caixa 2 ou patrimônio). */
  main: number
  alt: number
  risk: number
  approval: number
  pressure: number
  investigation: number
  subject?: PhoneSubject
}

const opt = (o: Omit<PhoneReplyOption, 'id'>): PhoneReplyOption => ({ id: uid('o'), ...o })

const cash = (ctx: PhoneBuildContext, pct: number, min: number, max: number): number =>
  Math.round(Math.min(max, Math.max(min, ctx.main * pct)))

const who = (s: PhoneSubject): { name: string; initials: string } => ({
  name: s.nickname,
  initials: s.nickname
    .split(/\s+/)
    .map((w) => w[0] ?? '')
    .join('')
    .slice(0, 2)
    .toUpperCase(),
})

const PLAYER_COLORS = ['#10b981', '#3b82f6', '#f59e0b', '#a855f7', '#ef4444', '#14b8a6']

const playerDraft = (ctx: PhoneBuildContext, s: PhoneSubject, opening: string[], options: PhoneReplyOption[], ttlMs?: number): ThreadDraft => {
  const w = who(s)
  return {
    mode: ctx.mode,
    kind: 'player',
    contactName: w.name,
    role: ctx.mode === 'agent' ? `Seu atleta · ${s.position}` : `Elenco · ${s.position}`,
    initials: w.initials || '??',
    color: PLAYER_COLORS[(s.id.length + s.nickname.length) % PLAYER_COLORS.length] ?? '#10b981',
    subjectId: s.id,
    opening,
    options,
    ...(ttlMs ? { ttlMs } : {}),
  }
}

const isAgent = (ctx: PhoneBuildContext): boolean => ctx.mode === 'agent'

/** Jogador pede aumento. */
export const raiseRequest = (ctx: PhoneBuildContext, s: PhoneSubject): ThreadDraft => {
  const bonus = cash(ctx, 0.04, 400, 300000)
  const pay = isAgent(ctx) ? { cleanCash: -bonus } : { vault: -bonus }
  const third = s.real
    ? opt({
        text: 'Vou pedir ao jurídico para analisar',
        answer: 'Beleza. Só não deixa isso esfriar, tá?',
        effect: { morale: -2 },
      })
    : opt(
        isAgent(ctx)
          ? {
              text: 'Vazar a conversa para a imprensa',
              hint: 'Hype +, risco +',
              answer: 'Ihh, saiu no portal... mas parece que o povo curtiu.',
              effect: { risk: 4, hype: 10, morale: -6 },
            }
          : {
              text: 'Vazar a conversa para a imprensa',
              hint: 'Pressão +',
              answer: 'Chefe, saiu até no jornal da tarde! Ficou chato lá no vestiário.',
              effect: { pressure: 6, approval: -2, morale: -9 },
            },
      )
  return playerDraft(
    ctx,
    s,
    [`${isAgent(ctx) ? 'Chefe' : 'Presidente'}, tô vendo uns colegas ganhando bem mais que eu.`, 'Quando sai meu aumento?'],
    [
      opt({
        text: 'Fechado, manda o contrato',
        hint: `Custa ${formatCompactMoney(bonus)}`,
        answer: 'Aí sim! Já falei pra minha mãe que a casa nova sai.',
        effect: { ...pay, morale: 18 },
      }),
      opt({
        text: 'Só sai pela multa',
        hint: 'Moral −',
        answer: 'Entendi. Vou pensar no que fazer da vida então.',
        effect: { morale: -9, hype: isAgent(ctx) ? 4 : 0 },
      }),
      third,
    ],
  )
}

/** Jogador reclama de ficar na reserva. */
export const benchComplaint = (ctx: PhoneBuildContext, s: PhoneSubject): ThreadDraft => {
  const extra = cash(ctx, 0.02, 300, 150000)
  return playerDraft(
    ctx,
    s,
    ['Tô rachando banco faz tempo.', 'Se não for pra jogar, melhor eu procurar outro canto.'],
    [
      opt({
        text: 'Vou falar com o treinador',
        hint: isAgent(ctx) ? 'Energia −8' : 'Energia política −5',
        answer: 'Valeu pela força. Tô treinando dobrado!',
        effect: isAgent(ctx) ? { energy: -8, morale: 12 } : { politicalEnergy: -5, morale: 12 },
      }),
      opt({
        text: 'Tem que ralar mais e esperar a vez',
        answer: 'Tá bom... mas não vou aplaudir de braço cruzado.',
        effect: { morale: -7 },
      }),
      opt({
        text: 'Bicho extra se entrar bem',
        hint: `Custa ${formatCompactMoney(extra)}`,
        answer: 'Combinado! Pode contar com um golaço.',
        effect: isAgent(ctx) ? { cleanCash: -extra, morale: 8 } : { vault: -extra, morale: 8 },
      }),
    ],
  )
}

/** Problema pessoal (só com atletas fictícios). */
export const personalProblem = (ctx: PhoneBuildContext, s: PhoneSubject): ThreadDraft => {
  const help = cash(ctx, 0.03, 500, 200000)
  return playerDraft(
    ctx,
    s,
    ['Tô numa fase difícil, precisando resolver uns problemas em casa.', 'Dá pra adiantar uma graninha?'],
    [
      opt({
        text: 'Adianto sim, família vem primeiro',
        hint: `Custa ${formatCompactMoney(help)}`,
        answer: 'Nunca vou esquecer disso. Valeu mesmo!',
        effect: isAgent(ctx) ? { cleanCash: -help, morale: 16 } : { vault: -help, morale: 16, approval: 1 },
      }),
      opt({
        text: 'Tô contigo, mas sem dinheiro agora',
        answer: 'Já ajuda saber que tem gente do meu lado.',
        effect: { morale: 4 },
      }),
      opt({
        text: 'Contrato é contrato',
        answer: 'Entendi. Vou resolver sozinho então.',
        effect: { morale: -11 },
      }),
    ],
  )
}

/** Jornalista oferece nota (agência). */
export const pressTip = (ctx: PhoneBuildContext, s?: PhoneSubject): ThreadDraft => {
  const fee = cash(ctx, 0.03, 400, 120000)
  const subjectLine = s && !s.real ? `Tem repórter perguntando do ${s.nickname}.` : 'Tem repórter fuçando nos bastidores da agência.'
  return {
    mode: 'agent',
    kind: 'contact',
    contactName: 'Marcão Setorista',
    role: 'Jornalista setorista',
    initials: 'MS',
    color: '#f59e0b',
    ...(s && !s.real ? { subjectId: s.id } : {}),
    opening: [subjectLine, 'Dá pra eu soltar uma nota positiva ou prefere silêncio?'],
    options: [
      opt({
        text: 'Solta a nota positiva',
        hint: `Custa ${formatCompactMoney(fee)}`,
        answer: 'Fechou. Sai na coluna das 7h.',
        effect: { cleanCash: -fee, prestige: 10, ...(s && !s.real ? { hype: 8 } : {}) },
      }),
      opt({ text: 'Sem comentários', answer: 'Beleza, o silêncio também vira manchete.', effect: { risk: 1 } }),
      opt({
        text: 'Planta uma crise no rival',
        hint: 'Risco +',
        answer: 'Hmm, posso falar de "uma agência concorrente". Sem nome, né?',
        effect: { dirtyCash: -Math.min(ctx.alt, fee), risk: 5, prestige: 8 },
      }),
    ],
    ttlMs: 4 * 60_000,
  }
}

/** Advogado avisa que a PF está de olho. */
export const lawyerWarning = (ctx: PhoneBuildContext): ThreadDraft => {
  const fee = cash(ctx, 0.05, 800, 300000)
  const pay = isAgent(ctx) ? { cleanCash: -fee } : { personal: -fee }
  return {
    mode: ctx.mode,
    kind: 'contact',
    contactName: 'Dr. Mendes',
    role: ctx.mode === 'agent' ? 'Advogado desportivo' : 'Advogado do clube',
    initials: 'DM',
    color: '#3b82f6',
    opening: [
      'Doutor aqui. A Polícia Federal fez umas perguntas esquisitas sobre os contratos.',
      'Posso mandar uma "consultoria preventiva" ou o senhor prefere arriscar?',
    ],
    options: [
      opt({
        text: 'Manda a consultoria',
        hint: `Custa ${formatCompactMoney(fee)}`,
        answer: 'Já estou redigindo. Três e-mails vão sumir por motivos técnicos.',
        effect: { ...pay, ...(isAgent(ctx) ? { risk: -18 } : { investigation: -14 }) },
      }),
      opt({
        text: 'Deixa quieto, não devo nada',
        answer: 'Registrei sua posição. Em tempo: guarde os recibos.',
        effect: isAgent(ctx) ? { risk: 3 } : { investigation: 3 },
      }),
    ],
    ttlMs: 5 * 60_000,
  }
}

/** Parceiro oferece um negócio por fora (agência). */
export const sideDeal = (ctx: PhoneBuildContext): ThreadDraft => {
  const gain = cash(ctx, 0.08, 1000, 600000)
  return {
    mode: 'agent',
    kind: 'contact',
    contactName: 'Russo Parceiro',
    role: 'Empresário parceiro',
    initials: 'RP',
    color: '#a855f7',
    opening: [`Tenho um negócio. Boto ${formatCompactMoney(gain)} por fora na sua mão se você indicar meu garoto.`, 'Sem papel, sem pergunta. Topa?'],
    options: [
      opt({
        text: 'Topo, manda o malote',
        hint: 'Caixa 2 +, risco +',
        answer: 'Combinado. Mando um motoboy de confiança.',
        effect: { dirtyCash: gain, risk: 8 },
      }),
      opt({ text: 'Dessa vez não', answer: 'Tranquilo. A porta fica aberta.', effect: {} }),
    ],
    ttlMs: 4 * 60_000,
  }
}

/** Líder de torcida cobra o presidente (modo Cartola). */
export const crowdPressure = (ctx: PhoneBuildContext): ThreadDraft => {
  const tickets = cash(ctx, 0.012, 1500, 900000)
  return {
    mode: 'president',
    kind: 'crowd',
    contactName: 'Seu Dida',
    role: 'Líder da torcida',
    initials: 'SD',
    color: '#ef4444',
    opening: ['Presidente, a galera tá cobrando resultado.', 'Ou o senhor aparece na arquibancada ou a faixa vai falar por nós.'],
    options: [
      opt({
        text: 'Libera ingresso pra galera',
        hint: `Custa ${formatCompactMoney(tickets)}`,
        answer: 'Aí é com respeito. A bateria toca o seu nome!',
        effect: { vault: -tickets, approval: 5, pressure: -2 },
      }),
      opt({
        text: 'Passo na sede pra conversar',
        hint: 'Energia política −6',
        answer: 'Pode vir. Mas traz cafezinho e resposta.',
        effect: { politicalEnergy: -6, approval: 3 },
      }),
      opt({
        text: 'Não negocio com a torcida',
        answer: 'Então prepara o ouvido. A faixa já tá pintada.',
        effect: { approval: -5, pressure: 6 },
      }),
    ],
    ttlMs: 5 * 60_000,
  }
}

/** Conselheiro pede apoio (modo Cartola). */
export const councilFavor = (ctx: PhoneBuildContext): ThreadDraft => {
  const gift = cash(ctx, 0.01, 2000, 800000)
  return {
    mode: 'president',
    kind: 'contact',
    contactName: 'Conselheiro Aguiar',
    role: 'Conselheiro vitalício',
    initials: 'CA',
    color: '#a855f7',
    opening: ['Presidente, a próxima votação tá apertada.', 'Meu voto sai de graça. Os dos meus primos, nem tanto.'],
    options: [
      opt({
        text: 'Mando um "patrocínio" pra festa do conselho',
        hint: `Custa ${formatCompactMoney(gift)} do seu bolso`,
        answer: 'Os primos acordaram politizados. Conta comigo.',
        effect: { personal: -gift, politicalEnergy: 12, approval: 1 },
      }),
      opt({
        text: 'Convença eles na conversa',
        hint: 'Energia política −4',
        answer: 'Hmm, ficou na promessa. Vamos ver.',
        effect: { politicalEnergy: -4, approval: 2 },
      }),
      opt({ text: 'Sem apoio político comprado', answer: 'Respeito. Mas a oposição não vai ter o mesmo escrúpulo.', effect: { approval: 2, pressure: 3 } }),
    ],
    ttlMs: 5 * 60_000,
  }
}

/** Setorista quer ouvir o presidente (modo Cartola). */
export const pressInterview = (ctx: PhoneBuildContext): ThreadDraft => {
  const fee = cash(ctx, 0.015, 1500, 600000)
  return {
    mode: 'president',
    kind: 'contact',
    contactName: 'Marcão Setorista',
    role: 'Jornalista setorista',
    initials: 'MS',
    color: '#f59e0b',
    opening: ['Presidente, a imprensa tá em cima. Quer dar entrevista exclusiva?', 'Posso conduzir a pauta, se a gente se entender.'],
    options: [
      opt({
        text: 'Exclusiva e pauta combinada',
        hint: `Custa ${formatCompactMoney(fee)} do seu bolso`,
        answer: 'Entrevista no ar às 19h. Vai sair bonita.',
        effect: { personal: -fee, pressure: -16, approval: 2 },
      }),
      opt({ text: 'Falo na coletiva, como todo mundo', answer: 'Tá. Chato, mas profissional.', effect: { pressure: -4 } }),
      opt({ text: 'Sem imprensa hoje', answer: 'A pauta vai sair com ou sem o senhor.', effect: { pressure: 8, approval: -2 } }),
    ],
    ttlMs: 5 * 60_000,
  }
}

/** Proposta real de clube por atleta do jogador (liga na store). */
export const clubOffer = (
  mode: PhoneMode,
  s: PhoneSubject,
  club: string,
  fee: number,
  offerId: string,
  ttlMs: number,
): ThreadDraft => {
  const w = who(s)
  return {
    mode,
    kind: 'club',
    contactName: `Diretoria · ${club}`,
    role: 'Proposta relâmpago',
    initials: w.initials ? w.initials.slice(0, 2) : 'CL',
    color: '#10b981',
    subjectId: s.id,
    opening: [`Boa tarde. Temos interesse em ${s.nickname} e oferecemos ${formatCompactMoney(fee)} pelo passe.`, 'A proposta vale por poucos minutos.'],
    options: [
      opt({
        text: 'Fechado, manda o contrato',
        hint: 'Vende agora',
        answer: 'Perfeito. O jurídico já está enviando a papelada.',
        call: { type: 'accept-offer', offerId },
      }),
      opt({
        text: 'Só sai pela multa',
        hint: 'Recusa a proposta',
        answer: 'Entendido. Se mudarem de ideia, nosso telefone segue ligado.',
        call: { type: 'reject-offer', offerId },
      }),
    ],
    ttlMs,
  }
}

export const windowOpened = (ctx: PhoneBuildContext): ThreadDraft => {
  const fee = cash(ctx, 0.02, 500, 400000)
  return {
    mode: ctx.mode,
    kind: 'contact',
    contactName: 'Tio Beto Olheiro',
    role: ctx.mode === 'agent' ? 'Olheiro de várzea' : 'Olheiro do clube',
    initials: 'TB',
    color: '#10b981',
    opening: ['A janela abriu, chefe!', 'Tenho um moleque que é diferente. Quer o vídeo?'],
    options: [
      opt({
        text: 'Manda o vídeo',
        hint: `Custa ${formatCompactMoney(fee)}`,
        answer: 'Tá no seu zap. É só olhar o mercado.',
        effect: ctx.mode === 'agent' ? { cleanCash: -fee } : { vault: -fee },
        scout: true,
      }),
      opt({ text: 'Agora não', answer: 'Beleza. Se o menino sumir, não diga que não avisei.', effect: {} }),
    ],
    ttlMs: 4 * 60_000,
  }
}

export const policeRaid = (ctx: PhoneBuildContext): ThreadDraft => {
  const fee = cash(ctx, 0.08, 1000, 500000)
  return {
    mode: ctx.mode,
    kind: 'contact',
    contactName: 'Dr. Mendes',
    role: 'Advogado',
    initials: 'DM',
    color: '#3b82f6',
    opening: ['A PF está aí?! Calma. Não assine nada e não fale nada.', 'Já estou indo. Preciso de um adiantamento de honorários.'],
    options: [
      opt({
        text: 'Paga o adiantamento',
        hint: `Custa ${formatCompactMoney(fee)}`,
        answer: 'Recebido. Vou pedir nulidade da busca por "excesso de entusiasmo".',
        effect: ctx.mode === 'agent' ? { cleanCash: -fee, risk: -12 } : { personal: -fee, investigation: -10 },
      }),
      opt({
        text: 'Vou me virar sozinho',
        answer: 'Corajoso. Ou inconsequente. Boa sorte.',
        effect: ctx.mode === 'agent' ? { risk: 4 } : { investigation: 4 },
      }),
    ],
    ttlMs: 6 * 60_000,
  }
}

export const crisisAlert = (title: string): ThreadDraft => ({
  mode: 'president',
  kind: 'contact',
  contactName: 'Diretor de Futebol',
  role: 'Vestiário',
  initials: 'DF',
  color: '#ef4444',
  opening: [`Presidente, o vestiário pegou fogo: "${title}".`, 'Isso está na aba Gabinete esperando a sua decisão. Posso acalmar os ânimos por enquanto?'],
  options: [
    opt({
      text: 'Acalma o grupo, volto já',
      hint: 'Energia política −3',
      answer: 'Deixa comigo. Servi cafezinho e fiz piada.',
      effect: { politicalEnergy: -3, teamMorale: 3 },
    }),
    opt({ text: 'Resolvo no Gabinete', answer: 'Combinado. O relógio está correndo.', effect: {} }),
  ],
  ttlMs: 6 * 60_000,
})

export const matchReaction = (opponent: string, result: 'W' | 'D' | 'L', score: string, ctx: PhoneBuildContext): ThreadDraft => {
  const text =
    result === 'W'
      ? [`${score} em cima do ${opponent}! A arquibancada tá em festa.`, 'Libera uma resenha pra comemorar com a galera?']
      : result === 'D'
        ? [`${score} com o ${opponent}. Time cansado e torcida pedindo mais.`, 'Quer segurar o clima?']
        : [`${score} pro ${opponent}... a faixa já apareceu.`, 'A torcida quer ouvir o presidente.']
  const cost = cash(ctx, 0.008, 1000, 500000)
  return {
    mode: 'president',
    kind: 'crowd',
    contactName: 'Seu Dida',
    role: 'Líder da torcida',
    initials: 'SD',
    color: '#ef4444',
    opening: text,
    options: [
      opt({
        text: result === 'W' ? 'Libera a resenha' : 'Pago o ônibus da galera no próximo jogo',
        hint: `Custa ${formatCompactMoney(cost)}`,
        answer: result === 'W' ? 'Aí sim! Hoje não tem fila no bar.' : 'Fechado! A arquibancada vai lotar.',
        effect: { vault: -cost, approval: result === 'W' ? 3 : 4, teamMorale: 2 },
      }),
      opt({ text: 'Valeu pelo apoio', answer: 'Sempre juntos. Só não esquece da gente.', effect: { approval: result === 'L' ? -1 : 1 } }),
    ],
    ttlMs: 4 * 60_000,
  }
}

/** Posts de rumor do Plantão (clubes reais só como cenário, sem nome de atleta). */
export const RUMOR_TEMPLATES = [
  '{club} procura um {pos} e a janela promete.',
  'Bastidores: {club} sonda empresários e ninguém quer falar de valores.',
  '{club} reforça a segurança do CT depois de rumor de racha no elenco.',
  'Dirigente do {club} some do telefone e deixa a imprensa na dúvida.',
  'Mercado aquecido: {club} estuda reforço para a próxima janela.',
  'Fontes dizem que {club} negocia a renovação de dois titulares.',
]

export const POSITIONS_PT = ['zagueiro', 'lateral', 'volante', 'meia', 'atacante', 'goleiro']

export const FAN_HANDLES = ['@torcedor_do_bairro', '@arquibancada_raiz', '@resenha_do_gol', '@corneteiro_fc', '@bandeirao_oficial', '@do_alambrado']

export const fanReaction = (result: 'W' | 'D' | 'L', club: string): string =>
  pick(
    result === 'W'
      ? [`Hoje o ${club} jogou muita bola! Vai ter festa até segunda.`, `Esse ${club} aí é time de campeão, calma que eu tô emocionado.`, `Bateu no peito e ganhou. Orgulho do ${club}.`]
      : result === 'D'
        ? [`Empate com gosto de pouco. Cadê a vontade, ${club}?`, `Pelo menos não perdeu... mas tá faltando alguma coisa.`]
        : [`Que vexame, ${club}. Alguém avisa o técnico que o jogo era hoje.`, `Perdeu de novo e a diretoria no camarote. Só opinião.`, `Torcida merece mais. Time precisa acordar.`],
  )
