import type { Region, RegionId } from '../../types/agent'

export const REGIONS: Region[] = [
  {
    id: 'varzea',
    name: 'Várzea & Terrão',
    short: 'Várzea',
    description: 'Campos de terra, peneiras de fim de semana e pais sonhando alto.',
    minRank: 0,
    valueMultiplier: 1,
    minOverall: 0,
    overallRange: [38, 50],
    ageRange: [15, 19],
    salaryBase: 1200,
    trainingCost: 300,
  },
  {
    id: 'estadual',
    name: 'Campeonato Estadual',
    short: 'Estadual',
    description: 'Clubes do interior, cartolas de bigode e gramados irregulares.',
    minRank: 1,
    valueMultiplier: 1.6,
    minOverall: 54,
    overallRange: [48, 58],
    ageRange: [17, 22],
    salaryBase: 6000,
    trainingCost: 1500,
  },
  {
    id: 'serie-b',
    name: 'Série B Nacional',
    short: 'Série B',
    description: 'Vitrine para o mercado nacional, viagens longas e salários atrasados.',
    minRank: 2,
    valueMultiplier: 2.8,
    minOverall: 61,
    overallRange: [55, 64],
    ageRange: [18, 24],
    salaryBase: 30000,
    trainingCost: 6000,
  },
  {
    id: 'serie-a',
    name: 'Série A Nacional',
    short: 'Série A',
    description: 'Elite do futebol brasileiro, TV aberta e pressão de torcida.',
    minRank: 3,
    valueMultiplier: 5,
    minOverall: 68,
    overallRange: [62, 72],
    ageRange: [18, 26],
    salaryBase: 180000,
    trainingCost: 25000,
  },
  {
    id: 'america-sul',
    name: 'América do Sul',
    short: 'Am. do Sul',
    description: 'Argentina, Uruguai e Colômbia: garra, Libertadores e negócios rápidos.',
    minRank: 3,
    valueMultiplier: 7,
    minOverall: 72,
    overallRange: [60, 70],
    ageRange: [17, 23],
    salaryBase: 250000,
    trainingCost: 40000,
  },
  {
    id: 'europa',
    name: 'Europa',
    short: 'Europa',
    description: 'Ligas milionárias, cláusulas bilionárias e jatinhos no aeroporto.',
    minRank: 4,
    valueMultiplier: 12,
    minOverall: 77,
    overallRange: [66, 76],
    ageRange: [17, 22],
    salaryBase: 1200000,
    trainingCost: 150000,
  },
]

export const REGION_ORDER: RegionId[] = REGIONS.map((r) => r.id)

export const getRegion = (id: RegionId): Region => {
  const region = REGIONS.find((r) => r.id === id)
  if (!region) throw new Error(`Região desconhecida: ${id}`)
  return region
}

/** Próxima região na escada de carreira do atleta (América do Sul é desvio opcional antes da Europa). */
export const getNextRegion = (id: RegionId): Region | null => {
  const map: Record<RegionId, RegionId | null> = {
    varzea: 'estadual',
    estadual: 'serie-b',
    'serie-b': 'serie-a',
    'serie-a': 'europa',
    'america-sul': 'europa',
    europa: null,
  }
  const next = map[id]
  return next ? getRegion(next) : null
}

export const CLUBS_BY_REGION: Record<RegionId, string[]> = {
  varzea: [
    'Unidos da Vila Rica',
    'Juventude do Morro',
    'EC Pé de Pano',
    'Real Terrão FC',
    'Grêmio Lava-Rápido',
    'Esporte Clube Bar do Zé',
    'Ajax da Quebrada',
    'Botafogo do Bairro',
  ],
  estadual: [
    'Comercial de Vila Nova',
    'Atlético Sertanejo',
    'Ferroviária do Planalto',
    'XV de Agosto',
    'Rio Pardo EC',
    'União Barbarense do Sul',
    'Operário do Vale',
  ],
  'serie-b': [
    'Paysandu do Norte',
    'Vila Operária FC',
    'Sampaio Capital',
    'Criciumense EC',
    'Guarani do Interior',
    'Náutico Litorâneo',
    'Ponte Velha',
  ],
  'serie-a': [
    'Flamenguista FC',
    'SE Palestrina',
    'SC Corinthiano',
    'Tricolor Paulistano',
    'Grêmio Portoalegrense',
    'Atlético Montanhês',
    'Cruzeiro do Sul EC',
    'Botafogo Carioca',
  ],
  'america-sul': [
    'River Plateado',
    'Boca Portenha',
    'Peñarol Oriental',
    'Nacional de Montevidéu',
    'Atlético Paisa',
    'Olimpia Guaraní',
  ],
  europa: [
    'Real Madrilenho',
    'FC Catalunha',
    'Manchester Vermelho',
    'Bayern Bávaro',
    'Paris Saint-Germano',
    'Juventus Turinense',
    'Benfica Lisboeta',
    'Porto Dragão',
  ],
}
