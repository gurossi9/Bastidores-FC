import type { UltrasWingDef, UltrasWingId } from '../../types/ultras'

/** Alas da organizada. Cada uma tem coordenador fictício, nível e humor. */
export const ULTRAS_WINGS: UltrasWingDef[] = [
  {
    id: 'bateria',
    name: 'Bateria',
    description: 'Surdos, caixas e metais. Sem ela, o canto morre no segundo tempo.',
    foundCost: 2_000,
    upgradeCost: 3_000,
    maxLevel: 5,
    minMembers: 20,
    weeklyBonusPerLevel: { festa: 0.6, unidade: 0.2 },
    incomePerLevel: 0,
    recruitPerLevel: 2,
    unlocksActions: ['ensaio-bateria', 'roda-de-samba'],
  },
  {
    id: 'bandeiras',
    name: 'Bandeiras e faixas',
    description: 'Costura, pintura e cuidado com o acervo de panos da torcida.',
    foundCost: 1_000,
    upgradeCost: 2_500,
    maxLevel: 5,
    minMembers: 15,
    weeklyBonusPerLevel: { festa: 0.4, respeito: 0.2 },
    incomePerLevel: 0,
    recruitPerLevel: 1,
    unlocksActions: ['mutirao-faixas'],
  },
  {
    id: 'mosaico',
    name: 'Comissão de mosaico',
    description: 'Planilha de fileiras, madrugada no estádio e o mapa do setor decorado.',
    foundCost: 6_000,
    upgradeCost: 6_000,
    maxLevel: 5,
    minMembers: 600,
    weeklyBonusPerLevel: { festa: 0.5, imagemPublica: 0.3, organizacao: 0.2 },
    incomePerLevel: 0,
    recruitPerLevel: 3,
    unlocksActions: ['montagem-mosaico'],
  },
  {
    id: 'caravanas',
    name: 'Diretoria de caravanas',
    description: 'Cotação de ônibus, lista de passageiros, seguro e contato com a escolta.',
    foundCost: 2_500,
    upgradeCost: 4_000,
    maxLevel: 5,
    minMembers: 40,
    weeklyBonusPerLevel: { organizacao: 0.4, respeito: 0.3 },
    incomePerLevel: 150,
    recruitPerLevel: 2,
    unlocksActions: ['vaquinha-caravana'],
  },
  {
    id: 'social',
    name: 'Ação social',
    description: 'Doação de sangue, campanha do agasalho, escolinha no bairro e cesta básica.',
    foundCost: 1_500,
    upgradeCost: 3_000,
    maxLevel: 5,
    minMembers: 20,
    weeklyBonusPerLevel: { imagemPublica: 0.6, relacaoAutoridades: 0.3 },
    incomePerLevel: 0,
    recruitPerLevel: 2,
    unlocksActions: ['doacao-sangue', 'campanha-agasalho', 'escolinha'],
  },
  {
    id: 'juventude',
    name: 'Ala jovem',
    description: 'Os moleques de 16 a 20 anos: energia infinita e paciência zero.',
    foundCost: 1_200,
    upgradeCost: 2_500,
    maxLevel: 5,
    minMembers: 80,
    weeklyBonusPerLevel: { festa: 0.3, energia: 0.5, calor: 0.15 },
    incomePerLevel: 0,
    recruitPerLevel: 6,
    unlocksActions: ['recrutar-escolas'],
  },
  {
    id: 'comunicacao',
    name: 'Comunicação e mídia',
    description: 'Redes sociais, vídeos da festa, assessoria e porta-voz para a imprensa.',
    foundCost: 2_000,
    upgradeCost: 3_500,
    maxLevel: 5,
    minMembers: 25,
    weeklyBonusPerLevel: { imagemPublica: 0.5, festa: 0.2 },
    incomePerLevel: 120,
    recruitPerLevel: 3,
    unlocksActions: ['video-festa', 'nota-oficial'],
  },
  {
    id: 'feminina',
    name: 'Ala feminina',
    description: 'Mulheres na linha de frente da festa, da bateria à coordenação de caravana.',
    foundCost: 1_500,
    upgradeCost: 3_000,
    maxLevel: 5,
    minMembers: 120,
    weeklyBonusPerLevel: { unidade: 0.4, imagemPublica: 0.4, organizacao: 0.2 },
    incomePerLevel: 80,
    recruitPerLevel: 4,
    unlocksActions: ['encontro-feminino'],
  },
  {
    id: 'financeiro',
    name: 'Tesouraria e loja',
    description: 'Mensalidade em dia, loja de camisas e prestação de contas no mural da sede.',
    foundCost: 3_000,
    upgradeCost: 5_000,
    maxLevel: 5,
    minMembers: 200,
    weeklyBonusPerLevel: { organizacao: 0.6, calor: -0.2 },
    incomePerLevel: 600,
    recruitPerLevel: 0,
    unlocksActions: ['loja-camisas', 'prestacao-contas'],
  },
]

const WING_BY_ID = new Map(ULTRAS_WINGS.map((w) => [w.id, w]))

export const getUltrasWing = (id: UltrasWingId): UltrasWingDef => {
  const wing = WING_BY_ID.get(id)
  if (!wing) throw new Error(`Ala desconhecida: ${id}`)
  return wing
}

/** Custo para subir a ala do nível atual para o próximo. */
export const wingUpgradeCost = (id: UltrasWingId, currentLevel: number): number =>
  getUltrasWing(id).upgradeCost * Math.max(1, currentLevel)
