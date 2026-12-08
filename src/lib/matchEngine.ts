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

export interface MatchStats {
  shotsUser: number
  shotsOpp: number
  cornersUser: number
  cornersOpp: number
  penaltiesUser: number
  penaltiesOpp: number
}

export const EMPTY_STATS: MatchStats = {
  shotsUser: 0,
  shotsOpp: 0,
  cornersUser: 0,
  cornersOpp: 0,
  penaltiesUser: 0,
  penaltiesOpp: 0,
}

/** Estatísticas da partida com migração: partidas salvas antes do Ciclo 25D não têm o campo. */
export const statsOf = (m: LiveMatch): MatchStats => ({ ...EMPTY_STATS, ...(m.stats ?? {}) })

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
  goals: { playerId: string; minute: number; assistId?: string; penalty?: boolean }[]
  /** Estatísticas da partida (saves antigos podem não ter; use `statsOf`). */
  stats?: MatchStats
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

const PENALTY_USER_LINES = [
  'PÊNALTI para o seu time! {p} pega a bola, ajeita e chama a responsabilidade.',
  'O árbitro aponta a marca da cal! {p} vai para a cobrança.',
]
const PENALTY_OPP_LINES = [
  'Pênalti para o {o}! A zaga reclama, mas o árbitro não volta atrás.',
  'O árbitro marca pênalti para o {o} depois de revisar o lance.',
]
const PENALTY_SCORE_LINES = ['{p} bate no canto e converte. Goleiro foi para o outro lado.', '{p} com a paradinha e converte, frio como gelo de camarote.']
const PENALTY_MISS_LINES = ['{p} bate muito mal e a bola vai embora. A arquibancada fica em silêncio.', 'O goleiro adivinha o canto e defende a cobrança de {p}!']
const CORNER_LINES = ['Escanteio para o seu time. A zaga adversária afasta de cabeça.', 'Bola na área, confusão, e sai mais um escanteio.']
const COMEBACK_LINES = ['É A VIRADA! O estádio vem abaixo.', 'Virou! Ninguém mais senta na arquibancada.']
const EQUALIZER_LINES = ['Empata o jogo! A partida recomeça do zero.', 'Está tudo igual de novo, e o técnico adversário se descabela.']
const OPENING_LINES = ['Abre o placar e o jogo ganha outro clima.', 'Sai na frente e o banco inteiro corre para o abraço.']
const LATE_LINES = [
  'Pressão total nos minutos finais: a torcida empurra e o time joga com a faca nos dentes.',
  'Cera, cera e mais cera: o adversário gasta cada segundo para segurar o resultado.',
  'Último ataque do jogo? A bola sobe cruzada e sobra para o goleiro.',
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
  stats: { ...EMPTY_STATS },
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
    stats: statsOf(match),
    minute: match.minute + 1,
  }
  const mental = MENTALITIES[m.mentality]
  const userStrength = onFieldStrength(m, squad) + m.edge
  const oppStrength = m.oppStrength - m.oppRedCards * 3.5 + (m.home ? 0 : 1.5)
  const diff = userStrength - oppStrength
  const userGoalsPer90 = clamp(1.3 + diff * 0.075, 0.15, 4.2) * mental.attack
  const oppGoalsPer90 = clamp(1.05 - diff * 0.075, 0.12, 4.2) * mental.exposure
  const minuteLabel = m.minute

  const stats = m.stats ?? { ...EMPTY_STATS }
  m.stats = stats
  const lead = (): 'up' | 'down' | 'tied' => (m.scoreUser > m.scoreOpp ? 'up' : m.scoreUser < m.scoreOpp ? 'down' : 'tied')
  const context = (before: 'up' | 'down' | 'tied', scoredByUser: boolean): string => {
    const after = lead()
    if (scoredByUser) {
      if (before === 'down' && after === 'up') return ` ${pick(COMEBACK_LINES)}`
      if (before === 'down' && after === 'tied') return ` ${pick(EQUALIZER_LINES)}`
      if (m.scoreUser + m.scoreOpp === 1) return ` ${pick(OPENING_LINES)}`
    } else {
      if (before === 'up' && after === 'tied') return ` ${pick(EQUALIZER_LINES)}`
      if (before === 'up' && after === 'down') return ' Vira o jogo e o silêncio toma conta do seu lado.'
      if (m.scoreUser + m.scoreOpp === 1) return ' O adversário sai na frente.'
    }
    return ''
  }

  // Escanteios
  if (chance((userGoalsPer90 * 4.5) / 90)) {
    stats.cornersUser += 1
    if (chance(0.25)) m.events.push(ev(minuteLabel, 'info', 'user', pick(CORNER_LINES)))
  }
  if (chance((oppGoalsPer90 * 4.5) / 90)) stats.cornersOpp += 1

  // Pênaltis (raros; o time com mais ímpeto ofensivo sofre menos faltas dentro da área)
  if (chance(0.0028 * mental.attack)) {
    stats.penaltiesUser += 1
    stats.shotsUser += 1
    const taker = pickPlayer(m.onField, squad, (p) => (SCORER_WEIGHT[p.position] ?? 1) * (p.overall / 50))
    const name = taker?.nickname ?? 'O camisa 9'
    m.events.push(ev(minuteLabel, 'info', 'user', fill(pick(PENALTY_USER_LINES), { p: name })))
    if (chance(0.78)) {
      const before = lead()
      m.scoreUser += 1
      if (taker) m.goals.push({ playerId: taker.id, minute: minuteLabel, penalty: true })
      m.events.push(ev(minuteLabel, 'goal', 'user', `GOL de pênalti! ${fill(pick(PENALTY_SCORE_LINES), { p: name })}${context(before, true)}`))
    } else {
      m.events.push(ev(minuteLabel, 'chance', 'user', fill(pick(PENALTY_MISS_LINES), { p: name })))
    }
  }
  if (chance(0.0028 * mental.exposure)) {
    stats.penaltiesOpp += 1
    stats.shotsOpp += 1
    m.events.push(ev(minuteLabel, 'info', 'opp', fill(pick(PENALTY_OPP_LINES), { o: m.opponentName })))
    if (chance(0.76)) {
      const before = lead()
      m.scoreOpp += 1
      m.events.push(ev(minuteLabel, 'goal', 'opp', `Gol de pênalti do ${m.opponentName}.${context(before, false)}`))
    } else {
      m.events.push(ev(minuteLabel, 'save', 'opp', 'O seu goleiro voa no canto e defende o pênalti! A arquibancada explode.'))
    }
  }

  // Chances (1 em cada 3 vira gol)
  if (chance((userGoalsPer90 * 3) / 90)) {
    stats.shotsUser += 1
    const shooter = pickPlayer(m.onField, squad, (p) => (SCORER_WEIGHT[p.position] ?? 1) * (p.overall / 50) * (p.form / 6.5))
    const name = shooter?.nickname ?? 'Alguém'
    if (chance(0.34)) {
      const before = lead()
      m.scoreUser += 1
      const assist = pickPlayer(
        m.onField.filter((id) => id !== shooter?.id),
        squad,
        (p) => ({ MEI: 4, PNT: 3, LAT: 2.5, VOL: 1.5, ATA: 1.5, ZAG: 0.4, GOL: 0.05 })[p.position] ?? 1,
      )
      const withAssist = assist && chance(0.7)
      if (shooter) m.goals.push({ playerId: shooter.id, minute: minuteLabel, assistId: withAssist ? assist.id : undefined })
      m.events.push(
        ev(
          minuteLabel,
          'goal',
          'user',
          `${fill(pick(GOAL_LINES), { p: name })}${withAssist ? ` Passe de ${assist.nickname}.` : ''}${context(before, true)}`,
        ),
      )
    } else {
      m.events.push(ev(minuteLabel, 'chance', 'user', fill(pick(CHANCE_LINES), { p: name })))
    }
  }
  if (chance((oppGoalsPer90 * 3) / 90)) {
    stats.shotsOpp += 1
    if (chance(0.34)) {
      const before = lead()
      m.scoreOpp += 1
      m.events.push(ev(minuteLabel, 'goal', 'opp', `${fill(pick(OPP_GOAL_LINES), { o: m.opponentName })}${context(before, false)}`))
    } else {
      m.events.push(ev(minuteLabel, 'save', 'opp', fill(pick(SAVE_LINES), { o: m.opponentName })))
    }
  }
  if (m.minute === 85 || m.minute === 88) {
    if (chance(0.5)) m.events.push(ev(minuteLabel, 'info', 'none', pick(LATE_LINES)))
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
