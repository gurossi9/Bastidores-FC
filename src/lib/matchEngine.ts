import type { SquadPlayer } from '../types/president'
import { clamp } from './format'
import { chance, pick, randInt, uid, weightedPick } from './random'

/** Motor de partida ao vivo do Cartola: um minuto por passo, com tática, substituições, cartões e narração. */

export type Mentality = 'retranca' | 'defensiva' | 'equilibrada' | 'ofensiva' | 'abafa'

export const MENTALITIES: Record<Mentality, { label: string; description: string; attack: number; exposure: number }> = {
  retranca: {
    label: 'Retranca',
    description: 'Ônibus na frente da área e cera desde o aquecimento.',
    attack: 0.55,
    exposure: 0.6,
  },
  defensiva: { label: 'Defensiva', description: 'Linhas baixas e contra-ataque.', attack: 0.8, exposure: 0.8 },
  equilibrada: { label: 'Equilibrada', description: 'O famoso "jogo de xadrez" da coletiva.', attack: 1, exposure: 1 },
  ofensiva: { label: 'Ofensiva', description: 'Laterais no ataque e volante pisando na área.', attack: 1.2, exposure: 1.25 },
  abafa: { label: 'Abafa', description: 'Até o goleiro sobe. Ou vira o jogo, ou toma de quatro.', attack: 1.45, exposure: 1.8 },
}

export type LiveEventKind =
  'goal' | 'chance' | 'save' | 'yellow' | 'red' | 'injury' | 'sub' | 'whistle' | 'var' | 'info' | 'tactic'

export interface LiveEvent {
  id: string
  minute: number
  kind: LiveEventKind
  side: 'user' | 'opp' | 'none'
  text: string
}

export type LiveStatus = 'first' | 'halftime' | 'second' | 'finished'

export interface LiveMatch {
  round: number
  opponentId: string
  opponentName: string
  opponentShort: string
  home: boolean
  derby: boolean
  minute: number
  stoppage: number
  status: LiveStatus
  scoreUser: number
  scoreOpp: number
  mentality: Mentality
  onField: string[]
  bench: string[]
  subsLeft: number
  yellow: string[]
  sentOff: string[]
  injured: string[]
  goals: { playerId: string; minute: number }[]
  oppStrength: number
  oppRedCards: number
  /** Vantagem extra (mando, arbitragem amiga, esquemas), somada à força do seu time. */
  edge: number
  events: LiveEvent[]
}

export const MAX_SUBS = 5

const ev = (minute: number, kind: LiveEventKind, side: LiveEvent['side'], text: string): LiveEvent => ({
  id: uid('ev'),
  minute,
  kind,
  side,
  text,
})

/** Força do time em campo agora (recalculada a cada minuto: substituições e expulsões pesam). */
export const onFieldStrength = (m: LiveMatch, squad: SquadPlayer[]): number => {
  const players = m.onField.map((id) => squad.find((p) => p.id === id)).filter((p): p is SquadPlayer => p !== undefined)
  if (players.length === 0) return 30
  const avg = (fn: (p: SquadPlayer) => number) => players.reduce((s, p) => s + fn(p), 0) / players.length
  const shortHanded = Math.max(0, 11 - players.length) * 3.5
  const tired = m.minute > 70 ? (m.minute - 70) * 0.05 : 0
  return (
    avg((p) => p.overall) +
    (avg((p) => p.morale) - 60) / 8 +
    (avg((p) => p.workRate) - 0.85) * 12 +
    (avg((p) => p.form) - 6.5) * 0.9 -
    shortHanded -
    tired
  )
}

const SCORER_WEIGHT: Record<string, number> = { ATA: 6, PNT: 4, MEI: 3, VOL: 1, LAT: 1, ZAG: 1, GOL: 0.05 }

const pickPlayer = (ids: string[], squad: SquadPlayer[], weightFn: (p: SquadPlayer) => number): SquadPlayer | null => {
  const pool = ids
    .map((id) => squad.find((p) => p.id === id))
    .filter((p): p is SquadPlayer => p !== undefined)
    .map((p) => ({ p, weight: Math.max(0.01, weightFn(p)) }))
  return pool.length ? weightedPick(pool).p : null
}

const GOAL_LINES = [
  'GOOOOL! {p} bate cruzado e o goleiro só olha!',
  'GOOOL! {p} de cabeça, no ângulo. O narrador perdeu a voz.',
  'GOL! {p} aproveita o rebote e corre para a torcida. Já tem cartão de cerveja garantido.',
  'GOLAÇO de {p}! Chute de fora da área, de três dedos. Vai para o Fantástico com pedido de música.',
  'GOL! {p} dribla dois, tropeça na bola e ela entra. Vale igual.',
]
const OPP_GOAL_LINES = [
  'Gol do {o}. A defesa assistiu de camarote.',
  'O {o} marca. O zagueiro pede impedimento olhando para o bandeirinha errado.',
  'Gol do {o} num contra-ataque de três toques. A torcida vaia até o mascote.',
  'O {o} faz o dele. O goleiro reclama que a bola "fez uma curva estranha".',
]
const CHANCE_LINES = [
  '{p} chuta e a bola sai mais perto da bandeirinha de escanteio que do gol.',
  '{p} cara a cara... e isola. Foi parar no estacionamento.',
  'Bomba de {p} na trave! O estádio inteiro levou a mão à cabeça.',
  '{p} tenta de letra, na hora errada. O técnico vira de costas.',
]
const SAVE_LINES = [
  'Defesaça do seu goleiro em chute do {o}! Já pode pedir aumento.',
  'O {o} chega e o seu goleiro espalma com a ponta dos dedos.',
  'Finalização do {o} pra fora. A zaga respira.',
]
const VAR_LINES = [
  'VAR revisa o lance por 6 minutos. Decisão: segue o jogo. Ninguém entendeu.',
  'O árbitro vai ao monitor, olha, volta, olha de novo. Nada marcado.',
  'Checagem do VAR para um possível pênalti. A torcida canta "ladrão" preventivamente.',
]
const INFO_LINES = [
  'Sinalizador na arquibancada. Jogo parado por 2 minutos e a nuvem cobre metade do campo.',
  'Um cachorro invade o gramado e dribla o lateral. É o melhor em campo até agora.',
  'O técnico adversário é advertido por reclamar com a placa do quarto árbitro.',
  'Torcida canta o nome do presidente. Não foi elogio.',
  'Gandula demora a repor a bola. O banco adversário reclama, o seu aplaude.',
]

const fill = (t: string, vars: Record<string, string>) => t.replace(/\{(\w)\}/g, (_, k: string) => vars[k] ?? '')

/** Cria a partida a partir do time titular e do banco atuais. */
export const createLiveMatch = (input: {
  round: number
  opponentId: string
  opponentName: string
  opponentShort: string
  home: boolean
  derby: boolean
  oppStrength: number
  edge: number
  starters: string[]
  bench: string[]
}): LiveMatch => ({
  ...input,
  minute: 0,
  stoppage: randInt(2, 6),
  status: 'first',
  scoreUser: 0,
  scoreOpp: 0,
  mentality: 'equilibrada',
  onField: input.starters,
  subsLeft: MAX_SUBS,
  yellow: [],
  sentOff: [],
  injured: [],
  goals: [],
  oppRedCards: 0,
  events: [
    ev(0, 'whistle', 'none', input.derby ? 'Rola a bola no clássico! Clima de final, e o VAR já está suando.' : 'Rola a bola!'),
  ],
})

/** Avança um minuto. Devolve a partida nova (não altera a original). */
export const stepMinute = (match: LiveMatch, squad: SquadPlayer[]): LiveMatch => {
  if (match.status === 'halftime' || match.status === 'finished') return match
  const m: LiveMatch = {
    ...match,
    onField: [...match.onField],
    bench: [...match.bench],
    yellow: [...match.yellow],
    sentOff: [...match.sentOff],
    injured: [...match.injured],
    goals: [...match.goals],
    events: [...match.events],
    minute: match.minute + 1,
  }
  const mental = MENTALITIES[m.mentality]
  const userStrength = onFieldStrength(m, squad) + m.edge
  const oppStrength = m.oppStrength - m.oppRedCards * 3.5 + (m.home ? 0 : 1.5)
  const diff = userStrength - oppStrength
  const userGoalsPer90 = clamp(1.3 + diff * 0.075, 0.15, 4.2) * mental.attack
  const oppGoalsPer90 = clamp(1.05 - diff * 0.075, 0.12, 4.2) * mental.exposure
  const minuteLabel = m.minute

  // Chances (1 em cada 3 vira gol)
  if (chance((userGoalsPer90 * 3) / 90)) {
    const shooter = pickPlayer(m.onField, squad, (p) => (SCORER_WEIGHT[p.position] ?? 1) * (p.overall / 50) * (p.form / 6.5))
    const name = shooter?.nickname ?? 'Alguém'
    if (chance(0.34)) {
      m.scoreUser += 1
      if (shooter) m.goals.push({ playerId: shooter.id, minute: minuteLabel })
      m.events.push(ev(minuteLabel, 'goal', 'user', fill(pick(GOAL_LINES), { p: name })))
    } else {
      m.events.push(ev(minuteLabel, 'chance', 'user', fill(pick(CHANCE_LINES), { p: name })))
    }
  }
  if (chance((oppGoalsPer90 * 3) / 90)) {
    if (chance(0.34)) {
      m.scoreOpp += 1
      m.events.push(ev(minuteLabel, 'goal', 'opp', fill(pick(OPP_GOAL_LINES), { o: m.opponentName })))
    } else {
      m.events.push(ev(minuteLabel, 'save', 'opp', fill(pick(SAVE_LINES), { o: m.opponentName })))
    }
  }

  // Cartões do seu time (mais em clássico e com mentalidade agressiva)
  const cardRate = (m.derby ? 0.0034 : 0.0025) * (m.mentality === 'abafa' ? 1.3 : 1)
  if (chance(cardRate * m.onField.length)) {
    // Quem já está pendurado "tira o pé" e comete menos falta.
    const fouler = pickPlayer(
      m.onField,
      squad,
      (p) =>
        (p.position === 'ZAG' || p.position === 'VOL' ? 1.6 : 1) *
        (p.personality === 'racudo' ? 1.4 : 1) *
        (m.yellow.includes(p.id) ? 0.35 : 1),
    )
    if (fouler) {
      if (m.yellow.includes(fouler.id) || chance(0.025)) {
        m.onField = m.onField.filter((id) => id !== fouler.id)
        m.sentOff.push(fouler.id)
        m.events.push(
          ev(
            minuteLabel,
            'red',
            'user',
            `VERMELHO para ${fouler.nickname}! ${m.yellow.includes(fouler.id) ? 'Segundo amarelo.' : 'Entrada criminosa.'} Vai desfalcar o próximo jogo.`,
          ),
        )
      } else {
        m.yellow.push(fouler.id)
        m.events.push(
          ev(
            minuteLabel,
            'yellow',
            'user',
            `Amarelo para ${fouler.nickname}, que reclama com o árbitro com as duas mãos na cabeça.`,
          ),
        )
      }
    }
  }
  if (chance(cardRate * 0.03)) {
    m.oppRedCards += 1
    m.events.push(ev(minuteLabel, 'red', 'opp', `Expulso no ${m.opponentName}! O jogo abre para você.`))
  }

  // Lesões
  if (chance(0.00018 * m.onField.length)) {
    const hurt = pickPlayer(m.onField, squad, () => 1)
    if (hurt && !m.injured.includes(hurt.id)) {
      m.injured.push(hurt.id)
      m.events.push(ev(minuteLabel, 'injury', 'user', `${hurt.nickname} sente a coxa e pede para sair. Faça a substituição.`))
    }
  }

  // Cor do jogo
  if (chance(0.012)) m.events.push(ev(minuteLabel, 'var', 'none', pick(VAR_LINES)))
  else if (chance(0.01)) m.events.push(ev(minuteLabel, 'info', 'none', pick(INFO_LINES)))

  if (m.minute === 45) {
    m.status = 'halftime'
    m.events.push(ev(45, 'whistle', 'none', `Fim do primeiro tempo: ${m.scoreUser} × ${m.scoreOpp}. Hora do vestiário.`))
  } else if (m.minute >= 90 + m.stoppage) {
    m.status = 'finished'
    m.events.push(ev(m.minute, 'whistle', 'none', `Apita o árbitro! Fim de jogo: ${m.scoreUser} × ${m.scoreOpp}.`))
  } else if (m.minute === 90) {
    m.events.push(ev(90, 'info', 'none', `A placa sobe: +${m.stoppage} minutos de acréscimo.`))
  }
  return m
}

export const resumeSecondHalf = (m: LiveMatch): LiveMatch =>
  m.status === 'halftime'
    ? { ...m, status: 'second', events: [...m.events, ev(45, 'whistle', 'none', 'Começa o segundo tempo!')] }
    : m

export const setMentality = (m: LiveMatch, mentality: Mentality): LiveMatch =>
  m.mentality === mentality || m.status === 'finished'
    ? m
    : {
        ...m,
        mentality,
        events: [
          ...m.events,
          ev(m.minute, 'tactic', 'user', `O técnico grita da área técnica: "${MENTALITIES[mentality].label}!"`),
        ],
      }

export const substitute = (m: LiveMatch, outId: string, inId: string, squad: SquadPlayer[]): LiveMatch => {
  if (m.subsLeft <= 0 || m.status === 'finished' || !m.onField.includes(outId) || !m.bench.includes(inId)) return m
  const out = squad.find((p) => p.id === outId)
  const inn = squad.find((p) => p.id === inId)
  return {
    ...m,
    onField: m.onField.map((id) => (id === outId ? inId : id)),
    bench: m.bench.filter((id) => id !== inId),
    subsLeft: m.subsLeft - 1,
    events: [...m.events, ev(m.minute, 'sub', 'user', `Sai ${out?.nickname ?? '?'}, entra ${inn?.nickname ?? '?'}.`)],
  }
}

/** Simula o resto da partida de uma vez (botão "pular para o fim"). */
export const simulateToEnd = (m: LiveMatch, squad: SquadPlayer[]): LiveMatch => {
  let cur = m.status === 'halftime' ? resumeSecondHalf(m) : m
  let guard = 0
  while (cur.status !== 'finished' && guard < 200) {
    cur = cur.status === 'halftime' ? resumeSecondHalf(cur) : stepMinute(cur, squad)
    guard += 1
  }
  return cur
}
