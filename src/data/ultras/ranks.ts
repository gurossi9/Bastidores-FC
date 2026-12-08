import type {
  UltrasLeaderStyle,
  UltrasLeaderStyleDef,
  UltrasMascotDef,
  UltrasOriginDef,
  UltrasOriginId,
  UltrasRankDef,
  UltrasRankId,
  UltrasStatus,
} from '../../types/ultras'

/** Uma temporada do Modo 4: 38 semanas com jogo (19 em casa, 19 fora) + 6 de pré-temporada/folga. */
export const ULTRAS_WEEKS_PER_SEASON = 44
export const ULTRAS_MATCH_WEEKS = 38
/** Versão do estado salvo do Modo 4 (migração no `sanitizeUltras` do Ciclo 24). */
export const ULTRAS_STATE_VERSION = 1

/** Patamares da organizada: membros e respeito definem o tamanho e o que ela pode fazer. */
export const ULTRAS_RANKS: UltrasRankDef[] = [
  {
    id: 'bonde',
    index: 0,
    name: 'Bonde do Bairro',
    description: 'Meia dúzia de amigos com uma faixa, um surdo emprestado e muita vontade.',
    minMembers: 0,
    minRespect: 0,
    monthlyFee: 15,
    maxWings: 1,
    actionsPerWeek: 2,
    next: 'setor',
  },
  {
    id: 'setor',
    index: 1,
    name: 'Torcida de Setor',
    description: 'Já tem ponto fixo no estádio, camisa própria e grupo de mensagens que não para.',
    minMembers: 150,
    minRespect: 20,
    monthlyFee: 20,
    maxWings: 2,
    actionsPerWeek: 3,
    next: 'organizada',
  },
  {
    id: 'organizada',
    index: 2,
    name: 'Organizada Registrada',
    description: 'CNPJ, estatuto, cadastro de sócios e sede alugada. Agora a diretoria atende o telefone.',
    minMembers: 800,
    minRespect: 35,
    monthlyFee: 25,
    maxWings: 4,
    actionsPerWeek: 3,
    next: 'estadual',
  },
  {
    id: 'estadual',
    index: 3,
    name: 'Força Estadual',
    description: 'Subsedes no interior, caravanas toda semana e mosaico que vira capa de jornal.',
    minMembers: 3000,
    minRespect: 55,
    monthlyFee: 30,
    maxWings: 6,
    actionsPerWeek: 4,
    next: 'nacional',
  },
  {
    id: 'nacional',
    index: 4,
    name: 'Potência Nacional',
    description: 'Embaixadas em vários estados e festa transmitida para o país inteiro.',
    minMembers: 9000,
    minRespect: 72,
    monthlyFee: 35,
    maxWings: 8,
    actionsPerWeek: 4,
    next: 'lenda',
  },
  {
    id: 'lenda',
    index: 5,
    name: 'Lenda da Arquibancada',
    description: 'Referência de festa no continente. Documentário, livro e fila para se associar.',
    minMembers: 20000,
    minRespect: 88,
    monthlyFee: 40,
    maxWings: 9,
    actionsPerWeek: 5,
    next: null,
  },
]

const RANK_BY_ID = new Map(ULTRAS_RANKS.map((r) => [r.id, r]))

export const getUltrasRank = (id: UltrasRankId): UltrasRankDef => {
  const rank = RANK_BY_ID.get(id)
  if (!rank) throw new Error(`Patamar de torcida desconhecido: ${id}`)
  return rank
}

export const rankAtLeast = (current: UltrasRankId, required: UltrasRankId): boolean =>
  getUltrasRank(current).index >= getUltrasRank(required).index

/** Maior patamar que os números atuais sustentam (sobe e desce). */
export const rankFor = (members: number, respect: number): UltrasRankId => {
  let best: UltrasRankDef = getUltrasRank('bonde')
  for (const r of ULTRAS_RANKS) {
    if (members >= r.minMembers && respect >= r.minRespect) best = r
  }
  return best.id
}

// ─── Estilo do líder ────────────────────────────────────────────────────────

export const ULTRAS_LEADER_STYLES: UltrasLeaderStyleDef[] = [
  {
    id: 'carismatico',
    name: 'Carismático',
    description: 'Puxa o canto de costas para o campo e a arquibancada inteira vai junto.',
    perk: 'Recruta mais rápido e a festa rende mais.',
    drawback: 'Conta de luz da sede atrasa: organização começa menor.',
    statusBonus: { festa: 6, unidade: 4, organizacao: -6 },
    incomeFactor: 1,
    recruitFactor: 1.2,
    heatFactor: 1,
  },
  {
    id: 'organizador',
    name: 'Organizador',
    description: 'Planilha, cadastro biométrico e prestação de contas no grupo todo mês.',
    perk: 'Arrecada mais e mantém a fiscalização longe.',
    drawback: 'A ala raiz acha tudo burocrático demais.',
    statusBonus: { organizacao: 12, relacaoAutoridades: 6, unidade: -4, festa: -4 },
    incomeFactor: 1.15,
    recruitFactor: 0.95,
    heatFactor: 0.8,
  },
  {
    id: 'politico',
    name: 'Político',
    description: 'Conhece todo conselheiro pelo nome e almoça com a diretoria toda semana.',
    perk: 'Portas abertas no clube: setor, ingresso e sala na sede social.',
    drawback: 'A base desconfia de quem senta demais na mesa do presidente.',
    statusBonus: { relacaoDiretoria: 14, imagemPublica: 4, unidade: -6, respeito: -2 },
    incomeFactor: 1.05,
    recruitFactor: 1,
    heatFactor: 0.95,
  },
  {
    id: 'festeiro',
    name: 'Festeiro',
    description: 'Vive para o mosaico perfeito, o bandeirão gigante e a bateria afinada.',
    perk: 'Festas mais baratas e com mais chance de dar certo.',
    drawback: 'Gasta o caixa com papel e tinta antes de pagar o aluguel.',
    statusBonus: { festa: 12, imagemPublica: 4, organizacao: -4 },
    incomeFactor: 0.9,
    recruitFactor: 1.05,
    heatFactor: 1,
  },
  {
    id: 'raiz',
    name: 'Raiz',
    description: 'Nunca perdeu um jogo, fora ou em casa, desde os 14 anos.',
    perk: 'Respeito e união lá em cima; caravanas saem mais cheias.',
    drawback: 'Imprensa e autoridades torcem o nariz para o seu jeito.',
    statusBonus: { respeito: 10, unidade: 8, imagemPublica: -6, relacaoAutoridades: -4 },
    incomeFactor: 0.95,
    recruitFactor: 1,
    heatFactor: 1.15,
  },
]

export const getLeaderStyle = (id: UltrasLeaderStyle): UltrasLeaderStyleDef => {
  const style = ULTRAS_LEADER_STYLES.find((s) => s.id === id)
  if (!style) throw new Error(`Estilo de líder desconhecido: ${id}`)
  return style
}

// ─── Origem da organizada ───────────────────────────────────────────────────

export const ULTRAS_ORIGINS: UltrasOriginDef[] = [
  {
    id: 'bairro',
    name: 'Turma do bairro',
    description: 'Nasceu na praça, entre o boteco e a quadra, com a faixa pintada na laje.',
    perk: 'União forte desde o começo.',
    drawback: 'Caixa quase vazio.',
    startingMembers: 25,
    startingCash: 1_500,
    statusBonus: { unidade: 10, respeito: 4 },
    startingWing: 'bandeiras',
  },
  {
    id: 'faculdade',
    name: 'Coletivo universitário',
    description: 'Começou no centro acadêmico, com vaquinha online e arte digital para as faixas.',
    perk: 'Comunicação e imagem pública acima da média.',
    drawback: 'Pouco respeito entre as organizadas antigas.',
    startingMembers: 30,
    startingCash: 3_000,
    statusBonus: { imagemPublica: 10, organizacao: 6, respeito: -6 },
    startingWing: 'comunicacao',
  },
  {
    id: 'familia',
    name: 'Arquibancada de família',
    description: 'Pais, filhos e avós no mesmo setor há três gerações; a festa é de todo mundo.',
    perk: 'Autoridades e diretoria confiam no grupo.',
    drawback: 'Caravanas longas custam a encher.',
    startingMembers: 20,
    startingCash: 2_500,
    statusBonus: { relacaoAutoridades: 10, relacaoDiretoria: 6, respeito: -2 },
    startingWing: 'social',
  },
  {
    id: 'dissidencia-pacifica',
    name: 'Racha da antiga torcida',
    description: 'Um grupo saiu de uma organizada fictícia que só pensava em política e fundou outra, focada na festa.',
    perk: 'Já começa com mais gente e experiência de arquibancada.',
    drawback: 'Tensão com a torcida antiga e união frágil.',
    startingMembers: 45,
    startingCash: 1_800,
    statusBonus: { respeito: 6, festa: 4, unidade: -8 },
    startingWing: 'bateria',
  },
  {
    id: 'interior',
    name: 'Embaixada do interior',
    description: 'Torcedores de cidades pequenas que viajam centenas de quilômetros para cada jogo em casa.',
    perk: 'Experiência de estrada: caravanas mais baratas e seguras.',
    drawback: 'Pouca presença no dia a dia da capital.',
    startingMembers: 22,
    startingCash: 2_200,
    statusBonus: { organizacao: 6, respeito: 4, relacaoDiretoria: -4 },
    startingWing: 'caravanas',
  },
]

export const getUltrasOrigin = (id: UltrasOriginId): UltrasOriginDef => {
  const origin = ULTRAS_ORIGINS.find((o) => o.id === id)
  if (!origin) throw new Error(`Origem de torcida desconhecida: ${id}`)
  return origin
}

// ─── Status inicial ─────────────────────────────────────────────────────────

export const BASE_ULTRAS_STATUS: UltrasStatus = {
  energia: 100,
  respeito: 10,
  festa: 15,
  organizacao: 30,
  unidade: 60,
  relacaoDiretoria: 30,
  relacaoAutoridades: 45,
  imagemPublica: 40,
  calor: 0,
}

const clampStat = (n: number): number => Math.max(0, Math.min(100, Math.round(n)))

export const startingUltrasStatus = (originId: UltrasOriginId, style: UltrasLeaderStyle): UltrasStatus => {
  const origin = getUltrasOrigin(originId).statusBonus
  const leader = getLeaderStyle(style).statusBonus
  const out = { ...BASE_ULTRAS_STATUS }
  for (const key of Object.keys(out) as (keyof UltrasStatus)[]) {
    out[key] = clampStat(out[key] + (origin[key] ?? 0) + (leader[key] ?? 0))
  }
  // Ninguém começa sob fiscalização.
  out.calor = 0
  out.energia = 100
  return out
}

// ─── Mascotes e sugestões de nome (sempre fictícios) ───────────────────────

export const ULTRAS_MASCOTS: UltrasMascotDef[] = [
  { id: 'leao', name: 'Leão', icon: 'cat', description: 'Força e juba ao vento no bandeirão.' },
  { id: 'aguia', name: 'Águia', icon: 'bird', description: 'Visão de cima: a arquibancada inteira na mira.' },
  { id: 'caveira', name: 'Caveira de chapéu', icon: 'skull', description: 'Clássico das faixas antigas, agora de cartola e sorriso.' },
  { id: 'coruja', name: 'Coruja', icon: 'eye', description: 'A turma que não dorme antes de jogo grande.' },
  { id: 'tambor', name: 'Tambor', icon: 'drum', description: 'A bateria como símbolo: quem faz barulho manda.' },
  { id: 'coroa', name: 'Coroa', icon: 'crown', description: 'Rei da arquibancada, de fato e no escudo.' },
  { id: 'chama', name: 'Chama', icon: 'flame', description: 'Paixão que não apaga, nem na Série D.' },
  { id: 'estrela', name: 'Estrela', icon: 'star', description: 'Cada título vira uma estrela nova na faixa.' },
]

/** Primeira palavra sugerida para o nome da organizada (combinações inventadas). */
export const ULTRAS_NAME_PREFIXES = [
  'Legião',
  'Tribo',
  'Falange',
  'Esquadrão',
  'Bloco',
  'Cordão',
  'Muralha',
  'Maré',
  'Avalanche',
  'Caravana',
  'Batucada',
  'Confraria',
] as const

/** Complemento sugerido (fica neutro, sem cor nem apelido de clube real). */
export const ULTRAS_NAME_SUFFIXES = [
  'da Arquibancada',
  'do Setor Norte',
  'do Setor Sul',
  'Unida',
  'Popular',
  'da Madrugada',
  'do Alambrado',
  'da Geral',
  'de Concreto',
  'do Bairro Alto',
  'Sem Fronteira',
  'da Contramão',
] as const

export const ULTRAS_MOTTOS = [
  'Onde o time for, a gente vai.',
  'Festa, respeito e presença.',
  'Noventa minutos de pé.',
  'A arquibancada não descansa.',
  'Do bairro para o país.',
  'Cantar até perder a voz.',
] as const

/** Nome sugerido determinístico a partir de uma semente (para o botão "sortear nome"). */
export const suggestUltrasName = (seed: number): { name: string; short: string } => {
  const s = Math.abs(Math.floor(seed))
  const prefix = ULTRAS_NAME_PREFIXES[s % ULTRAS_NAME_PREFIXES.length]
  const suffix = ULTRAS_NAME_SUFFIXES[Math.floor(s / ULTRAS_NAME_PREFIXES.length) % ULTRAS_NAME_SUFFIXES.length]
  const name = `${prefix} ${suffix}`
  const short = name
    .split(' ')
    .filter((w) => w.length > 2)
    .map((w) => w[0]?.toUpperCase() ?? '')
    .join('')
    .slice(0, 4)
  return { name, short: short || 'TOR' }
}

/** Primeiros nomes e apelidos fictícios para coordenadores de ala e personagens dos eventos. */
export const ULTRAS_CHARACTER_NAMES = [
  'Zé Tamborim',
  'Dona Cida da Bandeira',
  'Marquinho Megafone',
  'Tuca Mosaico',
  'Bia Caravana',
  'Neguinho do Surdo',
  'Paulão da Sede',
  'Lia Estatuto',
  'Rafa Pixel',
  'Seu Arlindo',
  'Duda Faixa',
  'Careca da Van',
  'Jéssica Contadora',
  'Gordo Bumbo',
  'Tião Lona',
] as const

export const ultrasCharacterName = (seed: number): string =>
  ULTRAS_CHARACTER_NAMES[Math.abs(Math.floor(seed)) % ULTRAS_CHARACTER_NAMES.length] ?? 'Zé Tamborim'
