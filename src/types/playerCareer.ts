/**
 * Modo 3 — Da Várzea ao Topo (Carreira de Jogador).
 *
 * O protagonista é sempre fictício (criado pelo jogador). Clubes e jogadores reais só entram
 * em mecânicas esportivas: peneiras, contratos, partidas, companheiros de elenco, transferências
 * e convocação. Escândalos, golpes e baladas que dão problema envolvem só personagens inventados.
 */
import type { Position } from './agent'
import type { AttributeKey, Personality, PlayerAttributes } from './football'
import type { RealClubDivision } from './clubs'

// ─── Patamares da carreira ──────────────────────────────────────────────────

/** Degraus da carreira, do terrão ao exterior. */
export type CareerTierId = 'varzea' | 'base' | 'serie-d' | 'serie-c' | 'serie-b' | 'serie-a' | 'sul-americano' | 'europa'

export interface CareerTier {
  id: CareerTierId
  /** 0 = várzea … 7 = Europa. Usado para comparar patamares. */
  index: number
  name: string
  short: string
  description: string
  /** Faixa de overall típica dos titulares do patamar. */
  overallRange: [min: number, max: number]
  /** Salário mensal em R$ (economia do jogo) para reserva → titular absoluto. */
  salaryRange: [min: number, max: number]
  /** Partidas na temporada para quem joga tudo. */
  matchesPerSeason: number
  /** Semanas da temporada (uma semana = um turno do modo). */
  weeksPerSeason: number
  /** Fama ganha por atuação boa (nota ≥ 7). */
  famePerGoodMatch: number
  /** Teto de fama que o patamar sozinho sustenta (passar disso exige subir). */
  fameCap: number
  /** Divisões do banco de clubes reais que compõem o patamar (vazio = clubes fictícios). */
  realDivisions: RealClubDivision[]
  /** Overall mínimo para chamar atenção do patamar seguinte. */
  scoutedAtOverall: number
  next: CareerTierId | null
}

// ─── Perfil e atributos ─────────────────────────────────────────────────────

export type CareerFoot = 'destro' | 'canhoto' | 'ambidestro'

/** Situação no elenco: define minutagem e salário. */
export type CareerRole = 'titular' | 'rodizio' | 'reserva' | 'promessa' | 'encostado'

export type CareerOriginId =
  | 'terrao-zona-leste'
  | 'comunidade-rio'
  | 'praia-nordeste'
  | 'interior-gaucho'
  | 'ribeirinho-amazonia'
  | 'cerrado-goiano'
  | 'escolinha-condominio'

export interface CareerOrigin {
  id: CareerOriginId
  name: string
  /** Região/cidade de onde o garoto vem (texto). */
  place: string
  /** UF usada para sugerir peneiras em clubes reais do estado. */
  state: string
  description: string
  /** Vantagem e desvantagem em uma linha cada. */
  perk: string
  drawback: string
  /** Bônus somados aos atributos iniciais. */
  attributeBonus: Partial<PlayerAttributes>
  /** Ajustes no status inicial. */
  statusBonus: Partial<CareerStatus>
  startingCash: number
  /** Personalidades mais comuns na origem (sorteio inicial sugerido). */
  personalities: Personality[]
  /** Times de várzea (fictícios) onde a carreira começa. */
  varzeaTeams: CareerVarzeaTeam[]
}

export interface CareerVarzeaTeam {
  id: string
  name: string
  /** Campo de terra, sintético ou society. */
  ground: string
  primary: string
  secondary: string
  /** 1 a 100: tradição na quebrada (atrai olheiro). */
  reputation: number
}

/** Medidores da vida do atleta (0 a 100). */
export interface CareerStatus {
  /** Gasta com treino, jogo, balada e marketing; volta com descanso. */
  energia: number
  /** Condição física: abaixo de 40 o risco de lesão dispara. */
  condicao: number
  moral: number
  /** Reconhecimento público: atrai patrocínio, convocação e propostas. */
  fama: number
  /** Profissionalismo: técnico e clubes olham para isso. */
  disciplina: number
  relacaoTecnico: number
  relacaoElenco: number
  relacaoTorcida: number
}

export type CareerStatusKey = keyof CareerStatus

export interface CareerProfile {
  /** Nome escolhido pelo jogador (sempre fictício, passa por sanitizeText). */
  name: string
  /** Nome de guerra na camisa. */
  nickname: string
  age: number
  position: Position
  foot: CareerFoot
  originId: CareerOriginId
  personality: Personality
  shirtNumber: number
  celebrationId: string | null
  startedAt: number
}

// ─── Clube, contrato e temporada ────────────────────────────────────────────

/** Referência de clube na carreira: real (id de `realClubs.ts`) ou fictício (várzea, base de bairro, Europa). */
export interface CareerClubRef {
  kind: 'real' | 'ficticio'
  /** Id do `REAL_CLUBS` quando `kind` = real; id do dado fictício caso contrário. */
  id: string
  name: string
  short: string
  tier: CareerTierId
  primary: string
  secondary: string
  /** País/região para exibição ("BRA", "Europa"...). */
  country: string
}

export interface CareerContract {
  club: CareerClubRef
  role: CareerRole
  /** Salário mensal em R$. */
  salary: number
  startSeason: number
  untilSeason: number
  releaseClause: number
  signingBonus: number
  /** Bônus por gol (ou por jogo sem sofrer gol, no caso do goleiro). */
  goalBonus: number
  /** % dos direitos de imagem com o atleta. */
  imageRights: number
  /** Empréstimo: volta para o clube dono ao fim do contrato. */
  loanFrom: CareerClubRef | null
}

export interface CareerSeasonStats {
  season: number
  clubId: string
  clubName: string
  tier: CareerTierId
  matches: number
  starts: number
  goals: number
  assists: number
  /** Jogos sem sofrer gol (goleiros e defensores). */
  cleanSheets: number
  /** Soma das notas para calcular a média (nota = soma / partidas). */
  ratingSum: number
  yellowCards: number
  redCards: number
  injuryWeeks: number
  trophies: string[]
}

export interface CareerInjury {
  id: string
  name: string
  weeksLeft: number
  /** 1 leve, 2 média, 3 grave. */
  severity: 1 | 2 | 3
}

/** Partida da semana já disputada (relatório resumido). */
export interface CareerMatchReport {
  id: string
  season: number
  week: number
  competition: string
  opponent: CareerClubRef
  home: boolean
  goalsFor: number
  goalsAgainst: number
  minutes: number
  rating: number
  goals: number
  assists: number
  derbyName: string | null
  highlight: string
}

// ─── Treino, agenda e vida pessoal ──────────────────────────────────────────

export type CareerTrainingFocus = 'tecnico' | 'fisico' | 'tatico' | 'mental' | 'recuperacao'

export interface CareerTrainingDef {
  id: string
  name: string
  description: string
  focus: CareerTrainingFocus
  /** Pesos dos atributos que sobem (soma ~1). */
  attributes: Partial<Record<AttributeKey, number>>
  /** Pontos de atributo distribuídos por sessão (antes de idade/potencial). */
  gain: number
  energyCost: number
  conditionDelta: number
  disciplineDelta: number
  moraleDelta: number
  /** Chance de lesão por sessão (0..1), multiplicada se a condição estiver baixa. */
  injuryRisk: number
  cashCost: number
  minTier: CareerTierId
}

/** O que cabe numa semana fora do treino coletivo. */
export type CareerAgendaKind = 'treino' | 'descanso' | 'balada' | 'redes' | 'familia' | 'estudo'

export interface CareerRestDef {
  id: string
  kind: Extract<CareerAgendaKind, 'descanso' | 'familia' | 'estudo'>
  name: string
  description: string
  effects: CareerEffects
  cashCost: number
}

export interface CareerNightOutDef {
  id: string
  name: string
  description: string
  cashCost: number
  energyCost: number
  fameGain: number
  moraleGain: number
  conditionLoss: number
  disciplineLoss: number
  /** Chance de virar notícia ruim (evento de balada com personagem fictício). */
  scandalChance: number
  minTier: CareerTierId
  minFame: number
}

export type CareerLifestyleCategory = 'familia' | 'casa' | 'carro' | 'estilo' | 'investimento' | 'estrutura'

export interface CareerLifestyleItemDef {
  id: string
  name: string
  category: CareerLifestyleCategory
  description: string
  price: number
  /** Custo mensal (manutenção, IPVA, funcionários). */
  monthlyUpkeep: number
  /** Renda mensal (só investimentos). */
  monthlyIncome: number
  fameBonus: number
  moraleBonus: number
  /** Bônus fixos enquanto possui o item (ex.: fisioterapeuta particular). */
  statusPerWeek: Partial<CareerStatus>
  minTier: CareerTierId
}

// ─── Marketing pessoal ──────────────────────────────────────────────────────

export interface CareerSponsorDef {
  id: string
  /** Marca fictícia. */
  brand: string
  segment: string
  description: string
  minFame: number
  minTier: CareerTierId
  /** R$ por mês. */
  monthly: number
  seasons: number
  fameBonus: number
  /** Exigência para manter (o contrato cai se não cumprir). */
  requirement: { kind: 'disciplina' | 'fama' | 'seguidores'; min: number }
  /** Marca de risco (casa de aposta fictícia etc.) derruba a disciplina percebida. */
  disciplinePenalty: number
}

export interface CareerSponsorship {
  sponsorId: string
  monthly: number
  untilSeason: number
}

export interface CareerSocialActionDef {
  id: string
  name: string
  description: string
  energyCost: number
  cashCost: number
  followersGain: number
  fameGain: number
  disciplineDelta: number
  /** Chance de dar ruim (cancelamento, print vazado) — só com personagens fictícios. */
  backlashChance: number
  minFollowers: number
}

export interface CareerCelebrationDef {
  id: string
  name: string
  description: string
  minFame: number
  fameBonus: number
  /** Algumas comemorações irritam a torcida rival e o árbitro. */
  provocative: boolean
}

// ─── Decisões, empresários, peneiras e convocação ───────────────────────────

export type CareerDecisionId =
  | 'renovar'
  | 'forcar-saida'
  | 'pedir-emprestimo'
  | 'aceitar-reserva'
  | 'testar-mercado'
  | 'jurar-amor'
  | 'trocar-empresario'
  | 'pendurar-chuteiras'

export interface CareerDecisionDef {
  id: CareerDecisionId
  name: string
  description: string
  requiresContract: boolean
  /** Idade mínima (aposentadoria). */
  minAge: number
  minTier: CareerTierId
  effects: CareerEffects
  /** Texto do que acontece depois. */
  outcome: string
}

/** Empresário do atleta (sempre fictício). */
export interface CareerAgentDef {
  id: string
  name: string
  agency: string
  pitch: string
  /** % sobre salário e luvas. */
  feePercent: number
  /** Melhora o número e o nível das propostas (0..1). */
  influence: number
  /** 0..100: chance de meter o atleta em enrascada (eventos fictícios). */
  shadiness: number
  minFame: number
  minTier: CareerTierId
}

/** Peneira em clube real (ou centro de formação fictício). */
export interface CareerTrialDef {
  id: string
  name: string
  description: string
  /** Patamar dos clubes reais que fazem a peneira. */
  divisions: RealClubDivision[]
  /** Overall mínimo para ter chance real. */
  minOverall: number
  /** Chance base de aprovação no overall mínimo (sobe com overall acima). */
  baseChance: number
  energyCost: number
  cashCost: number
  /** Só garotos até essa idade. */
  maxAge: number
}

export type NationalTeamLevel = 'sub-17' | 'sub-20' | 'sub-23' | 'principal'

export interface NationalTeamCallDef {
  level: NationalTeamLevel
  name: string
  maxAge: number
  minOverall: number
  minFame: number
  /** Nota média mínima na temporada. */
  minAvgRating: number
  /** Patamar mínimo do clube (seleção principal não convoca da várzea). */
  minTier: CareerTierId
  fameGain: number
  moraleGain: number
  tournaments: string[]
  /** Cachê por convocação (R$). */
  callUpFee: number
}

export interface CareerNationalTeam {
  level: NationalTeamLevel | null
  caps: number
  goals: number
  lastCallUpSeason: number | null
  tournaments: string[]
}

// ─── Eventos de vestiário e de vida ─────────────────────────────────────────

export type CareerEventCategory = 'vestiario' | 'vida' | 'familia' | 'imprensa' | 'redes' | 'balada' | 'mercado' | 'saude'

/** Efeito genérico aplicado pela engine (Ciclo 22). */
export interface CareerEffects {
  status?: Partial<CareerStatus>
  attributes?: Partial<PlayerAttributes>
  cash?: number
  followers?: number
  potential?: number
  injuryWeeks?: number
  /** Marca uma bandeira de história (ex.: "mae-casa-propria"). */
  flag?: string
}

export interface CareerEventCondition {
  minTier?: CareerTierId
  maxTier?: CareerTierId
  minAge?: number
  maxAge?: number
  minFame?: number
  maxDiscipline?: number
  minFollowers?: number
  personalities?: Personality[]
  requiresContract?: boolean
  /** Precisa (ou não pode) ter a bandeira. */
  requiresFlag?: string
  blockedByFlag?: string
}

export interface CareerEventChoice {
  id: string
  label: string
  /** Efeitos garantidos. */
  effects: CareerEffects
  /** Risco opcional: sorteado após os efeitos garantidos. */
  risk?: { chance: number; effects: CareerEffects; text: string }
  /** Exige dinheiro em caixa para escolher. */
  cashCost?: number
  result: string
}

export interface CareerEventDef {
  id: string
  category: CareerEventCategory
  title: string
  text: string
  weight: number
  /** Semanas até poder repetir (0 = só uma vez na carreira). */
  cooldownWeeks: number
  condition: CareerEventCondition
  choices: CareerEventChoice[]
}

export interface CareerEventInstance {
  eventId: string
  week: number
  season: number
}

// ─── Marcos e estado salvo ──────────────────────────────────────────────────

export type CareerMilestoneMetric =
  | 'goals'
  | 'matches'
  | 'tier'
  | 'fama'
  | 'cash'
  | 'followers'
  | 'national-caps'
  | 'national-level'
  | 'trophies'

export interface CareerMilestoneDef {
  id: string
  name: string
  description: string
  metric: CareerMilestoneMetric
  /** Valor alvo (para `tier`, o índice do patamar; para `national-level`, o índice do nível). */
  target: number
}

export interface CareerNewsItem {
  id: string
  at: number
  season: number
  week: number
  tone: 'good' | 'bad' | 'neutral'
  text: string
}

/** Proposta de clube recebida na janela. */
export interface CareerOffer {
  id: string
  club: CareerClubRef
  role: CareerRole
  salary: number
  seasons: number
  signingBonus: number
  /** Valor pago ao clube atual (0 = fim de contrato ou várzea). */
  transferFee: number
  loan: boolean
  expiresWeek: number
}

/** Estado persistido do Modo 3 (store do Ciclo 22). */
export interface PlayerCareerState {
  version: number
  profile: CareerProfile | null
  attributes: PlayerAttributes
  potential: number
  status: CareerStatus
  cash: number
  followers: number
  season: number
  week: number
  tier: CareerTierId
  /** Time da várzea enquanto não assina com clube. */
  varzeaTeamId: string | null
  contract: CareerContract | null
  agentId: string | null
  currentSeason: CareerSeasonStats | null
  history: CareerSeasonStats[]
  injury: CareerInjury | null
  sponsorships: CareerSponsorship[]
  ownedItems: string[]
  offers: CareerOffer[]
  nationalTeam: CareerNationalTeam
  milestones: string[]
  flags: string[]
  eventCooldowns: Record<string, number>
  pendingEvent: CareerEventInstance | null
  lastMatch: CareerMatchReport | null
  news: CareerNewsItem[]
  retired: boolean
  /** Semanas jogadas na carreira inteira (relógio absoluto para cooldowns). */
  totalWeeks: number
  /** Compromissos já feitos na semana atual (`treino:<id>`, `balada:<id>`, `redes:<id>`...). */
  weekDone: string[]
  /** Semana absoluta a partir da qual pode tentar outra peneira. */
  trialCooldownUntil: number
  /** Semana absoluta em que cada decisão de carreira volta a ficar disponível. */
  decisionCooldowns: Record<string, number>
}
