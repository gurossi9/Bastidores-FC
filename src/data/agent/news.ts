import type { RandomEventDef } from '../../types/agent'

/**
 * Eventos aleatórios da imprensa e dos bastidores; valores em R$ são multiplicados pela escala da patente.
 * Lugares e instituições reais aparecem só como cenário e piada; os golpes ficam com personagens fictícios.
 */
export const RANDOM_EVENTS: RandomEventDef[] = [
  // ── Várzea e começo de carreira
  { id: 'elogio-tv', headline: 'Comentarista de TV local chama a {agency} de "a Ajax da várzea". Ninguém sabe se foi elogio.', tone: 'good', minRank: 0, weight: 10, effect: { prestige: 15 } },
  { id: 'gorjeta-pai', headline: 'Pai agradecido deixa uma "lembrancinha" em dinheiro vivo dentro de um pote de sorvete.', tone: 'neutral', minRank: 0, weight: 8, effect: { dirtyCash: 400 } },
  { id: 'multa-transito', headline: '{agent} toma multa a 92 km/h correndo para a peneira. A peneira foi cancelada por chuva.', tone: 'bad', minRank: 0, weight: 6, effect: { cleanCash: -150 } },
  { id: 'denuncia-anonima', headline: 'Grupo de WhatsApp das mães da escolinha cita "um tal agente" e a palavra "taxa".', tone: 'scandal', minRank: 0, weight: 5, effect: { risk: 6 } },
  { id: 'casa-avo', headline: 'Família de atleta exige "uma casinha para a avó" antes de qualquer conversa. A avó já tem três.', tone: 'bad', minRank: 0, weight: 6, effect: { cleanCash: -300 } },
  { id: 'dvd-viral', headline: 'DVD de melhores momentos da {agency} viraliza: quatro minutos de laterais cobrados em câmera lenta.', tone: 'good', minRank: 0, weight: 6, effect: { prestige: 20 } },
  { id: 'chuteira-rosa', headline: 'Atleta da {agency} estreia chuteira rosa-choque, erra tudo e culpa a chuteira.', tone: 'neutral', minRank: 0, weight: 5, effect: { morale: -5, prestige: 5 } },

  // ── Agente Local
  { id: 'podcast', headline: '{agent} vai a podcast de futebol, fala 3 horas sem parar e vira corte com 2 milhões de views.', tone: 'good', minRank: 1, weight: 7, effect: { prestige: 40, energy: -5 } },
  { id: 'receita', headline: 'Receita Federal anuncia pente-fino em agências de atletas. Seu contador parou de responder mensagens.', tone: 'scandal', minRank: 1, weight: 6, effect: { risk: 10 } },
  { id: 'bonus-patrocinio', headline: 'Marca de material esportivo renova com a {agency} e manda kit tamanho errado de novo.', tone: 'good', minRank: 1, weight: 7, effect: { cleanCash: 1500 } },
  { id: 'atleta-balada', headline: 'Atleta da {agency} é visto no pagode às 5h. Assessoria diz que ele "foi buscar a namorada".', tone: 'bad', minRank: 1, weight: 6, effect: { morale: -10, prestige: -10 } },
  { id: 'urubu-podcast', headline: 'Empresário rival chama {agent} de "urubu de vestiário" ao vivo. Engajamento de ambos dispara.', tone: 'neutral', minRank: 1, weight: 5, effect: { prestige: 25, risk: 2 } },
  { id: 'camisa-rival', headline: 'Atleta da {agency} posta foto de infância com a camisa do maior rival. "Era presente do tio", diz a nota.', tone: 'bad', minRank: 1, weight: 5, effect: { morale: -8, prestige: -15 } },
  { id: 'nota-repudio-recebida', headline: 'Clube publica Nota de Repúdio contra a {agency}. Você emoldurou e pendurou no escritório.', tone: 'neutral', minRank: 1, weight: 4, effect: { prestige: 30, risk: 3 } },

  // ── Série B
  { id: 'cpi', headline: 'Deputado propõe CPI do Futebol "para ontem". Na mesma semana, pede ingresso de camarote.', tone: 'scandal', minRank: 2, weight: 5, effect: { risk: 14 } },
  { id: 'convocacao', headline: 'Atleta representado pela {agency} é lembrado na Seleção de base. A família já encomendou o churrasco.', tone: 'good', minRank: 2, weight: 6, effect: { prestige: 120, morale: 8 } },
  { id: 'documentario', headline: 'Plataforma de streaming quer documentário sobre a {agency}. Título provisório: "Por Trás da Comissão".', tone: 'good', minRank: 2, weight: 4, effect: { cleanCash: 8000, prestige: 80 } },
  { id: 'vazamento-planilha', headline: 'Vaza planilha de comissões de agência rival. A sua está limpa. Por enquanto.', tone: 'neutral', minRank: 2, weight: 5, effect: { risk: 4, prestige: 30 } },
  { id: 'crise-gavea', headline: 'Crise na Gávea ocupa todas as mesas redondas e ninguém olha para os seus negócios esta semana.', tone: 'good', minRank: 2, weight: 4, effect: { risk: -8 } },
  { id: 'arabe-whatsapp', headline: 'Clube árabe manda proposta por WhatsApp, em inglês do tradutor, oferecendo "many money".', tone: 'good', minRank: 2, weight: 4, effect: { prestige: 60, cleanCash: 3000 } },
  { id: 'nome-errado', headline: 'Na apresentação, atleta da {agency} erra o nome do novo clube duas vezes. Na terceira, chamou de "aqui".', tone: 'bad', minRank: 2, weight: 4, effect: { prestige: -40, morale: -5 } },

  // ── Série A
  { id: 'operacao-pf', headline: 'Polícia Federal deflagra operação contra lavagem no futebol. O nome é algo como "Operação Impedimento".', tone: 'scandal', minRank: 3, weight: 5, effect: { risk: 18 } },
  { id: 'premio-agente', headline: '{agent} é eleito Agente do Ano por revista especializada que você ajudou a financiar.', tone: 'good', minRank: 3, weight: 4, effect: { prestige: 600 } },
  { id: 'doleiro', headline: 'Doleiro de confiança some com parte do Caixa 2. Última localização: um resort em Punta Cana.', tone: 'bad', minRank: 3, weight: 4, effect: { dirtyCash: -12000 } },
  { id: 'parque-sao-jorge', headline: 'Reunião do conselho no Parque São Jorge dura 9 horas e rouba o noticiário. Sua semana passa em paz.', tone: 'good', minRank: 3, weight: 4, effect: { risk: -10 } },
  { id: 'nao-tem-mundial', headline: 'Atleta da {agency} entra na briga do "não tem Mundial" no Twitter e perde 300 mil seguidores.', tone: 'bad', minRank: 3, weight: 4, effect: { prestige: -80, morale: -6 } },
  { id: 'pedido-musica', headline: 'Gol do seu atleta ganha pedido de música no programa de domingo. Ele escolheu sertanejo de sofrência.', tone: 'good', minRank: 3, weight: 5, effect: { prestige: 150, morale: 10 } },

  // ── Superagente
  { id: 'fifa-auditoria', headline: 'FIFA anuncia auditoria global em transferências. O comunicado tem 40 páginas e nenhuma consequência clara.', tone: 'scandal', minRank: 4, weight: 5, effect: { risk: 20 } },
  { id: 'jantar-sheik', headline: 'Sheik do Golfo convida {agent} para jantar em Doha. A sobremesa veio com folha de ouro.', tone: 'good', minRank: 4, weight: 4, effect: { cleanCash: 50000, prestige: 1500 } },
  { id: 'cascais-vizinho', headline: 'Vizinho em Cascais reclama do barulho da festa de fechamento da janela. Ele também é agente.', tone: 'neutral', minRank: 4, weight: 3, effect: { prestige: 400, energy: -10 } },
]

export const SALE_HEADLINES = [
  '{player} acerta com o {club}. {agency} comemora negócio.',
  'Bomba na janela: {player} é o novo reforço do {club}.',
  '{club} anuncia {player} com vídeo dramático, drone e trilha de filme de ação.',
  '{player} se despede com "carta aberta ao torcedor" escrita pela assessoria da {agency}.',
  '{player} chega ao {club} e diz que "sempre sonhou" com o clube que conheceu na terça.',
  '{club} paga a multa de {player} à vista. A {agency} pediu para conferir as notas.',
]

export const SIGNING_HEADLINES = [
  '{agency} fecha com a promessa {player}. Família ganha camisa autografada e promessa de "Europa em dois anos".',
  'Disputado por sete agentes, {player} escolhe a {agency}. Decisivo: o churrasco com picanha.',
  '{player} assina com a {agency} e posta foto de terno três números maior.',
  '{player} troca de agente pela quarta vez aos 16 anos. Agora é da {agency}. Por enquanto.',
]

export const PROMOTION_HEADLINES = [
  '{player} evolui nos treinos e já chamam de "monstro" no grupo do WhatsApp do bairro.',
  'Olheiros de clubes maiores perguntam por {player}. O DVD finalmente estava certo.',
  '{player} ganha moral no CT: o roupeiro já guarda a camisa dele separada.',
  '"Esse menino vai longe": {player} vira assunto na resenha depois do treino.',
]

export const RANK_UP_HEADLINES = [
  '{agent} agora é {rank}. O mercado inteiro atende as ligações (e as notas de voz de 4 minutos).',
  'Promovido a {rank}, {agent} troca o escritório em cima da padaria por um com vista para o estacionamento.',
]

export const SUSPENSION_HEADLINES = [
  'BLOQUEIO: FIFA suspende {agent} e congela contas da {agency}. A nota oficial fala em "total tranquilidade".',
  '{agent} é suspenso pela FIFA. A {agency} solta Nota de Repúdio "veemente" e desliga o celular.',
]

export const fillTemplate = (template: string, vars: Record<string, string>): string =>
  template.replace(/\{(\w+)\}/g, (_, key: string) => vars[key] ?? `{${key}}`)
