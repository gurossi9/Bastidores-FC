import type {
  CareerAgentDef,
  CareerDecisionDef,
  CareerMilestoneDef,
  NationalTeamCallDef,
  NationalTeamLevel,
} from '../../types/playerCareer'

/** Decisões de carreira que o jogador toma fora da janela de propostas. */
export const CAREER_DECISIONS: CareerDecisionDef[] = [
  {
    id: 'renovar',
    name: 'Renovar contrato',
    description: 'Senta com a diretoria antes da janela e garante mais tempo de clube.',
    requiresContract: true,
    minAge: 0,
    minTier: 'base',
    effects: { status: { relacaoTecnico: 4, relacaoTorcida: 5, moral: 4 } },
    outcome: 'Contrato renovado. A diretoria posta a foto da assinatura e a torcida aprova.',
  },
  {
    id: 'forcar-saida',
    name: 'Forçar a saída',
    description: 'Falta ao treino, vaza o interesse de outro clube e espera a diretoria ceder.',
    requiresContract: true,
    minAge: 0,
    minTier: 'serie-d',
    effects: { status: { relacaoTecnico: -15, relacaoTorcida: -20, relacaoElenco: -8, disciplina: -10 } },
    outcome: 'O clube abre negociação com quem pagar a multa, mas a torcida não vai esquecer.',
  },
  {
    id: 'pedir-emprestimo',
    name: 'Pedir empréstimo',
    description: 'Sem minutos no elenco, pede para rodar num clube menor e voltar valorizado.',
    requiresContract: true,
    minAge: 0,
    minTier: 'base',
    effects: { status: { moral: 3, relacaoTecnico: 2 } },
    outcome: 'O clube libera o empréstimo até o fim da temporada, sem opção de compra.',
  },
  {
    id: 'aceitar-reserva',
    name: 'Aceitar a reserva calado',
    description: 'Treina forte, não reclama e espera a chance aparecer.',
    requiresContract: true,
    minAge: 0,
    minTier: 'base',
    effects: { status: { disciplina: 6, relacaoTecnico: 6, moral: -5 } },
    outcome: 'O técnico elogia em coletiva: "é um profissional exemplar".',
  },
  {
    id: 'testar-mercado',
    name: 'Mandar o empresário testar o mercado',
    description: 'Seu empresário liga para meio país. Propostas chegam, a diretoria fica sabendo.',
    requiresContract: false,
    minAge: 0,
    minTier: 'varzea',
    effects: { status: { relacaoTecnico: -3 } },
    outcome: 'O telefone não para: novas propostas devem chegar na próxima janela.',
  },
  {
    id: 'jurar-amor',
    name: 'Jurar amor ao clube',
    description: 'Beija o escudo, promete ficar e vira ídolo (até a próxima proposta).',
    requiresContract: true,
    minAge: 0,
    minTier: 'serie-d',
    effects: { status: { relacaoTorcida: 12, fama: 2, moral: 3 } },
    outcome: 'A torcida canta seu nome; uma saída nos próximos meses vai doer em dobro.',
  },
  {
    id: 'trocar-empresario',
    name: 'Trocar de empresário',
    description: 'Rompe com quem cuida da carreira e procura outro escritório.',
    requiresContract: false,
    minAge: 0,
    minTier: 'varzea',
    effects: { status: { moral: -2 } },
    outcome: 'Fim da parceria. A multa contratual sai do seu bolso.',
  },
  {
    id: 'pendurar-chuteiras',
    name: 'Pendurar as chuteiras',
    description: 'Jogo de despedida, faixa na arquibancada e o fim da carreira.',
    requiresContract: false,
    minAge: 33,
    minTier: 'varzea',
    effects: { status: { moral: 10 } },
    outcome: 'Carreira encerrada. O resumo fica guardado no histórico de saves.',
  },
]

export const getCareerDecision = (id: string): CareerDecisionDef | undefined => CAREER_DECISIONS.find((d) => d.id === id)

/**
 * Empresários do atleta: personagens fictícios. O mais "malandro" traz mais propostas,
 * mas puxa eventos de enrascada (sempre com intermediários inventados).
 */
export const CAREER_AGENTS: CareerAgentDef[] = [
  {
    id: 'tio-do-bairro',
    name: 'Tio Nenê',
    agency: 'Nenê Assessoria (de boca)',
    pitch: '"Te conheço desde que era desse tamanho. Comissão é só um churrasco."',
    feePercent: 3,
    influence: 0.05,
    shadiness: 5,
    minFame: 0,
    minTier: 'varzea',
  },
  {
    id: 'rubao-pastinha',
    name: 'Rubão Pastinha',
    agency: 'RP Sports Management',
    pitch: '"Tenho contato em todo clube do Nordeste. Assina aqui e deixa comigo."',
    feePercent: 12,
    influence: 0.2,
    shadiness: 55,
    minFame: 5,
    minTier: 'varzea',
  },
  {
    id: 'dra-celina',
    name: 'Dra. Celina Prado',
    agency: 'Prado Advocacia Desportiva',
    pitch: '"Contrato lido linha por linha, cláusula de imagem e plano de carreira de dez anos."',
    feePercent: 8,
    influence: 0.25,
    shadiness: 0,
    minFame: 15,
    minTier: 'base',
  },
  {
    id: 'grupo-horizonte',
    name: 'Marcelo Horizonte',
    agency: 'Horizonte Global Players',
    pitch: '"Tenho três atletas na Seleção e um voo marcado para Lisboa na semana que vem."',
    feePercent: 10,
    influence: 0.45,
    shadiness: 25,
    minFame: 40,
    minTier: 'serie-b',
  },
  {
    id: 'superagente-ficticio',
    name: 'Viktor Lanz',
    agency: 'Lanz International',
    pitch: '"Eu não vendo jogadores. Eu construo marcas globais."',
    feePercent: 15,
    influence: 0.7,
    shadiness: 35,
    minFame: 65,
    minTier: 'serie-a',
  },
]

export const getCareerAgent = (id: string | null | undefined): CareerAgentDef | undefined =>
  id ? CAREER_AGENTS.find((a) => a.id === id) : undefined

/**
 * Seleção Brasileira: convocação por critério esportivo (idade, overall, fama, nota média).
 * A comissão técnica é sempre genérica ("o técnico da Seleção"), sem nomes reais.
 */
export const NATIONAL_TEAM_CALLS: NationalTeamCallDef[] = [
  {
    level: 'sub-17',
    name: 'Seleção Sub-17',
    maxAge: 17,
    minOverall: 50,
    minFame: 8,
    minAvgRating: 6.6,
    minTier: 'base',
    fameGain: 6,
    moraleGain: 10,
    tournaments: ['Sul-Americano Sub-17', 'Copa do Mundo Sub-17'],
    callUpFee: 1500,
  },
  {
    level: 'sub-20',
    name: 'Seleção Sub-20',
    maxAge: 20,
    minOverall: 58,
    minFame: 18,
    minAvgRating: 6.7,
    minTier: 'base',
    fameGain: 8,
    moraleGain: 10,
    tournaments: ['Sul-Americano Sub-20', 'Copa do Mundo Sub-20'],
    callUpFee: 4000,
  },
  {
    level: 'sub-23',
    name: 'Seleção Olímpica',
    maxAge: 23,
    minOverall: 66,
    minFame: 35,
    minAvgRating: 6.8,
    minTier: 'serie-b',
    fameGain: 10,
    moraleGain: 12,
    tournaments: ['Pré-Olímpico', 'Jogos Olímpicos'],
    callUpFee: 15000,
  },
  {
    level: 'principal',
    name: 'Seleção Brasileira',
    maxAge: 40,
    minOverall: 76,
    minFame: 60,
    minAvgRating: 7,
    minTier: 'serie-a',
    fameGain: 15,
    moraleGain: 15,
    tournaments: ['Eliminatórias', 'Copa América', 'Copa do Mundo'],
    callUpFee: 60000,
  },
]

export const NATIONAL_TEAM_ORDER: NationalTeamLevel[] = ['sub-17', 'sub-20', 'sub-23', 'principal']

export const getNationalTeamCall = (level: NationalTeamLevel): NationalTeamCallDef => {
  const call = NATIONAL_TEAM_CALLS.find((c) => c.level === level)
  if (!call) throw new Error(`Nível de seleção desconhecido: ${level}`)
  return call
}

/** Marcos da carreira (viram conquistas do modo no Ciclo 22). */
export const CAREER_MILESTONES: CareerMilestoneDef[] = [
  { id: 'primeiro-gol', name: 'Primeiro grito de gol', description: 'Marque o primeiro gol da carreira.', metric: 'goals', target: 1 },
  { id: 'cinquenta-gols', name: 'Artilheiro de respeito', description: 'Chegue a 50 gols na carreira.', metric: 'goals', target: 50 },
  { id: 'duzentos-gols', name: 'Lenda da área', description: 'Chegue a 200 gols na carreira.', metric: 'goals', target: 200 },
  { id: 'cem-jogos', name: 'Cem jogos', description: 'Dispute 100 partidas oficiais.', metric: 'matches', target: 100 },
  { id: 'quinhentos-jogos', name: 'Quinhentos jogos', description: 'Dispute 500 partidas oficiais.', metric: 'matches', target: 500 },
  { id: 'saiu-da-varzea', name: 'Saiu do terrão', description: 'Seja aprovado numa categoria de base.', metric: 'tier', target: 1 },
  { id: 'profissional', name: 'Profissional', description: 'Assine o primeiro contrato profissional.', metric: 'tier', target: 2 },
  { id: 'serie-a', name: 'Elite do Brasileirão', description: 'Jogue a Série A.', metric: 'tier', target: 5 },
  { id: 'europa', name: 'Atravessou o Atlântico', description: 'Assine com um clube europeu.', metric: 'tier', target: 7 },
  { id: 'famoso', name: 'Rosto conhecido', description: 'Chegue a 50 de fama.', metric: 'fama', target: 50 },
  { id: 'idolo-nacional', name: 'Ídolo nacional', description: 'Chegue a 90 de fama.', metric: 'fama', target: 90 },
  { id: 'primeiro-milhao', name: 'Primeiro milhão', description: 'Junte R$ 1 milhão em caixa.', metric: 'cash', target: 1_000_000 },
  { id: 'milhao-seguidores', name: 'Um milhão de seguidores', description: 'Chegue a 1 milhão de seguidores.', metric: 'followers', target: 1_000_000 },
  { id: 'base-da-selecao', name: 'Amarelinha da base', description: 'Seja convocado para a Seleção Sub-17 ou Sub-20.', metric: 'national-level', target: 0 },
  { id: 'selecao-principal', name: 'Seleção principal', description: 'Seja convocado para a Seleção Brasileira principal.', metric: 'national-level', target: 3 },
  { id: 'dez-jogos-selecao', name: 'Figurinha carimbada', description: 'Faça 10 jogos pela Seleção.', metric: 'national-caps', target: 10 },
  { id: 'primeiro-titulo', name: 'Campeão', description: 'Levante o primeiro troféu.', metric: 'trophies', target: 1 },
]

export const getCareerMilestone = (id: string): CareerMilestoneDef | undefined => CAREER_MILESTONES.find((m) => m.id === id)
