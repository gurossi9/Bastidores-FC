import type { Position } from '../../types/agent'
import type { AttributeKey, PlayerAttributes } from '../../types/football'
import type { CareerOrigin, CareerOriginId, CareerStatus, CareerVarzeaTeam } from '../../types/playerCareer'

/**
 * Origens do protagonista. Os times de várzea são todos inventados; o estado (`state`)
 * serve só para sugerir peneiras em clubes reais da região.
 */
export const CAREER_ORIGINS: CareerOrigin[] = [
  {
    id: 'terrao-zona-leste',
    name: 'Terrão da Zona Leste',
    place: 'Zona Leste de São Paulo (SP)',
    state: 'SP',
    description: 'Campo de terra batida entre o piscinão e a linha do trem. Quem sobrevive ao carrinho do pedreiro aguenta qualquer zagueiro.',
    perk: 'Raça de terrão: físico e marcação acima da média.',
    drawback: 'Técnica crua: passe e drible começam devagar.',
    attributeBonus: { fisico: 4, marcacao: 3, passe: -2, drible: -1 },
    statusBonus: { disciplina: 4, moral: 2 },
    startingCash: 150,
    personalities: ['racudo', 'lider', 'profissional'],
    varzeaTeams: [
      { id: 'vz-uniao-piscinao', name: 'União do Piscinão FC', ground: 'Terrão do Piscinão', primary: '#1d4ed8', secondary: '#fafafa', reputation: 58 },
      { id: 'vz-trem-bala-guaianases', name: 'Trem-Bala de Guaianases', ground: 'Campo da Linha 11', primary: '#dc2626', secondary: '#111111', reputation: 64 },
      { id: 'vz-ajax-cohab', name: 'Ajax da Cohab', ground: 'Terrão da Cohab II', primary: '#fafafa', secondary: '#dc2626', reputation: 52 },
    ],
  },
  {
    id: 'comunidade-rio',
    name: 'Quadra da comunidade',
    place: 'Zona Norte do Rio de Janeiro (RJ)',
    state: 'RJ',
    description: 'Futsal na quadra de cimento, pelada no areião aos domingos e a laje inteira gritando no gol de letra.',
    perk: 'Ginga de quadra: drible e passe curto afiados.',
    drawback: 'Tentação da resenha: disciplina começa mais baixa.',
    attributeBonus: { drible: 5, passe: 2, velocidade: 1, cabeceio: -2, marcacao: -2 },
    statusBonus: { disciplina: -6, fama: 3, moral: 4 },
    startingCash: 120,
    personalities: ['vaidoso', 'baladeiro', 'racudo'],
    varzeaTeams: [
      { id: 'vz-laje-fc', name: 'Laje Futebol Clube', ground: 'Quadra da Associação', primary: '#facc15', secondary: '#16a34a', reputation: 60 },
      { id: 'vz-areiao-unidos', name: 'Unidos do Areião', ground: 'Areião da Pracinha', primary: '#111111', secondary: '#fafafa', reputation: 55 },
      { id: 'vz-cruzada-norte', name: 'Cruzada da Zona Norte', ground: 'Campo do Viaduto', primary: '#7f1d1d', secondary: '#fafafa', reputation: 66 },
    ],
  },
  {
    id: 'praia-nordeste',
    name: 'Futebol de praia',
    place: 'Litoral de Pernambuco (PE)',
    state: 'PE',
    description: 'Pelada na maré baixa, bola pesada de areia e tarde inteira sem parar. Pulmão de sobra e perna que não cansa.',
    perk: 'Fôlego de areia: velocidade e físico sobem mais rápido.',
    drawback: 'Pouco jogo aéreo e longe dos grandes centros.',
    attributeBonus: { velocidade: 4, fisico: 3, drible: 1, cabeceio: -3 },
    statusBonus: { condicao: 6, moral: 3, fama: -2 },
    startingCash: 100,
    personalities: ['profissional', 'racudo', 'baladeiro'],
    varzeaTeams: [
      { id: 'vz-mare-baixa', name: 'Maré Baixa EC', ground: 'Areia da Barra', primary: '#0ea5e9', secondary: '#fafafa', reputation: 54 },
      { id: 'vz-coqueiral', name: 'Coqueiral Futebol Clube', ground: 'Campo do Coqueiral', primary: '#16a34a', secondary: '#facc15', reputation: 61 },
      { id: 'vz-jangada', name: 'Jangadeiros da Vila', ground: 'Campinho do Porto', primary: '#1e3a8a', secondary: '#dc2626', reputation: 57 },
    ],
  },
  {
    id: 'interior-gaucho',
    name: 'Interior gaúcho',
    place: 'Serra gaúcha (RS)',
    state: 'RS',
    description: 'Gramado congelado em julho, chimarrão no vestiário e treinador que manda subir a marcação até o goleiro.',
    perk: 'Escola tática: marcação, cabeceio e disciplina.',
    drawback: 'Futebol pegado: drible e fama demoram.',
    attributeBonus: { marcacao: 4, cabeceio: 3, fisico: 1, drible: -3 },
    statusBonus: { disciplina: 8, fama: -3 },
    startingCash: 250,
    personalities: ['profissional', 'lider', 'racudo'],
    varzeaTeams: [
      { id: 'vz-geada-fc', name: 'Geada Futebol Clube', ground: 'Estádio da Cooperativa', primary: '#1d4ed8', secondary: '#111111', reputation: 59 },
      { id: 'vz-colonia-uniao', name: 'União da Colônia', ground: 'Campo da Capela', primary: '#dc2626', secondary: '#fafafa', reputation: 56 },
      { id: 'vz-vinicola', name: 'Vinícola Esporte Clube', ground: 'Campo do Parreiral', primary: '#7f1d1d', secondary: '#facc15', reputation: 51 },
    ],
  },
  {
    id: 'ribeirinho-amazonia',
    name: 'Comunidade ribeirinha',
    place: 'Ilhas de Belém (PA)',
    state: 'PA',
    description: 'Barco para ir ao jogo, campo que alaga na cheia e bola que some no rio. Talento bruto que ninguém ainda viu.',
    perk: 'Diamante escondido: potencial mais alto que todos.',
    drawback: 'Longe de tudo: fama e dinheiro começam no zero.',
    attributeBonus: { velocidade: 2, drible: 2, finalizacao: 1 },
    statusBonus: { fama: -5, moral: 5 },
    startingCash: 60,
    personalities: ['profissional', 'racudo', 'pipoqueiro'],
    varzeaTeams: [
      { id: 'vz-cheia-fc', name: 'Cheia Futebol Clube', ground: 'Campo da Vazante', primary: '#0369a1', secondary: '#facc15', reputation: 50 },
      { id: 'vz-acai-unidos', name: 'Unidos do Açaí', ground: 'Campo do Trapiche', primary: '#581c87', secondary: '#fafafa', reputation: 53 },
      { id: 'vz-igarape', name: 'Igarapé Esporte Clube', ground: 'Campinho da Escola', primary: '#15803d', secondary: '#fafafa', reputation: 48 },
    ],
  },
  {
    id: 'cerrado-goiano',
    name: 'Society do cerrado',
    place: 'Entorno de Goiânia (GO)',
    state: 'GO',
    description: 'Society de grama sintética alugado por hora, campeonato do posto de gasolina e churrasco depois. Muito jogo, pouca estrutura.',
    perk: 'Finalizador de society: chute e frieza na área.',
    drawback: 'Pouca base física para o campo grande.',
    attributeBonus: { finalizacao: 5, passe: 1, fisico: -2, velocidade: -1 },
    statusBonus: { moral: 2 },
    startingCash: 200,
    personalities: ['mercenario', 'vaidoso', 'profissional'],
    varzeaTeams: [
      { id: 'vz-posto-gol', name: 'Posto Gol EC', ground: 'Society do Posto', primary: '#f59e0b', secondary: '#111111', reputation: 55 },
      { id: 'vz-pequi-fc', name: 'Pequi Futebol Clube', ground: 'Arena Sintética do Setor Sul', primary: '#65a30d', secondary: '#fafafa', reputation: 58 },
      { id: 'vz-boiadeiros', name: 'Boiadeiros do Cerrado', ground: 'Campo do Parque de Exposições', primary: '#92400e', secondary: '#fafafa', reputation: 52 },
    ],
  },
  {
    id: 'escolinha-condominio',
    name: 'Escolinha de condomínio',
    place: 'Bairro nobre de Belo Horizonte (MG)',
    state: 'MG',
    description: 'Escolinha paga, nutricionista, chuteira nova todo semestre e pai que filma tudo da arquibancada.',
    perk: 'Estrutura: dinheiro inicial alto e atributos equilibrados.',
    drawback: 'Fama de "filhinho de papai": elenco e torcida desconfiam.',
    attributeBonus: { passe: 2, finalizacao: 1, cabeceio: 1, marcacao: 1 },
    statusBonus: { relacaoElenco: -8, relacaoTorcida: -5, condicao: 4 },
    startingCash: 3000,
    personalities: ['vaidoso', 'profissional', 'mercenario'],
    varzeaTeams: [
      { id: 'vz-escolinha-gol-de-placa', name: 'Escolinha Gol de Placa', ground: 'Arena do Condomínio', primary: '#0ea5e9', secondary: '#111111', reputation: 50 },
      { id: 'vz-colegio-mineiro', name: 'Colégio Mineiro FC', ground: 'Quadra do Colégio', primary: '#1d4ed8', secondary: '#facc15', reputation: 47 },
      { id: 'vz-pampulha-society', name: 'Pampulha Society Club', ground: 'Society da Lagoa', primary: '#111111', secondary: '#f59e0b', reputation: 54 },
    ],
  },
]

const BY_ID = new Map(CAREER_ORIGINS.map((o) => [o.id, o]))

export const getCareerOrigin = (id: CareerOriginId): CareerOrigin => {
  const origin = BY_ID.get(id)
  if (!origin) throw new Error(`Origem de carreira desconhecida: ${id}`)
  return origin
}

export const isCareerOriginId = (value: unknown): value is CareerOriginId => typeof value === 'string' && BY_ID.has(value as CareerOriginId)

const ALL_VARZEA: CareerVarzeaTeam[] = CAREER_ORIGINS.flatMap((o) => o.varzeaTeams)
const VARZEA_BY_ID = new Map(ALL_VARZEA.map((t) => [t.id, t]))

export const getVarzeaTeam = (id: string | null | undefined): CareerVarzeaTeam | undefined => (id ? VARZEA_BY_ID.get(id) : undefined)

/** Times de várzea de outras origens, para os adversários do terrão. */
export const varzeaOpponents = (ownTeamId: string): CareerVarzeaTeam[] => ALL_VARZEA.filter((t) => t.id !== ownTeamId)

/** Potencial extra por origem (o ribeirinho é o diamante escondido). */
export const ORIGIN_POTENTIAL_BONUS: Record<CareerOriginId, number> = {
  'terrao-zona-leste': 0,
  'comunidade-rio': 2,
  'praia-nordeste': 1,
  'interior-gaucho': 0,
  'ribeirinho-amazonia': 6,
  'cerrado-goiano': 1,
  'escolinha-condominio': -2,
}

/** Base dos atributos de um garoto de 15 anos em cada posição (antes do bônus de origem). */
const STARTING_PROFILE: Record<Position, PlayerAttributes> = {
  GOL: { finalizacao: 12, passe: 26, drible: 14, velocidade: 26, marcacao: 22, fisico: 38, cabeceio: 28, reflexos: 48 },
  ZAG: { finalizacao: 18, passe: 30, drible: 22, velocidade: 32, marcacao: 42, fisico: 40, cabeceio: 40, reflexos: 10 },
  LAT: { finalizacao: 24, passe: 38, drible: 36, velocidade: 46, marcacao: 38, fisico: 38, cabeceio: 26, reflexos: 10 },
  VOL: { finalizacao: 26, passe: 40, drible: 30, velocidade: 32, marcacao: 41, fisico: 40, cabeceio: 32, reflexos: 10 },
  MEI: { finalizacao: 36, passe: 43, drible: 41, velocidade: 35, marcacao: 26, fisico: 30, cabeceio: 26, reflexos: 10 },
  PNT: { finalizacao: 37, passe: 34, drible: 42, velocidade: 44, marcacao: 22, fisico: 30, cabeceio: 26, reflexos: 10 },
  ATA: { finalizacao: 44, passe: 30, drible: 36, velocidade: 38, marcacao: 18, fisico: 38, cabeceio: 38, reflexos: 10 },
}

/** Status de partida de todo garoto (somado ao bônus da origem). */
export const BASE_CAREER_STATUS: CareerStatus = {
  energia: 100,
  condicao: 70,
  moral: 65,
  fama: 2,
  disciplina: 60,
  relacaoTecnico: 50,
  relacaoElenco: 50,
  relacaoTorcida: 40,
}

const clampStat = (v: number): number => Math.min(100, Math.max(0, Math.round(v)))

export const startingAttributes = (position: Position, originId: CareerOriginId): PlayerAttributes => {
  const base = STARTING_PROFILE[position]
  const bonus = getCareerOrigin(originId).attributeBonus
  const out = { ...base }
  for (const key of Object.keys(out) as AttributeKey[]) {
    out[key] = Math.min(99, Math.max(5, base[key] + (bonus[key] ?? 0)))
  }
  return out
}

export const startingStatus = (originId: CareerOriginId): CareerStatus => {
  const bonus = getCareerOrigin(originId).statusBonus
  const out = { ...BASE_CAREER_STATUS }
  for (const key of Object.keys(out) as (keyof CareerStatus)[]) {
    out[key] = clampStat(out[key] + (bonus[key] ?? 0))
  }
  return out
}
