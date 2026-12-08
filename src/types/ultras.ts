/**
 * Modo 4 — Rei da Arquibancada (Gestão de Torcida Organizada).
 *
 * O líder e a torcida organizada são sempre fictícios (criados pelo jogador ou gerados pelo jogo).
 * O clube apoiado, o estádio, a capacidade, a cidade e os clássicos vêm do banco de clubes reais,
 * mas só como cenário esportivo: tabela, jogos, setores, caravanas e festa na arquibancada.
 * Briga, violência e crime aparecem apenas como risco evitado ou punido, sempre com personagens
 * e torcidas inventados, nunca citando torcida, clube, dirigente ou pessoa real.
 */

// ─── Patamares da torcida ───────────────────────────────────────────────────

/** Tamanho e peso da organizada, do bonde de bairro à lenda nacional. */
export type UltrasRankId = 'bonde' | 'setor' | 'organizada' | 'estadual' | 'nacional' | 'lenda'

export interface UltrasRankDef {
  id: UltrasRankId
  /** 0 = bonde … 5 = lenda. */
  index: number
  name: string
  description: string
  /** Membros cadastrados para chegar ao patamar. */
  minMembers: number
  /** Respeito mínimo para chegar ao patamar. */
  minRespect: number
  /** Mensalidade média por sócio da organizada (R$/mês). */
  monthlyFee: number
  /** Máximo de alas ativas ao mesmo tempo. */
  maxWings: number
  /** Máximo de ações por semana (agenda). */
  actionsPerWeek: number
  next: UltrasRankId | null
}

// ─── Perfil do líder e da torcida ──────────────────────────────────────────

export type UltrasLeaderStyle = 'carismatico' | 'organizador' | 'politico' | 'festeiro' | 'raiz'

export interface UltrasLeaderStyleDef {
  id: UltrasLeaderStyle
  name: string
  description: string
  perk: string
  drawback: string
  statusBonus: Partial<UltrasStatus>
  /** Multiplicador da arrecadação semanal. */
  incomeFactor: number
  /** Multiplicador do ganho de membros. */
  recruitFactor: number
  /** Multiplicador do calor (fiscalização) ganho em ações arriscadas. */
  heatFactor: number
}

export type UltrasOriginId = 'bairro' | 'faculdade' | 'familia' | 'dissidencia-pacifica' | 'interior'

/** Como a organizada nasceu (história de fundação). */
export interface UltrasOriginDef {
  id: UltrasOriginId
  name: string
  description: string
  perk: string
  drawback: string
  startingMembers: number
  startingCash: number
  statusBonus: Partial<UltrasStatus>
  /** Ala que já começa ativa. */
  startingWing: UltrasWingId
}

export interface UltrasLeaderProfile {
  /** Nome do líder (sempre fictício, passa por sanitizeText). */
  name: string
  /** Apelido na arquibancada. */
  nickname: string
  age: number
  style: UltrasLeaderStyle
  startedAt: number
}

/** Identidade da organizada (nome fictício). */
export interface UltrasGroupIdentity {
  /** Nome escolhido (fictício; passa por sanitizeText). */
  name: string
  /** Sigla de 2 a 5 letras. */
  short: string
  motto: string
  /** Id do clube real apoiado (`REAL_CLUBS`). */
  clubId: string
  originId: UltrasOriginId
  /** Cores da faixa principal (por padrão, as do clube). */
  primary: string
  secondary: string
  mascotId: string
  foundedSeason: number
}

export interface UltrasMascotDef {
  id: string
  name: string
  /** Ícone Lucide usado na UI. */
  icon: string
  description: string
}

/** Medidores da organizada (0 a 100). */
export interface UltrasStatus {
  /** Fôlego do líder e da diretoria da organizada na semana. */
  energia: number
  /** Peso da torcida entre as organizadas e no estádio. */
  respeito: number
  /** Fama da festa: mosaicos, bandeirões, cantos e bateria. */
  festa: number
  /** Cadastro, estatuto, contas em dia e logística. */
  organizacao: number
  /** União interna (alas brigadas racham a torcida). */
  unidade: number
  /** Relação com a diretoria do clube (ingressos, sala, material). */
  relacaoDiretoria: number
  /** Relação com PM, Ministério Público e federação (liberação de material e caravanas). */
  relacaoAutoridades: number
  /** Imagem na imprensa e com o torcedor comum. */
  imagemPublica: number
  /**
   * Fiscalização sobre a torcida. Sobe com confusão, pirotecnia e irregularidade;
   * acima de 40/60/80/100 vem advertência, proibição de material, suspensão e banimento.
   */
  calor: number
}

export type UltrasStatusKey = keyof UltrasStatus

// ─── Alas ───────────────────────────────────────────────────────────────────

export type UltrasWingId =
  | 'bateria'
  | 'bandeiras'
  | 'mosaico'
  | 'caravanas'
  | 'social'
  | 'juventude'
  | 'comunicacao'
  | 'feminina'
  | 'financeiro'

export interface UltrasWingDef {
  id: UltrasWingId
  name: string
  description: string
  /** Custo para fundar a ala (R$). */
  foundCost: number
  /** Custo para subir cada nível (× nível atual). */
  upgradeCost: number
  maxLevel: number
  /** Membros mínimos para fundar. */
  minMembers: number
  /** Bônus por nível nos medidores (aplicado uma vez por semana, já dividido no engine). */
  weeklyBonusPerLevel: Partial<UltrasStatus>
  /** Bônus por nível na arrecadação semanal (R$). */
  incomePerLevel: number
  /** Bônus por nível no recrutamento (membros/semana). */
  recruitPerLevel: number
  /** Ações que a ala libera. */
  unlocksActions: string[]
}

export interface UltrasWingState {
  id: UltrasWingId
  level: number
  /** Coordenador fictício da ala. */
  leaderName: string
  /** Satisfação da ala (0–100). Abaixo de 25 a ala ameaça rachar. */
  mood: number
}

// ─── Setores do estádio ─────────────────────────────────────────────────────

export type UltrasSectorTypeId = 'visitante' | 'cadeira' | 'lateral' | 'popular' | 'atras-do-gol' | 'central-popular'

/** Tipo genérico de setor (os nomes reais de cada estádio não entram: o jogo usa a geometria). */
export interface UltrasSectorTypeDef {
  id: UltrasSectorTypeId
  name: string
  description: string
  /** Fatia da capacidade do estádio. */
  capacityShare: number
  /** Preço do ingresso como fração do preço médio. */
  ticketFactor: number
  /** Visibilidade da festa na TV (0..1). */
  visibility: number
  /** Ganho de festa por jogo em casa (antes dos materiais). */
  festaPerMatch: number
  minRespect: number
  minMembers: number
  /** Relação com a diretoria exigida para negociar o setor. */
  minDiretoria: number
  /** Ordem de prestígio (0 = pior). */
  rank: number
}

/** Setor calculado para um estádio real. */
export interface UltrasStadiumSector {
  id: string
  typeId: UltrasSectorTypeId
  /** "Norte", "Sul", "Leste", "Oeste" ou "Visitantes". */
  label: string
  name: string
  capacity: number
}

export interface UltrasStadium {
  clubId: string
  name: string
  city: string
  capacity: number
  sectors: UltrasStadiumSector[]
}

// ─── Caravanas ──────────────────────────────────────────────────────────────

export type UltrasTransportId = 'vans' | 'onibus-fretado' | 'comboio' | 'aviao-fretado' | 'voo-comercial'

export interface UltrasTransportDef {
  id: UltrasTransportId
  name: string
  description: string
  /** Lugares por unidade (van, ônibus...). */
  seatsPerUnit: number
  /** Custo fixo por unidade (R$). */
  costPerUnit: number
  /** Custo por km por unidade (R$). */
  costPerKm: number
  /** Velocidade média (km/h) para estimar horas de viagem. */
  speedKmh: number
  maxDistanceKm: number
  minDistanceKm: number
  /** Risco base de imprevisto na estrada (0..1), reduzido por organização e escolta. */
  incidentRisk: number
  minRank: UltrasRankId
}

/** Viagem planejada para um jogo fora de casa. */
export interface UltrasCaravanPlan {
  destinationClubId: string
  destinationCity: string
  distanceKm: number
  transportId: UltrasTransportId
  travelers: number
  units: number
  /** Custo total (R$). */
  cost: number
  /** Valor cobrado por viajante (R$) para empatar com o custo. */
  pricePerTraveler: number
  hours: number
  /** Respeito ganho se a caravana chegar inteira. */
  respectGain: number
  incidentChance: number
  isDerby: boolean
  derbyName: string | null
}

// ─── Festa, materiais e cantos ──────────────────────────────────────────────

export type UltrasMaterialCategory = 'bandeira' | 'faixa' | 'instrumento' | 'mosaico' | 'vestuario' | 'efeito'

export interface UltrasMaterialDef {
  id: string
  name: string
  category: UltrasMaterialCategory
  description: string
  cost: number
  /** Jogos até desgastar (0 = consumível de um uso). */
  durability: number
  /** Ganho de festa por jogo usado. */
  festaBonus: number
  /** Item proibido/regulado: sobe o calor quando usado sem autorização. */
  restricted: boolean
  heatIfUsed: number
  minRank: UltrasRankId
  /** Ala necessária para usar (ex.: instrumentos exigem a bateria). */
  requiresWing?: UltrasWingId
}

export interface UltrasMaterialStock {
  materialId: string
  quantity: number
  /** Usos restantes do item mais gasto (para materiais duráveis). */
  usesLeft: number
}

export type UltrasFestaKind = 'bandeirao' | 'mosaico' | 'bateria' | 'chuva-papel' | 'coreografia' | 'faixaco' | 'recepcao'

export interface UltrasFestaDef {
  id: string
  kind: UltrasFestaKind
  name: string
  description: string
  /** Custo de produção (R$). */
  cost: number
  /** Materiais consumidos/usados (id → quantidade). */
  materials: Record<string, number>
  /** Membros necessários para executar. */
  minMembers: number
  minRank: UltrasRankId
  requiresWing?: UltrasWingId
  /** Ganhos no jogo da festa. */
  festaGain: number
  respectGain: number
  imageGain: number
  /** Chance de falhar (vento, chuva, setor vazio), reduzida pela organização. */
  failChance: number
  /** Só vale a pena em clássico/decisão (ganho dobrado). */
  bigMatchOnly: boolean
  /** Precisa de autorização prévia (relação com autoridades mínima). */
  needsPermit: boolean
  minAuthorities: number
}

export interface UltrasChantDef {
  id: string
  name: string
  /** Trecho fictício e autoral (nunca ofensivo, nunca letra de torcida real). */
  lyric: string
  festaBonus: number
  /** Semanas de ensaio para pegar. */
  rehearsalWeeks: number
}

// ─── Ações semanais ─────────────────────────────────────────────────────────

export type UltrasActionCategory = 'festa' | 'politica' | 'social' | 'financas' | 'recrutamento' | 'regularizacao' | 'imprensa'

export interface UltrasActionDef {
  id: string
  name: string
  category: UltrasActionCategory
  description: string
  /** Energia gasta (negativo = recupera, como na folga). */
  energyCost: number
  /** Custo (positivo) em R$. */
  cashCost: number
  /** Receita imediata (R$), antes de multiplicadores. */
  cashGain: number
  effects: UltrasEffects
  /** Chance de dar errado (0..1) e o que acontece. */
  risk?: { chance: number; effects: UltrasEffects; text: string }
  minRank: UltrasRankId
  requiresWing?: UltrasWingId
  /** Semanas até repetir (0 = toda semana). */
  cooldownWeeks: number
  result: string
}

// ─── Rivalidades ────────────────────────────────────────────────────────────

/** Organizada rival (sempre fictícia) ligada a um clube real rival. */
export interface UltrasRivalGroup {
  id: string
  /** Clube real rival. */
  clubId: string
  name: string
  short: string
  /** 1 a 100: tamanho/peso da rival. */
  strength: number
  /** Nome do clássico (de `derbyName`) quando existir. */
  derbyName: string | null
  /** 0 a 100: tensão atual (eventos e jogos mexem). */
  tension: number
}

// ─── Calendário e jogos ─────────────────────────────────────────────────────

export interface UltrasFixture {
  id: string
  season: number
  week: number
  competition: string
  opponentClubId: string
  home: boolean
  isDerby: boolean
  derbyName: string | null
  /** Peso do jogo (1 normal, 2 decisão/clássico). */
  importance: 1 | 2
}

export interface UltrasMatchReport {
  id: string
  season: number
  week: number
  competition: string
  opponentClubId: string
  home: boolean
  goalsFor: number
  goalsAgainst: number
  attendance: number
  /** Membros da organizada presentes. */
  ourMembers: number
  festaId: string | null
  festaSuccess: boolean
  /** Nota da festa (0–10). */
  festaScore: number
  caravan: UltrasCaravanPlan | null
  derbyName: string | null
  highlight: string
}

// ─── Sanções e efeitos ──────────────────────────────────────────────────────

export type UltrasSanctionId = 'advertencia' | 'proibicao-material' | 'suspensao' | 'banimento'

export interface UltrasSanctionDef {
  id: UltrasSanctionId
  name: string
  description: string
  /** Calor a partir do qual a sanção cai. */
  heatThreshold: number
  /** Semanas de duração. */
  weeks: number
  blocksMaterials: boolean
  blocksStadium: boolean
  blocksCaravans: boolean
  /** Multa em R$ (paga pela organizada). */
  fine: number
}

export interface UltrasActiveSanction {
  id: UltrasSanctionId
  weeksLeft: number
  reason: string
}

export interface UltrasEffects {
  status?: Partial<UltrasStatus>
  cash?: number
  members?: number
  /** Materiais ganhos/perdidos (id → quantidade). */
  materials?: Record<string, number>
  /** Muda a tensão com a rival principal. */
  rivalTension?: number
  /** Humor de todas as alas. */
  wingMood?: number
  flag?: string
}

// ─── Eventos ────────────────────────────────────────────────────────────────

export type UltrasEventCategory =
  | 'arquibancada'
  | 'diretoria'
  | 'autoridades'
  | 'imprensa'
  | 'interna'
  | 'rival'
  | 'caravana'
  | 'financas'
  | 'comunidade'
  | 'time'

export interface UltrasEventCondition {
  minRank?: UltrasRankId
  maxRank?: UltrasRankId
  minMembers?: number
  minRespect?: number
  minHeat?: number
  maxHeat?: number
  maxUnity?: number
  minCash?: number
  styles?: UltrasLeaderStyle[]
  requiresWing?: UltrasWingId
  /** Só em semana com clássico marcado. */
  derbyWeek?: boolean
  /** Só em semana com jogo fora de casa. */
  awayWeek?: boolean
  requiresFlag?: string
  blockedByFlag?: string
}

export interface UltrasEventChoice {
  id: string
  label: string
  effects: UltrasEffects
  risk?: { chance: number; effects: UltrasEffects; text: string }
  cashCost?: number
  result: string
}

export interface UltrasEventDef {
  id: string
  category: UltrasEventCategory
  title: string
  text: string
  weight: number
  /** Semanas até poder repetir (0 = só uma vez). */
  cooldownWeeks: number
  condition: UltrasEventCondition
  choices: UltrasEventChoice[]
}

export interface UltrasEventInstance {
  eventId: string
  week: number
  season: number
}

// ─── Marcos, notícias e estado salvo ────────────────────────────────────────

export type UltrasMilestoneMetric =
  | 'members'
  | 'respeito'
  | 'festa'
  | 'rank'
  | 'caravans'
  | 'caravanKm'
  | 'festas'
  | 'derbyFestas'
  | 'seasons'
  | 'wings'
  | 'cleanSeasons'
  | 'socialActions'

export interface UltrasMilestoneDef {
  id: string
  name: string
  description: string
  metric: UltrasMilestoneMetric
  /** Valor alvo (para `rank`, o índice do patamar). */
  target: number
}

export interface UltrasNewsItem {
  id: string
  at: number
  season: number
  week: number
  tone: 'good' | 'bad' | 'neutral'
  text: string
}

export interface UltrasSeasonRecord {
  season: number
  clubId: string
  rank: UltrasRankId
  membersEnd: number
  homeMatches: number
  awayMatches: number
  caravans: number
  caravanKm: number
  festas: number
  bestFestaScore: number
  sanctions: number
  /** Campanha do time (texto curto: "Campeão da Série B", "12º na Série A"). */
  teamCampaign: string
}

export interface UltrasTotals {
  caravans: number
  caravanKm: number
  festas: number
  derbyFestas: number
  socialActions: number
  /** Temporadas inteiras sem nenhuma sanção. */
  cleanSeasons: number
}

/** Estado persistido do Modo 4 (store do Ciclo 24). */
export interface UltrasState {
  version: number
  leader: UltrasLeaderProfile | null
  group: UltrasGroupIdentity | null
  status: UltrasStatus
  cash: number
  members: number
  rank: UltrasRankId
  season: number
  week: number
  /** Semana absoluta (relógio para cooldowns). */
  totalWeeks: number
  /** Setor do estádio ocupado (id de `UltrasStadiumSector`). */
  sectorId: string | null
  wings: UltrasWingState[]
  materials: UltrasMaterialStock[]
  /** Cantos ensaiados (ids) e o que está em ensaio. */
  chants: string[]
  rehearsing: { chantId: string; weeksLeft: number } | null
  rivals: UltrasRivalGroup[]
  fixtures: UltrasFixture[]
  lastMatch: UltrasMatchReport | null
  /** Festa preparada para o próximo jogo. */
  plannedFestaId: string | null
  /** Caravana fechada para o próximo jogo fora. */
  plannedCaravan: UltrasCaravanPlan | null
  sanctions: UltrasActiveSanction[]
  currentSeason: UltrasSeasonRecord | null
  /** Pontos e jogos do clube apoiado na temporada atual (viram `teamCampaign` no fim do ano). */
  teamPoints: number
  teamGames: number
  history: UltrasSeasonRecord[]
  totals: UltrasTotals
  milestones: string[]
  flags: string[]
  eventCooldowns: Record<string, number>
  actionCooldowns: Record<string, number>
  pendingEvent: UltrasEventInstance | null
  /** Ações feitas na semana atual (`acao:<id>`, `festa:<id>`...). */
  weekDone: string[]
  news: UltrasNewsItem[]
  /** Liderança passada adiante (fim do modo). */
  retired: boolean
}
