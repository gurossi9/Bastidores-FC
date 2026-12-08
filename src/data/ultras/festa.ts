import type { UltrasChantDef, UltrasFestaDef, UltrasMaterialDef, UltrasRankId } from '../../types/ultras'
import { rankAtLeast } from './ranks'

/** Materiais da organizada. Pirotecnia é proibida nos estádios: usar sobe o calor e chama sanção. */
export const ULTRAS_MATERIALS: UltrasMaterialDef[] = [
  { id: 'bandeira-mastro', name: 'Bandeira de mastro', category: 'bandeira', description: 'Mastro de bambu (o permitido), tecido nas cores do clube.', cost: 180, durability: 20, festaBonus: 0.4, restricted: false, heatIfUsed: 0, minRank: 'bonde' },
  { id: 'bandeira-gigante', name: 'Bandeira de dois mastros', category: 'bandeira', description: 'Dois porta-bandeiras e seis metros de pano tremulando.', cost: 900, durability: 25, festaBonus: 1, restricted: false, heatIfUsed: 0, minRank: 'setor' },
  { id: 'bandeirao', name: 'Bandeirão de arquibancada', category: 'bandeira', description: 'Cobre o setor inteiro de cima a baixo. Precisa de 200 mãos para subir.', cost: 18_000, durability: 30, festaBonus: 4, restricted: false, heatIfUsed: 0, minRank: 'organizada' },
  { id: 'faixa-nome', name: 'Faixa com o nome da torcida', category: 'faixa', description: 'A identidade da organizada no alambrado.', cost: 350, durability: 40, festaBonus: 0.6, restricted: false, heatIfUsed: 0, minRank: 'bonde' },
  { id: 'faixa-protesto', name: 'Faixa de protesto (respeitosa)', category: 'faixa', description: 'Cobrança em letras grandes, sem ofensa nem ameaça: crítica dentro da regra.', cost: 250, durability: 3, festaBonus: 0.2, restricted: false, heatIfUsed: 0, minRank: 'bonde' },
  { id: 'surdo', name: 'Surdo de marcação', category: 'instrumento', description: 'O coração da bateria. Cadastrado no órgão do estádio.', cost: 700, durability: 60, festaBonus: 0.8, restricted: false, heatIfUsed: 0, minRank: 'bonde', requiresWing: 'bateria' },
  { id: 'caixa', name: 'Caixa e repique', category: 'instrumento', description: 'Dá o ritmo dos cantos novos.', cost: 450, durability: 60, festaBonus: 0.5, restricted: false, heatIfUsed: 0, minRank: 'bonde', requiresWing: 'bateria' },
  { id: 'trompete', name: 'Trompete e metais', category: 'instrumento', description: 'A fanfarra que vira marca registrada.', cost: 1_400, durability: 50, festaBonus: 0.9, restricted: false, heatIfUsed: 0, minRank: 'setor', requiresWing: 'bateria' },
  { id: 'cartolina', name: 'Kit de cartolinas (mil placas)', category: 'mosaico', description: 'Mil placas coloridas numeradas por fileira e cadeira.', cost: 2_500, durability: 0, festaBonus: 0, restricted: false, heatIfUsed: 0, minRank: 'setor' },
  { id: 'mosaico-3d', name: 'Painel 3D de mosaico', category: 'mosaico', description: 'Estrutura que sobe por cima do mosaico e forma uma figura em relevo.', cost: 25_000, durability: 0, festaBonus: 0, restricted: false, heatIfUsed: 0, minRank: 'estadual', requiresWing: 'mosaico' },
  { id: 'papel-picado', name: 'Papel picado (fardo)', category: 'efeito', description: 'Chuva de papel na entrada do time. Biodegradável, liberado pelo estádio.', cost: 600, durability: 0, festaBonus: 0, restricted: false, heatIfUsed: 0, minRank: 'bonde' },
  { id: 'rolos-papel', name: 'Rolos de papel', category: 'efeito', description: 'Serpentinas brancas voando do setor inteiro.', cost: 300, durability: 0, festaBonus: 0, restricted: false, heatIfUsed: 0, minRank: 'bonde' },
  { id: 'baloes', name: 'Balões nas cores do clube', category: 'efeito', description: 'Milhares de balões soltos no gramado antes do apito.', cost: 1_200, durability: 0, festaBonus: 0, restricted: false, heatIfUsed: 0, minRank: 'setor' },
  { id: 'sinalizador', name: 'Sinalizador (proibido)', category: 'efeito', description: 'Pirotecnia é proibida no estádio. A imagem fica bonita, a multa e a suspensão também chegam.', cost: 400, durability: 0, festaBonus: 2, restricted: true, heatIfUsed: 18, minRank: 'setor' },
  { id: 'camisa-torcida', name: 'Lote de camisas da torcida', category: 'vestuario', description: '100 camisas para vender aos membros (sem usar marca registrada do clube).', cost: 2_200, durability: 0, festaBonus: 0, restricted: false, heatIfUsed: 0, minRank: 'bonde' },
]

const MATERIAL_BY_ID = new Map(ULTRAS_MATERIALS.map((m) => [m.id, m]))

export const getUltrasMaterial = (id: string): UltrasMaterialDef | undefined => MATERIAL_BY_ID.get(id)

export const materialsForRank = (rank: UltrasRankId): UltrasMaterialDef[] =>
  ULTRAS_MATERIALS.filter((m) => rankAtLeast(rank, m.minRank))

/** Festas preparadas para um jogo (consomem materiais e caixa). */
export const ULTRAS_FESTAS: UltrasFestaDef[] = [
  {
    id: 'recepcao-onibus',
    kind: 'recepcao',
    name: 'Recepção ao ônibus do time',
    description: 'Corredor de bandeiras e cantos na chegada do elenco ao estádio, com a PM organizando a rua.',
    cost: 800,
    materials: { 'bandeira-mastro': 4 },
    minMembers: 40,
    minRank: 'bonde',
    festaGain: 3,
    respectGain: 1.5,
    imageGain: 2,
    failChance: 0.1,
    bigMatchOnly: false,
    needsPermit: true,
    minAuthorities: 30,
  },
  {
    id: 'chuva-papel',
    kind: 'chuva-papel',
    name: 'Chuva de papel na entrada',
    description: 'Papel picado e rolos de papel quando o time pisa no gramado.',
    cost: 300,
    materials: { 'papel-picado': 2, 'rolos-papel': 3 },
    minMembers: 30,
    minRank: 'bonde',
    festaGain: 3,
    respectGain: 1,
    imageGain: 1,
    failChance: 0.12,
    bigMatchOnly: false,
    needsPermit: false,
    minAuthorities: 0,
  },
  {
    id: 'faixaco',
    kind: 'faixaco',
    name: 'Faixaço no alambrado',
    description: 'Todas as faixas das alas e subsedes penduradas ao mesmo tempo.',
    cost: 200,
    materials: { 'faixa-nome': 1 },
    minMembers: 60,
    minRank: 'bonde',
    festaGain: 2,
    respectGain: 2,
    imageGain: 0.5,
    failChance: 0.05,
    bigMatchOnly: false,
    needsPermit: false,
    minAuthorities: 0,
  },
  {
    id: 'bateria-90',
    kind: 'bateria',
    name: 'Bateria os 90 minutos',
    description: 'Ensaio na sede durante a semana e batucada sem parar no jogo.',
    cost: 500,
    materials: { surdo: 2, caixa: 2 },
    minMembers: 80,
    minRank: 'setor',
    requiresWing: 'bateria',
    festaGain: 4,
    respectGain: 1.5,
    imageGain: 1.5,
    failChance: 0.08,
    bigMatchOnly: false,
    needsPermit: true,
    minAuthorities: 25,
  },
  {
    id: 'mosaico-simples',
    kind: 'mosaico',
    name: 'Mosaico de cartolinas',
    description: 'Mil placas formando as cores e o escudo de fundo. Uma noite inteira de montagem.',
    cost: 1_500,
    materials: { cartolina: 1 },
    minMembers: 300,
    minRank: 'setor',
    festaGain: 6,
    respectGain: 2,
    imageGain: 3,
    failChance: 0.18,
    bigMatchOnly: false,
    needsPermit: true,
    minAuthorities: 30,
  },
  {
    id: 'bandeirao-subida',
    kind: 'bandeirao',
    name: 'Subida do bandeirão',
    description: 'O bandeirão cobre o setor no apito inicial. Se o vento ajudar, vira foto de capa.',
    cost: 2_000,
    materials: { bandeirao: 1 },
    minMembers: 700,
    minRank: 'organizada',
    festaGain: 8,
    respectGain: 3,
    imageGain: 3,
    failChance: 0.15,
    bigMatchOnly: false,
    needsPermit: true,
    minAuthorities: 35,
  },
  {
    id: 'mosaico-estadio',
    kind: 'mosaico',
    name: 'Mosaico em três setores',
    description: 'Combinado com as outras torcidas do clube: frase gigante de ponta a ponta.',
    cost: 9_000,
    materials: { cartolina: 4, baloes: 1 },
    minMembers: 2500,
    minRank: 'estadual',
    requiresWing: 'mosaico',
    festaGain: 12,
    respectGain: 4,
    imageGain: 6,
    failChance: 0.22,
    bigMatchOnly: true,
    needsPermit: true,
    minAuthorities: 45,
  },
  {
    id: 'coreografia-3d',
    kind: 'coreografia',
    name: 'Coreografia 3D',
    description: 'Painel em relevo subindo sobre o mosaico, com a bateria marcando o tempo. Festa de final.',
    cost: 30_000,
    materials: { 'mosaico-3d': 1, cartolina: 3, bandeirao: 1 },
    minMembers: 6000,
    minRank: 'nacional',
    requiresWing: 'mosaico',
    festaGain: 20,
    respectGain: 6,
    imageGain: 10,
    failChance: 0.25,
    bigMatchOnly: true,
    needsPermit: true,
    minAuthorities: 55,
  },
]

const FESTA_BY_ID = new Map(ULTRAS_FESTAS.map((f) => [f.id, f]))

export const getUltrasFesta = (id: string): UltrasFestaDef | undefined => FESTA_BY_ID.get(id)

/**
 * Nota da festa (0–10) a partir do ganho, da visibilidade do setor e do resultado.
 * `visibility` vem do tipo de setor; `success` diz se a festa saiu como planejado.
 */
export const festaScore = (festa: UltrasFestaDef, visibility: number, success: boolean, bigMatch: boolean): number => {
  const raw = (festa.festaGain / 20) * 7 + visibility * 2.5 + (bigMatch ? 0.5 : 0)
  const score = success ? raw : raw * 0.35
  return Math.round(Math.max(0, Math.min(10, score)) * 10) / 10
}

/** Cantos autorais da organizada (letras inventadas, sem ofensa e sem copiar torcida real). */
export const ULTRAS_CHANTS: UltrasChantDef[] = [
  { id: 'vamos-time', name: 'Vamos, time', lyric: 'Vamos, time, que hoje a gente não vai parar, a arquibancada inteira veio te empurrar!', festaBonus: 0.5, rehearsalWeeks: 1 },
  { id: 'de-pe', name: 'Noventa de pé', lyric: 'Ninguém senta, ninguém cala, noventa minutos de pé, é a nossa sala!', festaBonus: 0.8, rehearsalWeeks: 2 },
  { id: 'estrada', name: 'Canto da estrada', lyric: 'Mil quilômetros de estrada, o pneu pode furar, mas no apito inicial a gente vai estar lá!', festaBonus: 1, rehearsalWeeks: 2 },
  { id: 'chuva', name: 'Debaixo de chuva', lyric: 'Pode chover, pode trovejar, a bandeira molhada não vai abaixar!', festaBonus: 1, rehearsalWeeks: 3 },
  { id: 'geracoes', name: 'Do avô ao neto', lyric: 'Meu avô me trouxe, eu trago o meu guri, essa paixão não termina aqui!', festaBonus: 1.2, rehearsalWeeks: 3 },
  { id: 'virada', name: 'Hino da virada', lyric: 'Tá perdendo? Não faz mal! A gente canta mais alto até o apito final!', festaBonus: 1.5, rehearsalWeeks: 4 },
  { id: 'subida', name: 'Canto do acesso', lyric: 'Da lama ao asfalto, de divisão em divisão, a gente sobe junto com o coração!', festaBonus: 1.5, rehearsalWeeks: 4 },
  { id: 'continental', name: 'Hino continental', lyric: 'Atravessa a fronteira, outra língua, outro país, onde a camisa joga a gente é feliz!', festaBonus: 2, rehearsalWeeks: 5 },
]

export const getUltrasChant = (id: string): UltrasChantDef | undefined => ULTRAS_CHANTS.find((c) => c.id === id)
