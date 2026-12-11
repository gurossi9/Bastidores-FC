import type { Mentality } from '../../lib/matchEngine'

/** Efeito de uma decisão rápida durante a partida ao vivo. */
export interface LiveDecisionEffect {
  /** Vantagem somada à força do seu time pelo resto do jogo. */
  edge?: number
  mentality?: Mentality
  approval?: number
  pressure?: number
  investigation?: number
  vault?: number
  /** Texto narrado no lance. */
  narration: string
}

export interface LiveDecisionOption {
  label: string
  hint: string
  effect: LiveDecisionEffect
}

export interface LiveDecision {
  id: string
  /** Janela de minutos em que pode aparecer. */
  minutes: [number, number]
  /** Só quando o placar pede (perdendo, ganhando ou qualquer). */
  when: 'losing' | 'winning' | 'drawing' | 'any'
  title: string
  text: string
  /** A primeira opção é o padrão se o tempo acabar. */
  options: [LiveDecisionOption, ...LiveDecisionOption[]]
}

export const DECISION_SECONDS = 8

export const LIVE_DECISIONS: LiveDecision[] = [
  {
    id: 'var-penalti',
    minutes: [15, 80],
    when: 'any',
    title: 'VAR chamando o árbitro',
    text: 'Lance duvidoso na sua área. O juiz vai ao monitor e o banco inteiro levanta.',
    options: [
      { label: 'Ficar quieto', hint: 'sem risco', effect: { narration: 'O presidente cruza os braços na tribuna e espera.' } },
      {
        label: 'Ligar para o "amigo" da arbitragem',
        hint: '+vantagem · +PF',
        effect: { edge: 2, investigation: 4, narration: 'Um telefonema da tribuna, e o árbitro volta do monitor sem marcar nada.' },
      },
      {
        label: 'Invadir o vestiário dos árbitros',
        hint: '+vantagem · −aprovação · +pressão',
        effect: { edge: 1.5, approval: -3, pressure: 8, narration: 'Imagens do presidente no túnel viralizam antes do apito.' },
      },
    ],
  },
  {
    id: 'losing-push',
    minutes: [55, 82],
    when: 'losing',
    title: 'Torcida pedindo raça',
    text: 'Vocês estão atrás no placar e a arquibancada começa a cantar contra a diretoria.',
    options: [
      { label: 'Confiar no técnico', hint: 'nada muda', effect: { narration: 'O técnico pede calma e mantém o plano.' } },
      { label: 'Mandar ir pro abafa', hint: 'ataque total', effect: { mentality: 'abafa', narration: 'Do camarote, o recado chega ao banco: todo mundo pro ataque!' } },
      {
        label: 'Prometer bicho dobrado',
        hint: '+vantagem · −cofre',
        effect: { edge: 2.5, vault: -40000, narration: 'O bicho dobrado chega ao vestiário pelo roupeiro. O time volta mordido.' },
      },
    ],
  },
  {
    id: 'winning-hold',
    minutes: [70, 88],
    when: 'winning',
    title: 'Segurar o resultado?',
    text: 'Vantagem no placar e o adversário se lançando. O auxiliar pede orientação.',
    options: [
      { label: 'Deixar como está', hint: 'sem mudança', effect: { narration: 'O time segue no mesmo ritmo.' } },
      { label: 'Fechar a casinha', hint: 'retranca', effect: { mentality: 'retranca', narration: 'Linha de cinco atrás e cera em cada lateral.' } },
      {
        label: 'Gandula fazendo cera',
        hint: '+vantagem · +pressão',
        effect: { edge: 1, pressure: 5, narration: 'As bolas somem misteriosamente atrás do gol. O rival reclama com o quarto árbitro.' },
      },
    ],
  },
  {
    id: 'drawing-tactic',
    minutes: [35, 75],
    when: 'drawing',
    title: 'Jogo travado',
    text: 'Empate sem graça e a TV mostrando você no camarote.',
    options: [
      { label: 'Assistir calado', hint: 'nada', effect: { narration: 'O presidente segue no celular.' } },
      { label: 'Pedir time ofensivo', hint: 'mais ataque', effect: { mentality: 'ofensiva', narration: 'Recado ao banco: quero ver o time pra frente.' } },
      {
        label: 'Acenar para a torcida',
        hint: '+aprovação',
        effect: { approval: 2, narration: 'O presidente levanta e puxa o coro. A câmera adora.' },
      },
    ],
  },
]

export const pickLiveDecision = (minute: number, scoreUser: number, scoreOpp: number, used: string[]): LiveDecision | null => {
  const state = scoreUser < scoreOpp ? 'losing' : scoreUser > scoreOpp ? 'winning' : 'drawing'
  const pool = LIVE_DECISIONS.filter(
    (d) => !used.includes(d.id) && minute >= d.minutes[0] && minute <= d.minutes[1] && (d.when === 'any' || d.when === state),
  )
  return pool.length ? (pool[Math.floor(Math.random() * pool.length)] ?? null) : null
}
