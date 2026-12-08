import type { UltrasMilestoneDef, UltrasSanctionDef, UltrasSanctionId } from '../../types/ultras'

/**
 * Sanções por calor (fiscalização). A organizada não escapa: quanto mais irregularidade,
 * mais pesada a punição. Nunca há recompensa por briga ou violência.
 */
export const ULTRAS_SANCTIONS: UltrasSanctionDef[] = [
  {
    id: 'advertencia',
    name: 'Advertência formal',
    description: 'Ofício do Ministério Público e da federação: a próxima irregularidade pesa.',
    heatThreshold: 40,
    weeks: 2,
    blocksMaterials: false,
    blocksStadium: false,
    blocksCaravans: false,
    fine: 0,
  },
  {
    id: 'proibicao-material',
    name: 'Proibição de material',
    description: 'Bandeiras, instrumentos e faixas barrados na revista até segunda ordem.',
    heatThreshold: 60,
    weeks: 4,
    blocksMaterials: true,
    blocksStadium: false,
    blocksCaravans: false,
    fine: 5_000,
  },
  {
    id: 'suspensao',
    name: 'Suspensão da organizada',
    description: 'A torcida não pode entrar uniformizada nem viajar em caravana. Multa pesada para o clube e para a organizada.',
    heatThreshold: 80,
    weeks: 8,
    blocksMaterials: true,
    blocksStadium: true,
    blocksCaravans: true,
    fine: 20_000,
  },
  {
    id: 'banimento',
    name: 'Banimento dos estádios',
    description: 'Organizada banida por uma temporada inteira. Só volta com novo estatuto e cadastro completo.',
    heatThreshold: 100,
    weeks: 44,
    blocksMaterials: true,
    blocksStadium: true,
    blocksCaravans: true,
    fine: 60_000,
  },
]

export const getUltrasSanction = (id: UltrasSanctionId): UltrasSanctionDef => {
  const sanction = ULTRAS_SANCTIONS.find((s) => s.id === id)
  if (!sanction) throw new Error(`Sanção desconhecida: ${id}`)
  return sanction
}

/** Sanção mais pesada que o calor atual dispara (`null` abaixo de 40). */
export const sanctionForHeat = (heat: number): UltrasSanctionDef | null => {
  let found: UltrasSanctionDef | null = null
  for (const s of ULTRAS_SANCTIONS) {
    if (heat >= s.heatThreshold) found = s
  }
  return found
}

/** Calor que cai sozinho por semana sem confusão (mais rápido com organização alta). */
export const weeklyHeatDecay = (organization: number): number => 1 + Math.floor(organization / 25)

/** Marcos da carreira de líder (viram conquistas no Ciclo 24). */
export const ULTRAS_MILESTONES: UltrasMilestoneDef[] = [
  { id: 'primeira-centena', name: 'Primeira centena', description: 'Chegar a 100 membros cadastrados.', metric: 'members', target: 100 },
  { id: 'mil-de-pe', name: 'Mil de pé', description: 'Chegar a 1.000 membros.', metric: 'members', target: 1_000 },
  { id: 'dez-mil', name: 'Exército de dez mil', description: 'Chegar a 10.000 membros.', metric: 'members', target: 10_000 },
  { id: 'organizada-registrada', name: 'CNPJ na parede', description: 'Virar Organizada Registrada.', metric: 'rank', target: 2 },
  { id: 'forca-estadual', name: 'Força Estadual', description: 'Chegar ao patamar estadual.', metric: 'rank', target: 3 },
  { id: 'lenda', name: 'Lenda da Arquibancada', description: 'Chegar ao último patamar.', metric: 'rank', target: 5 },
  { id: 'respeitada', name: 'Respeitada', description: 'Respeito 75 ou mais.', metric: 'respeito', target: 75 },
  { id: 'festa-de-capa', name: 'Festa de capa', description: 'Fama de festa 80 ou mais.', metric: 'festa', target: 80 },
  { id: 'pe-na-estrada', name: 'Pé na estrada', description: 'Fazer 10 caravanas.', metric: 'caravans', target: 10 },
  { id: 'volta-ao-brasil', name: 'Volta ao Brasil', description: 'Somar 20.000 km de caravanas.', metric: 'caravanKm', target: 20_000 },
  { id: 'cinquenta-festas', name: 'Cinquenta festas', description: 'Fazer 50 festas na arquibancada.', metric: 'festas', target: 50 },
  { id: 'dono-do-classico', name: 'Dono do clássico', description: 'Fazer 5 festas em clássicos.', metric: 'derbyFestas', target: 5 },
  { id: 'todas-as-alas', name: 'Família completa', description: 'Ter 6 alas ativas.', metric: 'wings', target: 6 },
  { id: 'ficha-limpa', name: 'Ficha limpa', description: 'Passar 3 temporadas sem nenhuma sanção.', metric: 'cleanSeasons', target: 3 },
  { id: 'coracao-social', name: 'Coração social', description: 'Fazer 15 ações sociais.', metric: 'socialActions', target: 15 },
  { id: 'decada', name: 'Uma década no comando', description: 'Liderar por 10 temporadas.', metric: 'seasons', target: 10 },
]

export const getUltrasMilestoneName = (id: string): string => ULTRAS_MILESTONES.find((m) => m.id === id)?.name ?? id
