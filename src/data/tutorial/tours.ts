import type { TutorialBonus, TutorialStepDef, TourId } from '../../types/tutorial'

/** Seu Zeca, o veterano dos bastidores que guia os tours. Personagem fictício. */
export const MENTOR = {
  name: 'Seu Zeca',
  role: 'Veterano dos Bastidores · Ex-dirigente',
  initials: 'SZ',
} as const

/** Tela (`screen` do sharedStore) em que cada tour acontece. */
export const TOUR_SCREEN: Record<TourId, string> = { agent: 'agent', president: 'president', player: 'player', ultras: 'fans' }

export const TOUR_TITLES: Record<TourId, string> = {
  agent: 'Tour do Empresário da Bola',
  president: 'Tour do Cartola',
  player: 'Tour do Jogador',
  ultras: 'Tour da Organizada',
}

export const TOUR_BONUS: Partial<Record<TourId, TutorialBonus>> = {
  agent: { label: 'Bônus de Boas-Vindas', description: '+R$ 15.000 no Caixa da Agência e +20 de Energia', cash: 15_000, energy: 20 },
  president: { label: 'Bônus de Posse', description: '+R$ 50.000 no Cofre do Clube e +5% de Aprovação', vault: 50_000, approval: 5 },
}

const AGENT_STEPS: TutorialStepDef[] = [
  {
    id: 'agent-hud',
    tab: 'qg',
    targets: ['agent-hud'],
    title: 'Aqui o jogo começa antes do apito',
    body: 'Chega mais, doutor. Olha o painel lá em cima: a Energia gasta em cada jogada e volta com o tempo, e o Prestígio sobe o seu cargo e destrava negócio grande. O que separa amador de craque é o dinheiro. O Caixa da Agência (Limpo) é o que você pode mostrar pra qualquer um. O Caixa 2 é a comissão por fora: rende, mas a Receita e a PF adoram. Dinheiro sujo só vira limpo lavando.',
  },
  {
    id: 'agent-jogadas',
    tab: 'bastidores',
    targets: ['mode-main'],
    title: 'As Jogadas de bastidores',
    body: 'Cada jogada mostra a chance de sucesso, que depende dos seus atributos, e o que ela mexe no Risco. Risco alto atrai a Polícia Federal: com 80% ou mais, uma operação pode apreender uma parte do Caixa 2. Jogada boa é a que paga mais do que assusta.',
  },
  {
    id: 'agent-treino',
    tab: 'qg',
    targets: ['agent-training', 'mode-main'],
    title: 'Treino no QG',
    body: 'Lábia convence, Contatos abre porta, Olho Clínico enxerga o talento antes dos outros e Frieza segura o Risco. Treinar custa dinheiro limpo e Energia, mas negociação grande só destrava com atributo alto. Craque não nasce pronto, meu filho.',
  },
  {
    id: 'agent-atletas',
    tab: 'atletas',
    targets: ['mode-main'],
    title: 'Meus Atletas e a carteira',
    body: 'Aqui você observa talentos e assina percentual de passe. Fique de olho na Forma Física e na Personalidade: moleque indisciplinado ou machucado derruba o valor na hora da venda. E vender só rola com a janela de transferências aberta, que aparece no topo.',
  },
  {
    id: 'agent-imperio',
    tab: 'imperio',
    targets: ['mode-main'],
    title: 'Empresas e lavagem',
    body: 'Escolinha, assessoria e companhia: cada empresa converte Caixa 2 em dinheiro limpo aos poucos, cobrando uma taxa. Lavar devagar e por empresa chama menos atenção do que fazer tudo na mão, que custa caro e sobe o Risco. Invista cedo e deixe o tempo trabalhar.',
  },
  {
    id: 'agent-phone',
    targets: ['phone'],
    phone: true,
    title: 'O celular dos bastidores',
    body: 'Isto aqui é o Bastidores Phone, e o atalho é a tecla C. No Zap da Bola chega proposta e fofoca, o Bank mostra seu extrato, o Plantão traz as notícias e os Contatos guardam os números certos. Conclua o tour e leve um Bônus de Boas-Vindas: +R$ 15.000 no caixa e +20 de Energia. Vai lá e faz história!',
  },
]

const PRESIDENT_STEPS: TutorialStepDef[] = [
  {
    id: 'president-gabinete',
    tab: 'gabinete',
    targets: ['president-hud'],
    title: 'Bem-vindo ao Gabinete',
    body: 'Presidente, aqui o jogo é político. O Cofre do Clube é o dinheiro da instituição, e o Patrimônio é o seu bolso: não misture os dois. A Energia Política paga cada articulação. E olha a Aprovação: se cair abaixo de 15%, o conselho te derruba num impeachment.',
  },
  {
    id: 'president-futebol',
    tab: 'futebol',
    targets: ['mode-main'],
    title: 'Futebol e elenco',
    body: 'Este é o elenco real do clube que você escolheu, com folha salarial e contratos. Folha estourada deixa salário atrasado e o vestiário pega fogo. Reforço você busca no mercado, com filtros e comparação de atletas. Olhe o cofre antes de assinar.',
  },
  {
    id: 'president-partida',
    tab: 'futebol',
    targets: ['president-play', 'mode-main'],
    title: 'Partida ao vivo e campeonatos',
    body: 'Daqui você joga a rodada: acompanha a Partida ao Vivo ou simula direto. Você sobe de divisão da Série D até a A e, pelo caminho, disputa o Estadual, a Copa do Brasil e a Libertadores. Resultado bom enche o estádio e a aprovação.',
  },
  {
    id: 'president-politica',
    tab: 'politica',
    targets: ['mode-main'],
    title: 'Articulação política',
    body: 'Conselho deliberativo, imprensa e bastidores: cada movimento gasta Energia Política e mexe na Aprovação. Calma com a pressão da mídia e com a investigação, porque quando passa de certo ponto vem inquérito e o STJD entra em campo. Aqui se ganha eleição sem o apito tocar.',
  },
  {
    id: 'president-estadio',
    tab: 'estadio',
    targets: ['mode-main'],
    title: 'Estádio e infraestrutura',
    body: 'Amplie o estádio, melhore o CT e capriche no programa de Sócio-Torcedor e nos patrocínios: é daí que vem a receita que paga a folha. Obra custa caro, então faça com o cofre saudável.',
  },
  {
    id: 'president-phone',
    targets: ['phone'],
    phone: true,
    title: 'O celular e o bônus de posse',
    body: 'Este é o Bastidores Phone (tecla C): conselheiros e técnicos mandam mensagem a toda hora, e dá pra responder e resolver pendência ali mesmo. Conclua o tour e receba o Bônus de Posse: +R$ 50.000 no Cofre do Clube e +5% de Aprovação. Boa gestão, presidente!',
  },
]

const PLAYER_STEPS: TutorialStepDef[] = [
  {
    id: 'player-carreira',
    tab: 'carreira',
    targets: ['mode-main'],
    title: 'A sua carreira começa aqui',
    body: 'Craque também nasceu moleque de várzea, viu? Esta é a sua carta de jogador, com Overall, potencial, contrato e a situação da semana. No topo ficam Energia, Moral, Fama e Seguidores: Energia baixa derruba o rendimento em campo e Moral baixa azeda a relação com o técnico. Cuide do corpo e da cabeça.',
  },
  {
    id: 'player-semana',
    tab: 'carreira',
    targets: ['mode-main'],
    title: 'Semana a semana',
    body: 'Cada semana tem até 3 compromissos: treino extra, folga, balada ou uma ação nas redes. Depois é só mandar "Jogar a semana": o jogo é simulado com nota, gols, assistências, cartões e lesão. Quanto mais minutos você joga, mais experiência acumula. Balada demais e polêmica nas redes custam caro, então escolha bem.',
  },
  {
    id: 'player-treino',
    tab: 'treino',
    targets: ['mode-main'],
    title: 'Treino e evolução',
    body: 'Treino bom é treino certo. O ganho depende da sua idade, da distância até o potencial e da disciplina. Jovem evolui rápido, mas depois dos 31 o corpo cobra a conta e os atributos começam a cair. Treine o que a sua posição pede e descanse quando a Energia pedir.',
  },
  {
    id: 'player-mercado',
    tab: 'mercado',
    targets: ['mode-main'],
    title: 'Propostas, peneiras e empresário',
    body: 'Na várzea você pode encarar peneiras em clubes da região, com a chance de aprovação calculada. Nas janelas de transferência chegam propostas de clubes de todas as divisões, e quem brilha na elite pode ouvir o chamado da Europa. Contratar um empresário ajuda a negociar, mas ele leva a comissão dele. Leia o contrato antes de assinar: papel no elenco e salário contam.',
  },
  {
    id: 'player-marca',
    tab: 'marca',
    targets: ['mode-main'],
    title: 'Marca pessoal e patrocínios',
    body: 'Fama vira dinheiro: patrocinadores (até 3 ao mesmo tempo) pagam por semana, mas cobrem um mínimo de desempenho. Redes sociais crescem seguidor, e comemoração marcante faz torcida. Só lembre que polêmica rende clique e também derruba patrocínio.',
  },
  {
    id: 'player-historico',
    tab: 'historico',
    targets: ['mode-main'],
    title: 'Histórico, Seleção e marcos',
    body: 'Aqui ficam os números de cada temporada, a convocação para a Seleção e os marcos da carreira, que viram conquistas no Hub. Aos 40 anos a chuteira vai pro armário, e quem se aposenta ainda pode virar líder de torcida no Modo 4. Bom jogo, craque!',
  },
]

const ULTRAS_STEPS: TutorialStepDef[] = [
  {
    id: 'ultras-semana',
    tab: 'semana',
    targets: ['mode-main'],
    title: 'A semana da organizada',
    body: 'Líder, a faixa é sua. A temporada tem 44 semanas e o jogo do seu clube manda no calendário. Daqui você vê o próximo jogo, monta a festa para jogo em casa ou a caravana para jogo fora, e toca a agenda de ações. Depois de organizar tudo, é só avançar a semana.',
  },
  {
    id: 'ultras-festa',
    tab: 'semana',
    targets: ['mode-main'],
    title: 'Festa, caravana e dinheiro',
    body: 'Festa boa enche a arquibancada e rende nota, mas custa material e arrecadação. Caravana mostra a prévia de custo antes de confirmar, e na estrada sempre pode dar imprevisto. O caixa da organizada vem de arrecadação, loja e sócios: gaste sem quebrar o cofre.',
  },
  {
    id: 'ultras-torcida',
    tab: 'torcida',
    targets: ['mode-main'],
    title: 'Alas, cantos e o Calor',
    body: 'Cada ala tem seu humor: se ficar insatisfeita, racha. Ensaie os cantos para subir a moral da arquibancada. Fique de olho no medidor de Calor: material proibido e irregularidade esquentam a organizada e, passando do limite, vem sanção. Aqui não existe briga como estratégia, só gestão.',
  },
  {
    id: 'ultras-estadio',
    tab: 'estadio',
    targets: ['mode-main'],
    title: 'Setores e loja de materiais',
    body: 'O setor do estádio limita quantos associados cabem e quais materiais entram. Peça um setor melhor quando o prestígio permitir, e compre faixas, bandeirões e instrumentos na loja para fortalecer a festa. Estoque parado é dinheiro encalhado.',
  },
  {
    id: 'ultras-historico',
    tab: 'historico',
    targets: ['mode-main'],
    title: 'Histórico e a passagem da faixa',
    body: 'Cada temporada vira história: campanha do clube, prestígio e marcos que desbloqueiam conquistas. Com o tempo o líder envelhece e pode passar a faixa para o próximo. A organizada e os rivais são inventados, e o clube real entra só como seu time do coração. Fogo na arquibancada, líder!',
  },
]

export const TOURS: Record<TourId, TutorialStepDef[]> = {
  agent: AGENT_STEPS,
  president: PRESIDENT_STEPS,
  player: PLAYER_STEPS,
  ultras: ULTRAS_STEPS,
}
