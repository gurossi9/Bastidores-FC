import { getAgentRank } from '../agent/ranks'
import type { AgentPersistedState } from '../../stores/agentStore'
import type { PresidentPersistedState } from '../../stores/presidentStore'
import type { PlayerCareerPersistedState } from '../../stores/playerCareerStore'
import type { UltrasPersistedState } from '../../stores/ultrasStore'
import { CAREER_MILESTONES } from '../playerCareer/career'
import { ULTRAS_MILESTONES } from '../ultras/progress'

export type AchievementMode = 'agent' | 'president' | 'player' | 'fans' | 'cross'

export interface AchievementContext {
  agent: AgentPersistedState
  president: PresidentPersistedState
  player: PlayerCareerPersistedState
  ultras: UltrasPersistedState
}

export interface AchievementDef {
  id: string
  name: string
  description: string
  mode: AchievementMode
  check: (ctx: AchievementContext) => boolean
}

export const ACHIEVEMENTS: AchievementDef[] = [
  // Empresário
  {
    id: 'primeiro-corre',
    name: 'Primeira Jogada',
    description: 'Faça sua primeira jogada de bastidores.',
    mode: 'agent',
    check: ({ agent }) => agent.stats.actionsDone >= 1,
  },
  {
    id: 'primeira-assinatura',
    name: 'Caneta Rápida',
    description: 'Assine o primeiro atleta da agência.',
    mode: 'agent',
    check: ({ agent }) => agent.stats.playersSigned >= 1,
  },
  {
    id: 'rei-da-janela',
    name: 'Rei da Janela',
    description: 'Feche 3 negócios numa mesma janela de transferências.',
    mode: 'agent',
    check: ({ agent }) => agent.windowSalesCount >= 3,
  },
  {
    id: 'lavanderia',
    name: 'Lavanderia Oficial',
    description: 'Esquente R$ 100 mil de Caixa 2.',
    mode: 'agent',
    check: ({ agent }) => agent.stats.totalLaundered >= 100000,
  },
  {
    id: 'venda-milionaria',
    name: 'Negócio da China',
    description: 'Faça uma venda de pelo menos R$ 1 milhão.',
    mode: 'agent',
    check: ({ agent }) => agent.stats.biggestSale >= 1000000,
  },
  {
    id: 'tubarao',
    name: 'Tubarão',
    description: 'Chegue à patente Tubarão da Série A.',
    mode: 'agent',
    check: ({ agent }) => getAgentRank(agent.resources.prestige).index >= 3,
  },
  {
    id: 'superagente',
    name: 'Superagente FIFA',
    description: 'Chegue ao topo do mercado mundial.',
    mode: 'agent',
    check: ({ agent }) => getAgentRank(agent.resources.prestige).index >= 4,
  },
  {
    id: 'fichado',
    name: 'Fichado na FIFA',
    description: 'Seja suspenso pela FIFA ao menos uma vez.',
    mode: 'agent',
    check: ({ agent }) => agent.stats.suspensions >= 1,
  },
  {
    id: 'jatinho',
    name: 'Classe Executiva é Pouco',
    description: 'Compre o jatinho particular.',
    mode: 'agent',
    check: ({ agent }) => agent.items.includes('jatinho'),
  },

  // Cartola
  {
    id: 'primeira-vitoria',
    name: 'Primeira Vitória',
    description: 'Vença seu primeiro jogo como presidente.',
    mode: 'president',
    check: ({ president }) => president.stats.wins >= 1,
  },
  {
    id: 'acesso',
    name: 'Subiu!',
    description: 'Conquiste um acesso de divisão.',
    mode: 'president',
    check: ({ president }) => president.stats.promotions >= 1,
  },
  {
    id: 'campeao',
    name: 'É Campeão!',
    description: 'Ganhe um título de liga.',
    mode: 'president',
    check: ({ president }) => president.stats.titles >= 1,
  },
  {
    id: 'elite',
    name: 'Elite do Futebol',
    description: 'Leve o clube até a Série A pelo acesso (assumir um gigante não conta).',
    mode: 'president',
    check: ({ president }) => president.profile !== null && president.division === 'serie-a' && president.stats.promotions >= 1,
  },
  {
    id: 'campeao-estadual',
    name: 'Dono do Estado',
    description: 'Ganhe o Campeonato Estadual. Vale flauta até o ano que vem.',
    mode: 'president',
    check: ({ president }) => president.stats.estaduais >= 1,
  },
  {
    id: 'copa-do-brasil',
    name: 'Atalho para a Glória',
    description: 'Ganhe a Copa do Brasil.',
    mode: 'president',
    check: ({ president }) => president.stats.copasDoBrasil >= 1,
  },
  {
    id: 'campeao-america',
    name: 'Campeão da América',
    description: 'Conquiste a Copa Libertadores.',
    mode: 'president',
    check: ({ president }) => president.stats.libertadores >= 1,
  },
  {
    id: 'sobreviveu-impeachment',
    name: 'Sobreviveu ao Impeachment',
    description: 'Recupere a aprovação depois de quase cair.',
    mode: 'president',
    check: ({ president }) => president.stats.impeachmentsSurvived >= 1,
  },
  {
    id: 'mao-leve',
    name: 'Mão Leve',
    description: 'Desvie R$ 1 milhão do cofre do clube.',
    mode: 'president',
    check: ({ president }) => president.stats.diverted >= 1000000,
  },
  {
    id: 'saf',
    name: 'Vendi o Clube',
    description: 'Aceite a proposta de SAF e saia milionário.',
    mode: 'president',
    check: ({ president }) => president.gameOver === 'saf',
  },

  {
    id: 'contrato-gaveta',
    name: 'Contrato de Gaveta',
    description: 'Feche um contrato com retorno por fora para o presidente.',
    mode: 'president',
    check: ({ president }) => president.squad.some((p) => p.clauses.kickback > 0),
  },

  // Cruzadas
  {
    id: 'conflito-interesses',
    name: 'Conflito de Interesses',
    description: 'Venda um atleta da sua agência para o clube que você preside.',
    mode: 'cross',
    check: ({ president }) => president.news.some((n) => n.headline.includes('o dono da agência é o presidente')),
  },
  {
    id: 'dupla-jornada',
    name: 'Dupla Jornada',
    description: 'Tenha uma carreira ativa nos dois modos ao mesmo tempo.',
    mode: 'cross',
    check: ({ agent, president }) => agent.profile !== null && president.profile !== null,
  },
  {
    id: 'magnata',
    name: 'Magnata da Bola',
    description: 'Some R$ 10 milhões entre o caixa da agência e o patrimônio do presidente.',
    mode: 'cross',
    check: ({ agent, president }) =>
      agent.resources.cleanCash + agent.resources.dirtyCash + president.resources.personalWealth >= 10000000,
  },
  {
    id: 'dono-do-jogo',
    name: 'Dono do Jogo',
    description: 'Seja Tubarão da Série A e presidente de um clube da Série A.',
    mode: 'cross',
    check: ({ agent, president }) =>
      getAgentRank(agent.resources.prestige).index >= 3 && president.profile !== null && president.division === 'serie-a',
  },
  {
    id: 'tres-carreiras',
    name: 'Dono da Bola Inteira',
    description: 'Tenha carreiras ativas de empresário, presidente e jogador ao mesmo tempo.',
    mode: 'cross',
    check: ({ agent, president, player }) => agent.profile !== null && president.profile !== null && player.profile !== null,
  },
  {
    id: 'craque-e-patrao',
    name: 'Craque e Patrão',
    description: 'Jogue a Série A no Modo 3 enquanto preside um clube da Série A.',
    mode: 'cross',
    check: ({ president, player }) => player.profile !== null && player.tier === 'serie-a' && president.profile !== null && president.division === 'serie-a',
  },
  {
    id: 'quatro-modos',
    name: 'Rei, Cartola, Craque e Empresário',
    description: 'Tenha as quatro carreiras ativas ao mesmo tempo.',
    mode: 'cross',
    check: ({ agent, president, player, ultras }) =>
      agent.profile !== null && president.profile !== null && player.profile !== null && ultras.group !== null,
  },
  {
    id: 'torcida-do-presidente',
    name: 'Faixa na Sala da Diretoria',
    description: 'Lidere uma organizada do mesmo clube real que você preside no Modo Cartola.',
    mode: 'cross',
    check: ({ president, ultras }) =>
      ultras.group !== null && president.profile !== null && !!president.profile.realClubId && president.profile.realClubId === ultras.group.clubId,
  },
  {
    id: 'camisa-e-faixa',
    name: 'Mesma Camisa, Mesma Faixa',
    description: 'Jogue pelo clube real que a sua organizada apoia na arquibancada.',
    mode: 'cross',
    check: ({ player, ultras }) =>
      player.profile !== null &&
      ultras.group !== null &&
      player.contract !== null &&
      player.contract.club.kind === 'real' &&
      player.contract.club.id === ultras.group.clubId,
  },
  {
    id: 'idolo-da-curva',
    name: 'Ídolo da Curva',
    description: 'Chegue a 100 mil seguidores como jogador enquanto lidera uma organizada com mil associados.',
    mode: 'cross',
    check: ({ player, ultras }) =>
      player.profile !== null && player.followers >= 100000 && ultras.group !== null && ultras.members >= 1000,
  },
  {
    id: 'gol-pra-torcida',
    name: 'Gol Pra Torcida',
    description: 'Marque 20 gols numa temporada de jogador enquanto lidera uma organizada.',
    mode: 'cross',
    check: ({ player, ultras }) =>
      ultras.group !== null &&
      ((player.currentSeason?.goals ?? 0) >= 20 || player.history.some((h) => h.goals >= 20)),
  },
  {
    id: 'pendurou-a-chuteira-e-pegou-a-faixa',
    name: 'Da Chuteira à Faixa',
    description: 'Aposente o jogador do Modo 3 e lidere uma organizada no Modo 4.',
    mode: 'cross',
    check: ({ player, ultras }) => player.profile !== null && player.retired && ultras.group !== null,
  },
  // Da Várzea ao Topo: cada marco da carreira vira conquista.
  ...CAREER_MILESTONES.map(
    (m): AchievementDef => ({
      id: `carreira-${m.id}`,
      name: m.name,
      description: m.description,
      mode: 'player',
      check: ({ player }) => player.milestones.includes(m.id),
    }),
  ),
  // Rei da Arquibancada: cada marco da torcida vira conquista.
  ...ULTRAS_MILESTONES.map(
    (m): AchievementDef => ({
      id: `torcida-${m.id}`,
      name: m.name,
      description: m.description,
      mode: 'fans',
      check: ({ ultras }) => ultras.milestones.includes(m.id),
    }),
  ),
  {
    id: 'torcida-passou-faixa',
    name: 'Passou a Faixa',
    description: 'Passe a liderança da organizada para a nova geração.',
    mode: 'fans',
    check: ({ ultras }) => ultras.group !== null && ultras.retired,
  },
  {
    id: 'carreira-aposentou',
    name: 'Jogo de Despedida',
    description: 'Encerre uma carreira de jogador no Modo 3.',
    mode: 'player',
    check: ({ player }) => player.profile !== null && player.retired,
  },
  {
    id: 'acordou-com-a-pf',
    name: 'Acordou às 6h',
    description: 'Sofra uma operação da PF na agência.',
    mode: 'agent',
    check: ({ agent }) => agent.stats.raids >= 1,
  },
  {
    id: 'homem-da-mala',
    name: 'Homem da Mala',
    description: 'Arme seu primeiro esquema como presidente.',
    mode: 'president',
    check: ({ president }) => president.stats.schemesDone >= 1,
  },
  {
    id: 'busca-e-apreensao',
    name: 'Busca e Apreensão',
    description: 'Receba a visita da PF como presidente.',
    mode: 'president',
    check: ({ president }) => president.stats.raids >= 1,
  },
  {
    id: 'tapetao',
    name: 'Perdeu no Tapetão',
    description: 'Tenha pontos tirados pelo STJD.',
    mode: 'president',
    check: ({ president }) => president.stats.pointsDeducted >= 1,
  },
  {
    id: 'sol-quadrado',
    name: 'Sol Quadrado',
    description: 'Termine a gestão preso.',
    mode: 'president',
    check: ({ president }) => president.gameOver === 'prisao',
  },
]
