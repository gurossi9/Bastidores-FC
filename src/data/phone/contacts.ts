import type { PhoneEffect, PhoneMode } from '../../types/phone'

export interface PhoneContactDef {
  id: string
  mode: PhoneMode
  name: string
  role: string
  initials: string
  color: string
  /** O que a ligação faz, em uma frase. */
  pitch: string
  /** Texto do botão. */
  action: string
  cooldownSeconds: number
  /** Custo e efeito aplicados à ligação (valores relativos ao saldo, ver `resolveContactEffect`). */
  costPct: number
  costMin: number
  costMax: number
  /** Em qual saldo o custo é cobrado. */
  pays: 'cleanCash' | 'dirtyCash' | 'vault' | 'personal'
  effect: PhoneEffect
  result: string
  /** Efeito extra: achar um talento (olheiro). */
  scout?: boolean
}

export const PHONE_CONTACTS: PhoneContactDef[] = [
  // ——— Empresário ———
  {
    id: 'ag-advogado',
    mode: 'agent',
    name: 'Dr. Mendes',
    role: 'Advogado desportivo',
    initials: 'DM',
    color: '#3b82f6',
    pitch: 'Reduz o risco de PF com uma "consultoria preventiva" de honorários salgados.',
    action: 'Acionar o doutor',
    cooldownSeconds: 150,
    costPct: 0.06,
    costMin: 800,
    costMax: 400000,
    pays: 'cleanCash',
    effect: { risk: -16 },
    result: 'Dr. Mendes reorganizou a papelada e mandou "esquecer" três e-mails. O risco com a PF caiu.',
  },
  {
    id: 'ag-setorista',
    mode: 'agent',
    name: 'Marcão Setorista',
    role: 'Jornalista setorista',
    initials: 'MS',
    color: '#f59e0b',
    pitch: 'Uma notinha amiga: sobe o prestígio da agência e acalma a imprensa.',
    action: 'Pedir uma nota amiga',
    cooldownSeconds: 120,
    costPct: 0.04,
    costMin: 500,
    costMax: 250000,
    pays: 'cleanCash',
    effect: { prestige: 14, risk: -4 },
    result: 'A notinha saiu na coluna das 7h, "segundo apuração exclusiva". Ninguém perguntou quem pagou o café.',
  },
  {
    id: 'ag-olheiro',
    mode: 'agent',
    name: 'Tio Beto Olheiro',
    role: 'Olheiro de várzea',
    initials: 'TB',
    color: '#10b981',
    pitch: 'Manda um vídeo de um garoto promissor: um novo talento entra na sua lista de observação.',
    action: 'Pedir um talento',
    cooldownSeconds: 180,
    costPct: 0.03,
    costMin: 400,
    costMax: 150000,
    pays: 'cleanCash',
    effect: { energy: -4 },
    result: 'Tio Beto jura que "esse aqui é diferente". O vídeo é tremido, mas o garoto parece bom de bola.',
    scout: true,
  },
  {
    id: 'ag-parceiro',
    mode: 'agent',
    name: 'Russo Parceiro',
    role: 'Empresário parceiro',
    initials: 'RP',
    color: '#a855f7',
    pitch: 'Troca de favores nos bastidores: entra um dinheiro por fora, mas o risco sobe.',
    action: 'Trocar favores',
    cooldownSeconds: 200,
    costPct: 0,
    costMin: 0,
    costMax: 0,
    pays: 'cleanCash',
    effect: { dirtyCash: 0.08, risk: 7 },
    result: 'Russo mandou um malote "de agradecimento". Dinheiro por fora entrou; o olho da PF também.',
  },
  // ——— Cartola ———
  {
    id: 'pr-advogado',
    mode: 'president',
    name: 'Dr. Mendes',
    role: 'Advogado do clube',
    initials: 'DM',
    color: '#3b82f6',
    pitch: 'Reduz a investigação da PF com pareceres "técnicos" e um sumiço estratégico de planilhas.',
    action: 'Acionar o doutor',
    cooldownSeconds: 150,
    costPct: 0.04,
    costMin: 3000,
    costMax: 4000000,
    pays: 'personal',
    effect: { investigation: -12 },
    result: 'O parecer saiu em 40 páginas e ninguém leu. A investigação perdeu fôlego.',
  },
  {
    id: 'pr-setorista',
    mode: 'president',
    name: 'Marcão Setorista',
    role: 'Jornalista setorista',
    initials: 'MS',
    color: '#f59e0b',
    pitch: 'Uma matéria simpática ao presidente reduz a pressão da mídia.',
    action: 'Pedir matéria simpática',
    cooldownSeconds: 120,
    costPct: 0.03,
    costMin: 2000,
    costMax: 2000000,
    pays: 'personal',
    effect: { pressure: -14, approval: 2 },
    result: 'Saiu um perfil do presidente como "gestor moderno". A redação ainda pediu um camarote.',
  },
  {
    id: 'pr-olheiro',
    mode: 'president',
    name: 'Tio Beto Olheiro',
    role: 'Olheiro do clube',
    initials: 'TB',
    color: '#10b981',
    pitch: 'Indica um jogador que está no radar e movimenta o mercado.',
    action: 'Pedir um reforço',
    cooldownSeconds: 180,
    costPct: 0.01,
    costMin: 2000,
    costMax: 600000,
    pays: 'vault',
    effect: { politicalEnergy: -3 },
    result: 'Tio Beto passou o contato de um atleta que está no radar. Confira o mercado.',
    scout: true,
  },
  {
    id: 'pr-torcida',
    mode: 'president',
    name: 'Seu Dida',
    role: 'Líder da torcida',
    initials: 'SD',
    color: '#ef4444',
    pitch: 'Um café com a arquibancada eleva a aprovação e levanta o astral do elenco.',
    action: 'Tomar um café',
    cooldownSeconds: 140,
    costPct: 0.02,
    costMin: 1500,
    costMax: 1500000,
    pays: 'vault',
    effect: { approval: 5, teamMorale: 3, pressure: 3 },
    result: 'Seu Dida prometeu "apoio incondicional até o primeiro empate". A faixa saiu mais simpática.',
  },
  {
    id: 'pr-conselheiro',
    mode: 'president',
    name: 'Conselheiro Aguiar',
    role: 'Conselheiro vitalício',
    initials: 'CA',
    color: '#a855f7',
    pitch: 'Um jantar com o conselho devolve energia política.',
    action: 'Marcar jantar',
    cooldownSeconds: 160,
    costPct: 0.03,
    costMin: 2500,
    costMax: 2500000,
    pays: 'personal',
    effect: { politicalEnergy: 12, approval: 1 },
    result: 'Aguiar garantiu três votos "em consciência". A conta do jantar veio com sobremesa.',
  },
]

export const contactsFor = (mode: PhoneMode): PhoneContactDef[] => PHONE_CONTACTS.filter((c) => c.mode === mode)
export const getContact = (id: string): PhoneContactDef | undefined => PHONE_CONTACTS.find((c) => c.id === id)
