/** Sessão do Conselho Deliberativo: pautas, conselheiros e formas de convencer. */

export interface CouncilAgenda {
  id: string
  title: string
  description: string
  /** Efeito se aprovada (cofre em R$ de Série D, escalado pela divisão). */
  pass: { vault?: number; approval?: number; pressure?: number; politicalEnergy?: number; investigation?: number }
  fail: { approval?: number; pressure?: number }
  /** Quanto a pauta é impopular: puxa todos os votos para baixo. */
  difficulty: number
}

export const COUNCIL_AGENDAS: CouncilAgenda[] = [
  {
    id: 'orcamento',
    title: 'Suplementação de orçamento',
    description: 'Verba extra do fundo do clube para o futebol, sem juros.',
    pass: { vault: 60000, approval: 2 },
    fail: { approval: -4, pressure: 6 },
    difficulty: 8,
  },
  {
    id: 'estatuto',
    title: 'Reforma do estatuto',
    description: 'Mais poderes para a presidência e menos reuniões chatas.',
    pass: { politicalEnergy: 45, pressure: 4 },
    fail: { approval: -5, pressure: 8 },
    difficulty: 14,
  },
  {
    id: 'blindagem',
    title: 'Moção de apoio ao presidente',
    description: 'O conselho reafirma a confiança na gestão. Esfria o impeachment.',
    pass: { approval: 9, pressure: -10 },
    fail: { approval: -7, pressure: 10 },
    difficulty: 18,
  },
]

export type Faction = 'situacao' | 'oposicao' | 'independente'

export interface Councillor {
  id: string
  name: string
  faction: Faction
  /** −100 (contra) a +100 (a favor). Vota sim se > 0. */
  lean: number
  /** Já recebeu um "agrado": não aceita outro. */
  bought: boolean
  talked: boolean
}

export const FACTION_LABEL: Record<Faction, string> = {
  situacao: 'Situação',
  oposicao: 'Oposição',
  independente: 'Independente',
}

const FIRST = ['Dr. Arlindo', 'Seu Nélson', 'Dona Cida', 'Comendador Jairo', 'Dr. Paulo', 'Seu Tião', 'Dona Marlene', 'Coronel Edgar', 'Dr. Wagner', 'Seu Baltazar', 'Dona Zuleica', 'Dr. Heitor', 'Seu Osvaldo', 'Dona Glória', 'Dr. Rubens']
const LAST = ['Pacheco', 'Moura', 'Tavares', 'Bastos', 'Queiroz', 'Lemos', 'Fontes', 'Siqueira', 'Barreto', 'Rangel', 'Vidal', 'Peixoto', 'Assis', 'Coutinho', 'Prado']

/** Monta o plenário: a aprovação do presidente puxa a situação e os independentes. */
export const buildCouncil = (approval: number, difficulty: number, size = 15): Councillor[] =>
  Array.from({ length: size }, (_, i) => {
    const faction: Faction = i < 5 ? 'situacao' : i < 10 ? 'oposicao' : 'independente'
    const base = faction === 'situacao' ? 35 : faction === 'oposicao' ? -45 : -5
    const lean = Math.round(base + (approval - 50) * 0.6 - difficulty + (Math.random() - 0.5) * 40)
    return {
      id: `c${i}`,
      name: `${FIRST[i % FIRST.length]} ${LAST[(i * 7) % LAST.length]}`,
      faction,
      lean: Math.max(-100, Math.min(100, lean)),
      bought: false,
      talked: false,
    }
  })

export type LobbyKind = 'conversa' | 'cargo' | 'pressao'

export const LOBBY: Record<LobbyKind, { label: string; hint: string; energy: number; personal: number; investigation: number; pressure: number }> = {
  conversa: { label: 'Cafezinho', hint: '−6 energia', energy: 6, personal: 0, investigation: 0, pressure: 0 },
  cargo: { label: 'Oferecer cargo', hint: '−R$ 8 mil do bolso · +PF', energy: 0, personal: 8000, investigation: 3, pressure: 0 },
  pressao: { label: 'Pressionar', hint: '−4 energia · +pressão', energy: 4, personal: 0, investigation: 0, pressure: 3 },
}

/** Quanto cada abordagem move o voto (com sorte). */
export const lobbyShift = (kind: LobbyKind, c: Councillor): number => {
  const roll = Math.random()
  if (kind === 'conversa') return c.faction === 'oposicao' ? 8 + roll * 14 : 15 + roll * 25
  if (kind === 'cargo') return c.faction === 'oposicao' && roll < 0.25 ? -25 : 40 + roll * 30
  // Pressão funciona com independentes e irrita a oposição.
  return c.faction === 'independente' ? 20 + roll * 25 : c.faction === 'oposicao' ? -10 - roll * 15 : 5 + roll * 10
}

export const COUNCIL_COOLDOWN_KEY = 'conselho'
export const COUNCIL_COOLDOWN_ROUNDS = 5
