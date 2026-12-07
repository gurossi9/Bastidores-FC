import type { ItemCategory, ItemDef } from '../../types/agent'

export const ITEM_CATEGORY_LABELS: Record<ItemCategory, string> = {
  consumivel: 'Combustível',
  relogio: 'Relógios',
  carro: 'Carros',
  imovel: 'Imóveis',
  aviao: 'Aviação',
}

export const ITEMS: ItemDef[] = [
  { id: 'cafe', name: 'Café expresso duplo', description: 'O combustível de toda jogada.', category: 'consumivel', minRank: 0, price: 25, bonuses: {}, energy: 15, maxEnergyBonus: 0 },
  { id: 'energetico', name: 'Energético de 473 ml', description: 'Taquicardia opcional.', category: 'consumivel', minRank: 0, price: 90, bonuses: {}, energy: 35, maxEnergyBonus: 0 },
  { id: 'spa', name: 'Dia de spa no hotel cinco estrelas', description: 'Recarrega tudo, inclusive o ego.', category: 'consumivel', minRank: 2, price: 6000, bonuses: {}, energy: 100, maxEnergyBonus: 0 },

  { id: 'relogio-grife', name: 'Relógio de grife', description: 'Brilha na foto da assinatura.', category: 'relogio', minRank: 0, price: 9000, bonuses: { labia: 1 }, energy: 0, maxEnergyBonus: 0 },
  { id: 'rolex', name: 'Rolex Submariner', description: 'Dirigente respeita quem tem pulso pesado.', category: 'relogio', minRank: 2, price: 120000, bonuses: { labia: 2, frieza: 1 }, energy: 0, maxEnergyBonus: 0 },
  { id: 'patek', name: 'Patek Philippe cravejado', description: 'Fecha negócio só de aparecer.', category: 'relogio', minRank: 4, price: 2800000, bonuses: { labia: 4, contatos: 2 }, energy: 0, maxEnergyBonus: 0 },

  { id: 'golf', name: 'Golf GTI rebaixado', description: 'O carro oficial do empresário em ascensão.', category: 'carro', minRank: 0, price: 45000, bonuses: { contatos: 1, labia: 1 }, energy: 0, maxEnergyBonus: 5 },
  { id: 'bmw', name: 'BMW M3 blindada', description: 'Chegar no CT com estilo e segurança.', category: 'carro', minRank: 2, price: 520000, bonuses: { contatos: 2, labia: 2 }, energy: 0, maxEnergyBonus: 5 },
  { id: 'lambo', name: 'Lamborghini Urus', description: 'A foto no Instagram vale mais que o carro.', category: 'carro', minRank: 3, price: 3800000, bonuses: { labia: 3, contatos: 3 }, energy: 0, maxEnergyBonus: 10 },

  { id: 'cobertura', name: 'Cobertura na Barra', description: 'Churrasco com vista para o mar e para os negócios.', category: 'imovel', minRank: 2, price: 2600000, bonuses: { contatos: 3, frieza: 2 }, energy: 0, maxEnergyBonus: 10 },
  { id: 'mansao-portugal', name: 'Mansão em Cascais', description: 'Base europeia para a janela de verão.', category: 'imovel', minRank: 4, price: 18000000, bonuses: { contatos: 5, frieza: 3 }, energy: 0, maxEnergyBonus: 15 },

  { id: 'helicoptero', name: 'Helicóptero executivo', description: 'Pule o trânsito de São Paulo e chegue antes dos rivais.', category: 'aviao', minRank: 3, price: 9000000, bonuses: { contatos: 4, olhoClinico: 2 }, energy: 0, maxEnergyBonus: 15 },
  { id: 'jatinho', name: 'Jatinho particular', description: 'Almoço em Lisboa, jantar em Madri, contrato assinado no ar.', category: 'aviao', minRank: 4, price: 45000000, bonuses: { contatos: 6, labia: 4, olhoClinico: 3 }, energy: 0, maxEnergyBonus: 25 },
]

export const getItem = (id: string): ItemDef | undefined => ITEMS.find((i) => i.id === id)
