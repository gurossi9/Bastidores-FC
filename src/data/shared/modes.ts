import type { GameModeDefinition, GameModeId, Screen } from '../../types/game'

export const GAME_MODES: GameModeDefinition[] = [
  {
    id: 'agent',
    order: 1,
    name: 'Empresário da Bola',
    tagline: 'Da peneira da várzea às janelas internacionais.',
    description:
      'Agencie garotos promissores, faça as jogadas de bastidores, plante notas na imprensa e monte um império de empresas para esquentar o Caixa 2 sem cair na malha da FIFA.',
    availability: 'available',
    badge: 'Modo 1',
    accent: 'money',
    icon: 'briefcase',
    highlights: ['Carteira de atletas', 'Caixa 2 e lavagem', 'Transferências', 'Risco FIFA'],
    mechanics: [
      { title: 'Jogadas de bastidores', description: 'Peneiras, matérias pagas, demissões cavadas e janelas forçadas.' },
      { title: 'Carteira de atletas', description: 'Compre percentuais de passe, treine e venda na janela.' },
      { title: 'Império de fachada', description: 'Assessoria, clínica, marketing esportivo e clube-satélite.' },
      { title: 'Mercado VIP', description: 'Carros, relógios, jatinho e uma equipe de peso.' },
    ],
  },
  {
    id: 'president',
    order: 2,
    name: 'Cartola / Presidente',
    tagline: 'Um clube falido na Série D. O conselho de olho em você.',
    description:
      'Assuma um clube tradicional afundado em dívidas, sobreviva ao conselho deliberativo, negocie TV e patrocínio, reforme o estádio e leve o time ao topo, ou enriqueça no caminho.',
    availability: 'available',
    badge: 'Modo 2',
    accent: 'gold',
    icon: 'crown',
    highlights: ['Série D à Libertadores', 'Conselho e Impeachment', 'Estádio e CT', 'Proposta de SAF'],
    mechanics: [
      { title: 'Temporada simulada', description: 'Rodadas, tabela ao vivo, acesso e rebaixamento.' },
      { title: 'Política interna', description: 'Conselheiros, líderes de torcida, federação e imprensa.' },
      { title: 'Infraestrutura', description: 'Capacidade do estádio, CT moderno e sócio-torcedor.' },
      { title: 'Crises', description: 'Greve do elenco, balada antes do clássico, interdição pelo STJD.' },
    ],
  },
  {
    id: 'player',
    order: 3,
    name: 'Da Várzea ao Topo',
    tagline: 'Carreira de jogador: do terrão ao Maracanã lotado.',
    description:
      'Viva a carreira de um garoto da várzea: treinos, peneiras, baladas que custam caro, contratos, marketing pessoal e a escolha entre o craque e a celebridade.',
    availability: 'locked',
    badge: 'Em breve',
    accent: 'vip',
    icon: 'shirt',
    highlights: ['Peneiras em clubes reais', 'Treinos e baladas', 'Propostas e contratos', 'Seleção Brasileira'],
    mechanics: [
      { title: 'Rotina de treinos', description: 'Físico, técnica e mentalidade evoluem com disciplina.' },
      { title: 'Vida noturna', description: 'Baladas aumentam fama e derrubam o rendimento em campo.' },
      { title: 'Contratos', description: 'Renove, force a saída ou escute o empresário certo.' },
      { title: 'Marca pessoal', description: 'Patrocínios, redes sociais e comemorações icônicas.' },
    ],
  },
  {
    id: 'fans',
    order: 4,
    name: 'Rei da Arquibancada',
    tagline: 'Comande a torcida organizada mais festeira do país.',
    description:
      'Organize caravanas, encomende bandeirões, conquiste setores do estádio e faça a festa dos clássicos, equilibrando a paixão da massa com a fiscalização das autoridades e a política da diretoria.',
    availability: 'locked',
    badge: 'Em breve',
    accent: 'crisis',
    icon: 'flag',
    highlights: ['Caravanas', 'Festa e mosaicos', 'Setores do estádio', 'Clássicos'],
    mechanics: [
      { title: 'Caravanas', description: 'Leve a torcida para longe e ganhe respeito fora de casa.' },
      { title: 'Festa na arquibancada', description: 'Bandeirões, mosaicos e bateria para empurrar o time.' },
      { title: 'Disputa de setores', description: 'Conquiste espaço no estádio e com a diretoria.' },
      { title: 'Clássicos', description: 'Os jogos que definem quem manda na cidade.' },
    ],
  },
]

export const getModeById = (id: GameModeDefinition['id']): GameModeDefinition => {
  const mode = GAME_MODES.find((m) => m.id === id)
  if (!mode) throw new Error(`Modo de jogo desconhecido: ${id}`)
  return mode
}

/**
 * Fonte única da regra de lançamento: só modos com `availability: 'available'` podem ser abertos.
 * Aceita qualquer valor (vindo do LocalStorage, de um save importado ou da nuvem) e nunca lança erro.
 */
export const isModePlayable = (id: unknown): id is GameModeId =>
  GAME_MODES.some((m) => m.id === id && m.availability === 'available')

/** Tela segura: devolve a própria tela se ela for o Hub ou um modo liberado; senão, o Hub. */
export const safeScreen = (screen: unknown): Screen => (isModePlayable(screen) ? screen : 'hub')
