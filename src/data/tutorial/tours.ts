import type { TutorialBonus, TutorialStepDef, TourId } from '../../types/tutorial'

/** Seu Zeca, o veterano dos bastidores que guia os tours. Personagem fictício. */
export const MENTOR = {
  name: 'Seu Zeca',
  role: 'Veterano dos Bastidores · Ex-dirigente',
  initials: 'SZ',
} as const

export const TOUR_TITLES: Record<TourId, string> = {
  agent: 'Tour do Empresário da Bola',
  president: 'Tour do Cartola',
}

export const TOUR_BONUS: Record<TourId, TutorialBonus> = {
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

export const TOURS: Record<TourId, TutorialStepDef[]> = {
  agent: AGENT_STEPS,
  president: PRESIDENT_STEPS,
}
