import type { PresidentNews } from '../../types/president'

/**
 * Manchetes e fofocas do Modo Cartola.
 * Lugares, competições e bordões reais aparecem só como cenário; quem apronta são os clubes e cartolas fictícios.
 * Variáveis: {club} {opp} {gf} {ga} {president}
 */

export type MatchOutcome = 'win' | 'bigWin' | 'draw' | 'loss' | 'bigLoss' | 'derbyWin' | 'derbyLoss'

export const MATCH_HEADLINES: Record<MatchOutcome, string[]> = {
  win: [
    '{club} {gf} × {ga} {opp}. Vitória magra, mas o técnico chamou de "jogo de xadrez".',
    '{club} vence o {opp} por {gf} a {ga} e o narrador já fala em "arrancada".',
    'Três pontos: {club} bate o {opp} e a torcida canta "o campeão voltou" na rodada 4.',
    '{club} vence o {opp} ({gf} × {ga}). O artilheiro dedicou o gol "a Deus, à família e ao empresário".',
  ],
  bigWin: [
    'PASSEIO: {club} enfia {gf} no {opp} e o perfil oficial posta meme antes do apito final.',
    '{club} {gf} × {ga} {opp}. A torcida pediu música no programa de domingo para os {gf} gols.',
    'Goleada! {club} atropela o {opp} e o técnico rival diz que "o placar não reflete o jogo".',
  ],
  draw: [
    '{club} {gf} × {ga} {opp}. Empate com cara de derrota e coletiva com cara de velório.',
    'Empate em {gf} a {ga} com o {opp}. O técnico garante que "o grupo está fechado".',
    '{club} e {opp} empatam. Melhor momento do jogo: o gandula repondo a bola rápido.',
  ],
  loss: [
    '{club} perde para o {opp} ({gf} × {ga}) e solta Nota de Repúdio contra o gramado.',
    'Derrota: {opp} {ga} × {gf} {club}. O técnico disse que "faltou detalhe". Faltou tudo.',
    '{club} cai diante do {opp}. Torcida protesta: "time sem vergonha", com faixa e megafone.',
    '{club} perde e o presidente some do Instagram por 48 horas, como manda o protocolo.',
  ],
  bigLoss: [
    'VEXAME: {opp} enfia {ga} no {club} e a torcida pede a cabeça até do roupeiro.',
    '{club} {gf} × {ga} {opp}. O goleiro saiu de campo direto para o aplicativo de transporte.',
    'Humilhação histórica: {ga} a {gf}. O {club} fala em "noite atípica". Foi a terceira este ano.',
  ],
  derbyWin: [
    'É CLÁSSICO, É FESTA: {club} vence o {opp} e a cidade amanhece com rojão e buzinaço.',
    '{club} quebra o tabu contra o {opp} ({gf} × {ga}). O pai de santo pediu aumento.',
    'Clássico é do {club}! A torcida já mandou fazer a faixa "freguês" para o próximo encontro.',
  ],
  derbyLoss: [
    'Clássico perdido: {opp} vence o {club} e a torcida rival canta até amanhecer.',
    '{club} perde o clássico ({gf} × {ga}). O presidente não atende nem a própria mãe.',
    'Derrota no clássico: {club} vira piada na padaria, no ônibus e no grupo da família.',
  ],
}

export interface FlavorEventDef {
  id: string
  headline: string
  tone: PresidentNews['tone']
  /** Disponível a partir desta divisão (4 = Série D, 1 = Série A). */
  minTier: number
  weight: number
  effect: { approval?: number; pressure?: number; morale?: number; vault?: number }
}

/** Fofocas do plantão esportivo, sorteadas em parte das rodadas. Valores em R$ são escalados pela divisão. */
export const FLAVOR_EVENTS: FlavorEventDef[] = [
  { id: 'crise-gavea', headline: 'Crise na Gávea domina as mesas redondas e a imprensa esquece do {club} por uma semana.', tone: 'good', minTier: 4, weight: 6, effect: { pressure: -6 } },
  { id: 'crise-parque', headline: 'Reunião do conselho no Parque São Jorge vira novela de 9 horas. O {club} agradece o sossego.', tone: 'good', minTier: 4, weight: 6, effect: { pressure: -5 } },
  { id: 'sao-januario', headline: 'Caldeirão em São Januário rende pauta nacional. Seu estádio continua com 40 cadeiras quebradas.', tone: 'neutral', minTier: 4, weight: 4, effect: { approval: -1 } },
  { id: 'nao-tem-mundial', headline: 'Torcida rival canta que o {club} "não tem Mundial". O {club} realmente não tem.', tone: 'bad', minTier: 4, weight: 5, effect: { morale: -3, approval: -1 } },
  { id: 'gandula-heroi', headline: 'Gandula do {club} repõe a bola em 0,8 segundo e vira herói da torcida. Já pediu aumento.', tone: 'good', minTier: 4, weight: 5, effect: { approval: 2 } },
  { id: 'placa-led', headline: 'Placa de LED do patrocinador apaga no meio do jogo e mostra a tela do Windows por 20 minutos.', tone: 'bad', minTier: 4, weight: 4, effect: { vault: -3000, pressure: 2 } },
  { id: 'grupo-conselho', headline: 'Vaza print do grupo de WhatsApp do conselho do {club}: 400 mensagens, 3 sobre futebol.', tone: 'scandal', minTier: 4, weight: 5, effect: { pressure: 6, approval: -2 } },
  { id: 'sinalizador', headline: 'Sinalizador na arquibancada rende multa ao {club}. A organizada jura que "foi a outra organizada".', tone: 'bad', minTier: 4, weight: 4, effect: { vault: -5000, pressure: 3 } },
  { id: 'cheirinho', headline: 'Torcedor do {club} já fala em título na rodada 3. Comentarista lembra do "cheirinho" e é cancelado.', tone: 'neutral', minTier: 4, weight: 4, effect: { approval: 2, pressure: 2 } },
  { id: 'empresario-tribuna', headline: 'Seis empresários são vistos na tribuna do {club}. Nenhum deles comprou ingresso.', tone: 'neutral', minTier: 4, weight: 4, effect: { pressure: 2 } },
  { id: 'van-torcida', headline: 'Van da torcida quebra na estrada e os 14 torcedores chegam no intervalo, a pé, cantando.', tone: 'good', minTier: 4, weight: 4, effect: { approval: 3, morale: 2 } },
  { id: 'vestiario-pagode', headline: 'Vídeo do pagode no vestiário do {club} viraliza. O cavaquinho é do lateral reserva.', tone: 'good', minTier: 4, weight: 4, effect: { morale: 4 } },
  { id: 'nota-federacao', headline: 'Federação solta Nota de Repúdio sobre "declarações recentes" do {president}. Ninguém sabe quais.', tone: 'scandal', minTier: 3, weight: 4, effect: { pressure: 5 } },
  { id: 'var-cafe', headline: 'Árbitro de vídeo admite que estava "pegando um café" no lance capital. Federação promete apurar.', tone: 'neutral', minTier: 3, weight: 4, effect: { approval: 2, pressure: -2 } },
  { id: 'maracana-show', headline: 'Show no Maracanã deixa o gramado parecendo uma plantação de batata. O {club} joga lá domingo.', tone: 'bad', minTier: 2, weight: 3, effect: { morale: -3 } },
  { id: 'fla-flu-pauta', headline: 'Semana de Fla-Flu engole o noticiário nacional. O {president} aproveita para respirar.', tone: 'good', minTier: 2, weight: 4, effect: { pressure: -6 } },
  { id: 'arabia-sonda', headline: 'Clube saudita "sonda" o melhor jogador do {club}. O jogador já postou foto de camelo.', tone: 'bad', minTier: 2, weight: 4, effect: { morale: -4, pressure: 3 } },
  { id: 'libertadores-obsessao', headline: '{president} diz que a Libertadores "não é obsessão". Repetiu a palavra Libertadores 31 vezes na entrevista.', tone: 'neutral', minTier: 1, weight: 4, effect: { approval: 3, pressure: 3 } },
  { id: 'camisa-esgotada', headline: 'Terceira camisa do {club}, cor "verde-limão neon", esgota em uma hora. Ninguém sabe explicar.', tone: 'good', minTier: 1, weight: 4, effect: { vault: 40000, approval: 2 } },
]

export const STAR_SIGNING_HEADLINES = [
  'BOMBA! O {club} anuncia o medalhão {player}. Fila na loja oficial e no departamento médico.',
  '{player} chega ao {club} aos {age} anos e promete "muita entrega". A torcida pede só que ele ande em campo.',
  'Medalhão no aeroporto: {player} desembarca de óculos escuros às 2h e o {club} para a cidade.',
]

export const fillPresidentTemplate = (template: string, vars: Record<string, string | number>): string =>
  template.replace(/\{(\w+)\}/g, (_, key: string) => (vars[key] !== undefined ? String(vars[key]) : `{${key}}`))
