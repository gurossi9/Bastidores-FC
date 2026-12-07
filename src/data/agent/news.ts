import type { RandomEventDef } from '../../types/agent'

/** Eventos aleatórios da imprensa e dos bastidores; valores em R$ são multiplicados pela escala da patente. */
export const RANDOM_EVENTS: RandomEventDef[] = [
  { id: 'elogio-tv', headline: 'Comentarista de TV elogia o faro da {agency} para jovens talentos.', tone: 'good', minRank: 0, weight: 10, effect: { prestige: 15 } },
  { id: 'gorjeta-pai', headline: 'Pai agradecido deixa uma "lembrancinha" em dinheiro na {agency}.', tone: 'neutral', minRank: 0, weight: 8, effect: { dirtyCash: 400 } },
  { id: 'multa-transito', headline: '{agent} toma multa correndo para chegar à peneira.', tone: 'bad', minRank: 0, weight: 6, effect: { cleanCash: -150 } },
  { id: 'denuncia-anonima', headline: 'Denúncia anônima cita "agente de várzea" em esquema de taxas.', tone: 'scandal', minRank: 0, weight: 5, effect: { risk: 6 } },
  { id: 'podcast', headline: '{agent} participa de podcast de futebol e viraliza nos cortes.', tone: 'good', minRank: 1, weight: 7, effect: { prestige: 40, energy: -5 } },
  { id: 'receita', headline: 'Receita Federal anuncia pente-fino em agências de atletas.', tone: 'scandal', minRank: 1, weight: 6, effect: { risk: 10 } },
  { id: 'bonus-patrocinio', headline: 'Marca de material esportivo renova parceria com a {agency}.', tone: 'good', minRank: 1, weight: 7, effect: { cleanCash: 1500 } },
  { id: 'atleta-balada', headline: 'Atleta da {agency} é flagrado em balada às 5h da manhã.', tone: 'bad', minRank: 1, weight: 6, effect: { morale: -10, prestige: -10 } },
  { id: 'cpi', headline: 'Deputado propõe CPI do Futebol e cita intermediários.', tone: 'scandal', minRank: 2, weight: 5, effect: { risk: 14 } },
  { id: 'convocacao', headline: 'Atleta representado pela {agency} é lembrado na seleção de base.', tone: 'good', minRank: 2, weight: 6, effect: { prestige: 120, morale: 8 } },
  { id: 'documentario', headline: 'Plataforma de streaming quer documentário sobre a {agency}.', tone: 'good', minRank: 2, weight: 4, effect: { cleanCash: 8000, prestige: 80 } },
  { id: 'vazamento-planilha', headline: 'Vaza planilha de comissões de uma agência rival. A sua está limpa, por enquanto.', tone: 'neutral', minRank: 2, weight: 5, effect: { risk: 4, prestige: 30 } },
  { id: 'operacao-pf', headline: 'Polícia Federal deflagra operação contra lavagem no futebol.', tone: 'scandal', minRank: 3, weight: 5, effect: { risk: 18 } },
  { id: 'premio-agente', headline: '{agent} é eleito Agente do Ano por revista especializada.', tone: 'good', minRank: 3, weight: 4, effect: { prestige: 600 } },
  { id: 'doleiro', headline: 'Doleiro de confiança some com parte do Caixa 2.', tone: 'bad', minRank: 3, weight: 4, effect: { dirtyCash: -12000 } },
  { id: 'fifa-auditoria', headline: 'FIFA anuncia auditoria global em transferências.', tone: 'scandal', minRank: 4, weight: 5, effect: { risk: 20 } },
  { id: 'jantar-sheik', headline: 'Sheik do Golfo convida {agent} para jantar em Doha.', tone: 'good', minRank: 4, weight: 4, effect: { cleanCash: 50000, prestige: 1500 } },
]

export const SALE_HEADLINES = [
  '{player} acerta com o {club}. {agency} comemora negócio.',
  'Bomba na janela: {player} é o novo reforço do {club}.',
  '{club} anuncia {player} com vídeo no Instagram e a {agency} fatura.',
]

export const SIGNING_HEADLINES = [
  '{agency} fecha com a promessa {player}.',
  'Disputado por vários agentes, {player} escolhe a {agency}.',
  '{player} assina com a {agency} e posta foto de terno.',
]

export const PROMOTION_HEADLINES = [
  '{player} evolui nos treinos e chama atenção da comissão técnica.',
  'Olheiros de clubes maiores já perguntam por {player}.',
]

export const RANK_UP_HEADLINES = ['{agent} agora é {rank}. O mercado inteiro atende suas ligações.']

export const SUSPENSION_HEADLINES = [
  'BLOQUEIO: FIFA suspende {agent} e bloqueia contas da {agency}.',
]

export const fillTemplate = (template: string, vars: Record<string, string>): string =>
  template.replace(/\{(\w+)\}/g, (_, key: string) => vars[key] ?? `{${key}}`)
