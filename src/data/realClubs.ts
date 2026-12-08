import type { BadgePattern, RealClub, RealClubDivision } from '../types/clubs'
import type { LeagueDivisionId } from '../types/president'

/**
 * Banco de clubes reais (Séries A a D + sul-americanos da Libertadores).
 *
 * Regra editorial do projeto: clubes reais aparecem como cenário (tabela, copas, mercado,
 * estádios, rivalidades). Golpes, esquemas e escândalos criminais ficam sempre com
 * entidades fictícias, intermediários genéricos e clubes-satélite inventados.
 *
 * Orçamentos são aproximações de ordem de grandeza (R$ milhões/ano) para dar proporção
 * entre os clubes; a divisão de partida segue a temporada 2026 (Série C conferida no Ciclo 18D; Série A com Mirassol,
 * Coritiba, Chapecoense e Remo; Fortaleza, Juventude, Criciúma e Atlético-GO na Série B).
 */

type Colors = [primary: string, secondary: string, tertiary?: string]

const club = (
  id: string,
  name: string,
  fullName: string,
  short: string,
  city: string,
  state: string,
  stadium: string,
  capacity: number,
  colors: Colors,
  pattern: BadgePattern,
  prestige: number,
  budgetMillions: number,
  division: RealClubDivision,
  rivals: string[],
  country: RealClub['country'] = 'BRA',
): RealClub => {
  const [primary, secondary, tertiary] = colors
  return {
    id,
    name,
    fullName,
    short,
    city,
    state,
    country,
    stadium,
    capacity,
    primary,
    secondary,
    ...(tertiary ? { tertiary } : {}),
    pattern,
    prestige,
    budgetMillions,
    division,
    rivals,
  }
}

const RED = '#d4111e'
const BLACK = '#111111'
const WHITE = '#fafafa'
const GREEN = '#00843d'
const DARK_GREEN = '#006437'
const BLUE = '#0050a8'
const NAVY = '#0b2a5b'
const SKY = '#5bc2e7'
const YELLOW = '#ffd100'
const GRENA = '#7a0026'
const ORANGE = '#f58220'

export const REAL_CLUBS: RealClub[] = [
  // ── Série A
  club('palmeiras', 'Palmeiras', 'Sociedade Esportiva Palmeiras', 'PAL', 'São Paulo', 'SP', 'Allianz Parque', 43713, [DARK_GREEN, WHITE], 'solid', 95, 1200, 'serie-a', ['corinthians', 'sao-paulo', 'santos']),
  club('flamengo', 'Flamengo', 'Clube de Regatas do Flamengo', 'FLA', 'Rio de Janeiro', 'RJ', 'Maracanã', 78838, [RED, BLACK], 'horizontal', 98, 1300, 'serie-a', ['vasco', 'fluminense', 'botafogo']),
  club('corinthians', 'Corinthians', 'Sport Club Corinthians Paulista', 'COR', 'São Paulo', 'SP', 'Neo Química Arena', 49205, [WHITE, BLACK], 'solid', 93, 950, 'serie-a', ['palmeiras', 'sao-paulo', 'santos']),
  club('sao-paulo', 'São Paulo', 'São Paulo Futebol Clube', 'SAO', 'São Paulo', 'SP', 'MorumBIS', 66795, [WHITE, RED, BLACK], 'band', 90, 750, 'serie-a', ['corinthians', 'palmeiras', 'santos']),
  club('santos', 'Santos', 'Santos Futebol Clube', 'SAN', 'Santos', 'SP', 'Vila Belmiro', 16068, [WHITE, BLACK], 'vertical', 86, 380, 'serie-a', ['corinthians', 'palmeiras', 'sao-paulo']),
  club('gremio', 'Grêmio', 'Grêmio Foot-Ball Porto Alegrense', 'GRE', 'Porto Alegre', 'RS', 'Arena do Grêmio', 55662, [SKY, BLACK, WHITE], 'vertical', 88, 520, 'serie-a', ['internacional']),
  club('internacional', 'Internacional', 'Sport Club Internacional', 'INT', 'Porto Alegre', 'RS', 'Beira-Rio', 50128, [RED, WHITE], 'solid', 87, 520, 'serie-a', ['gremio']),
  club('atletico-mg', 'Atlético-MG', 'Clube Atlético Mineiro', 'CAM', 'Belo Horizonte', 'MG', 'Arena MRV', 46000, [BLACK, WHITE], 'vertical', 88, 620, 'serie-a', ['cruzeiro', 'america-mg']),
  club('cruzeiro', 'Cruzeiro', 'Cruzeiro Esporte Clube', 'CRU', 'Belo Horizonte', 'MG', 'Mineirão', 61846, ['#0033a0', WHITE], 'solid', 87, 480, 'serie-a', ['atletico-mg', 'america-mg']),
  club('botafogo', 'Botafogo', 'Botafogo de Futebol e Regatas', 'BOT', 'Rio de Janeiro', 'RJ', 'Nilton Santos', 44661, [BLACK, WHITE], 'vertical', 86, 620, 'serie-a', ['flamengo', 'fluminense', 'vasco']),
  club('fluminense', 'Fluminense', 'Fluminense Football Club', 'FLU', 'Rio de Janeiro', 'RJ', 'Maracanã', 78838, [GRENA, DARK_GREEN, WHITE], 'tricolor', 85, 460, 'serie-a', ['flamengo', 'vasco', 'botafogo']),
  club('vasco', 'Vasco', 'Club de Regatas Vasco da Gama', 'VAS', 'Rio de Janeiro', 'RJ', 'São Januário', 21880, [BLACK, WHITE, RED], 'sash', 84, 420, 'serie-a', ['flamengo', 'fluminense', 'botafogo']),
  club('bahia', 'Bahia', 'Esporte Clube Bahia', 'BAH', 'Salvador', 'BA', 'Arena Fonte Nova', 47907, [BLUE, RED, WHITE], 'tricolor', 79, 420, 'serie-a', ['vitoria']),
  club('athletico-pr', 'Athletico-PR', 'Club Athletico Paranaense', 'CAP', 'Curitiba', 'PR', 'Ligga Arena', 42372, [RED, BLACK], 'horizontal', 80, 420, 'serie-a', ['coritiba', 'parana']),
  club('fortaleza', 'Fortaleza', 'Fortaleza Esporte Clube', 'FOR', 'Fortaleza', 'CE', 'Castelão', 63903, [RED, BLUE, WHITE], 'band', 76, 320, 'serie-b', ['ceara', 'ferroviario-ce']),
  club('bragantino', 'Red Bull Bragantino', 'Red Bull Bragantino', 'RBB', 'Bragança Paulista', 'SP', 'Nabi Abi Chedid', 17022, [WHITE, RED, NAVY], 'band', 72, 360, 'serie-a', ['ponte-preta', 'guarani']),
  club('vitoria', 'Vitória', 'Esporte Clube Vitória', 'VIT', 'Salvador', 'BA', 'Barradão', 35632, [RED, BLACK], 'horizontal', 70, 160, 'serie-a', ['bahia']),
  club('juventude', 'Juventude', 'Esporte Clube Juventude', 'JUV', 'Caxias do Sul', 'RS', 'Alfredo Jaconi', 19924, [DARK_GREEN, WHITE], 'solid', 61, 110, 'serie-b', ['caxias']),
  club('criciuma', 'Criciúma', 'Criciúma Esporte Clube', 'CRI', 'Criciúma', 'SC', 'Heriberto Hülse', 19225, [YELLOW, BLACK, WHITE], 'vertical', 59, 90, 'serie-b', ['avai', 'figueirense', 'joinville']),
  club('atletico-go', 'Atlético-GO', 'Atlético Clube Goianiense', 'ACG', 'Goiânia', 'GO', 'Antônio Accioly', 12500, [RED, BLACK], 'horizontal', 60, 100, 'serie-b', ['goias', 'vila-nova']),

  // ── Série B
  club('sport', 'Sport', 'Sport Club do Recife', 'SPT', 'Recife', 'PE', 'Ilha do Retiro', 26418, [RED, BLACK], 'horizontal', 73, 190, 'serie-b', ['nautico', 'santa-cruz']),
  club('ceara', 'Ceará', 'Ceará Sporting Club', 'CEA', 'Fortaleza', 'CE', 'Castelão', 63903, [BLACK, WHITE], 'vertical', 71, 180, 'serie-b', ['fortaleza', 'ferroviario-ce']),
  club('goias', 'Goiás', 'Goiás Esporte Clube', 'GOI', 'Goiânia', 'GO', 'Serrinha', 14450, [DARK_GREEN, WHITE], 'solid', 66, 130, 'serie-b', ['vila-nova', 'atletico-go']),
  club('coritiba', 'Coritiba', 'Coritiba Foot Ball Club', 'CFC', 'Curitiba', 'PR', 'Couto Pereira', 40502, [WHITE, '#00543c'], 'band', 71, 160, 'serie-a', ['athletico-pr', 'parana']),
  club('america-mg', 'América-MG', 'América Futebol Clube', 'AME', 'Belo Horizonte', 'MG', 'Independência', 23018, [GREEN, BLACK, WHITE], 'band', 64, 110, 'serie-b', ['atletico-mg', 'cruzeiro']),
  club('ponte-preta', 'Ponte Preta', 'Associação Atlética Ponte Preta', 'PON', 'Campinas', 'SP', 'Moisés Lucarelli', 19722, [WHITE, BLACK], 'sash', 60, 65, 'serie-b', ['guarani']),
  club('guarani', 'Guarani', 'Guarani Futebol Clube', 'GUA', 'Campinas', 'SP', 'Brinco de Ouro', 29130, [GREEN, WHITE], 'solid', 58, 55, 'serie-c', ['ponte-preta']),
  club('novorizontino', 'Novorizontino', 'Grêmio Novorizontino', 'NOV', 'Novo Horizonte', 'SP', 'Jorge Ismael de Biasi', 16000, [YELLOW, BLACK], 'vertical', 54, 55, 'serie-b', ['mirassol']),
  club('mirassol', 'Mirassol', 'Mirassol Futebol Clube', 'MIR', 'Mirassol', 'SP', 'Maião', 15000, [YELLOW, GREEN], 'vertical', 56, 70, 'serie-a', ['novorizontino']),
  club('avai', 'Avaí', 'Avaí Futebol Clube', 'AVA', 'Florianópolis', 'SC', 'Ressacada', 17800, [BLUE, WHITE], 'vertical', 60, 75, 'serie-b', ['figueirense', 'criciuma']),
  club('chapecoense', 'Chapecoense', 'Associação Chapecoense de Futebol', 'CHA', 'Chapecó', 'SC', 'Arena Condá', 20089, [GREEN, WHITE], 'solid', 58, 65, 'serie-a', ['joinville']),
  club('crb', 'CRB', 'Clube de Regatas Brasil', 'CRB', 'Maceió', 'AL', 'Rei Pelé', 17126, [RED, WHITE], 'horizontal', 54, 45, 'serie-b', ['csa']),
  club('vila-nova', 'Vila Nova', 'Vila Nova Futebol Clube', 'VIL', 'Goiânia', 'GO', 'OBA', 6500, [RED, WHITE], 'solid', 55, 45, 'serie-b', ['goias', 'atletico-go']),
  club('operario-pr', 'Operário-PR', 'Operário Ferroviário Esporte Clube', 'OPE', 'Ponta Grossa', 'PR', 'Germano Krüger', 10632, [BLACK, WHITE], 'vertical', 52, 40, 'serie-b', ['coritiba']),
  club('paysandu', 'Paysandu', 'Paysandu Sport Club', 'PAY', 'Belém', 'PA', 'Curuzu', 16200, [SKY, WHITE], 'vertical', 63, 65, 'serie-c', ['remo', 'tuna-luso']),
  club('remo', 'Remo', 'Clube do Remo', 'REM', 'Belém', 'PA', 'Baenão', 13792, [NAVY, WHITE], 'solid', 63, 65, 'serie-a', ['paysandu', 'tuna-luso']),
  club('cuiaba', 'Cuiabá', 'Cuiabá Esporte Clube', 'CUI', 'Cuiabá', 'MT', 'Arena Pantanal', 44000, [YELLOW, GREEN], 'horizontal', 58, 85, 'serie-b', []),
  club('amazonas', 'Amazonas', 'Amazonas Futebol Clube', 'AMZ', 'Manaus', 'AM', 'Arena da Amazônia', 44300, [YELLOW, BLACK], 'vertical', 50, 35, 'serie-c', ['manaus']),
  club('ferroviaria', 'Ferroviária', 'Associação Ferroviária de Esportes', 'AFE', 'Araraquara', 'SP', 'Fonte Luminosa', 20000, [GRENA, WHITE], 'solid', 50, 35, 'serie-c', []),
  club('botafogo-sp', 'Botafogo-SP', 'Botafogo Futebol Clube', 'BFC', 'Ribeirão Preto', 'SP', 'Santa Cruz', 29292, [RED, WHITE, BLACK], 'tricolor', 52, 45, 'serie-b', []),

  // ── Série C
  club('nautico', 'Náutico', 'Clube Náutico Capibaribe', 'NAU', 'Recife', 'PE', 'Aflitos', 22856, [RED, WHITE], 'vertical', 58, 45, 'serie-b', ['sport', 'santa-cruz']),
  club('santa-cruz', 'Santa Cruz', 'Santa Cruz Futebol Clube', 'SCZ', 'Recife', 'PE', 'Arruda', 60044, [BLACK, WHITE, RED], 'band', 57, 30, 'serie-c', ['sport', 'nautico']),
  club('figueirense', 'Figueirense', 'Figueirense Futebol Clube', 'FIG', 'Florianópolis', 'SC', 'Orlando Scarpelli', 19584, [BLACK, WHITE], 'vertical', 54, 30, 'serie-c', ['avai', 'criciuma']),
  club('londrina', 'Londrina', 'Londrina Esporte Clube', 'LEC', 'Londrina', 'PR', 'Estádio do Café', 30000, [SKY, WHITE], 'solid', 48, 20, 'serie-b', ['operario-pr']),
  club('ypiranga-rs', 'Ypiranga', 'Ypiranga Futebol Clube', 'YPI', 'Erechim', 'RS', 'Colosso da Lagoa', 22000, [YELLOW, GREEN], 'band', 44, 15, 'serie-c', []),
  club('sao-bernardo', 'São Bernardo', 'São Bernardo Futebol Clube', 'SBF', 'São Bernardo do Campo', 'SP', 'Primeiro de Maio', 15159, [YELLOW, BLACK], 'vertical', 47, 25, 'serie-b', ['santo-andre']),
  club('volta-redonda', 'Volta Redonda', 'Volta Redonda Futebol Clube', 'VRD', 'Volta Redonda', 'RJ', 'Raulino de Oliveira', 20255, [YELLOW, BLACK, WHITE], 'vertical', 46, 20, 'serie-c', []),
  club('confianca', 'Confiança', 'Associação Desportiva Confiança', 'CON', 'Aracaju', 'SE', 'Batistão', 15575, [BLUE, WHITE], 'solid', 44, 12, 'serie-c', ['sergipe']),
  club('abc', 'ABC', 'ABC Futebol Clube', 'ABC', 'Natal', 'RN', 'Frasqueirão', 18000, [BLACK, WHITE], 'solid', 50, 20, 'serie-d', ['america-rn']),
  club('botafogo-pb', 'Botafogo-PB', 'Botafogo Futebol Clube (PB)', 'BPB', 'João Pessoa', 'PB', 'Almeidão', 25770, [BLACK, WHITE, RED], 'vertical', 45, 12, 'serie-c', ['treze', 'campinense']),
  club('caxias', 'Caxias', 'Sociedade Esportiva e Recreativa Caxias do Sul', 'CAX', 'Caxias do Sul', 'RS', 'Centenário', 22132, [GRENA, WHITE], 'solid', 45, 12, 'serie-c', ['juventude']),
  club('brusque', 'Brusque', 'Brusque Futebol Clube', 'BRU', 'Brusque', 'SC', 'Augusto Bauer', 5000, [YELLOW, RED, GREEN], 'tricolor', 42, 10, 'serie-c', []),
  club('tombense', 'Tombense', 'Tombense Futebol Clube', 'TOM', 'Tombos', 'MG', 'Antônio Guimarães de Almeida', 3050, [RED, WHITE], 'solid', 40, 10, 'serie-d', []),
  club('athletic-mg', 'Athletic', 'Athletic Club', 'ATH', 'São João del-Rei', 'MG', 'Joaquim Portugal', 6000, [BLACK, WHITE], 'vertical', 40, 10, 'serie-b', []),
  club('ituano', 'Ituano', 'Ituano Futebol Clube', 'ITU', 'Itu', 'SP', 'Novelli Júnior', 18560, [RED, BLACK], 'horizontal', 46, 20, 'serie-c', []),
  club('floresta', 'Floresta', 'Floresta Esporte Clube', 'FLO', 'Fortaleza', 'CE', 'Presidente Vargas', 20262, [GREEN, WHITE], 'solid', 38, 6, 'serie-c', []),
  club('maringa', 'Maringá', 'Maringá Futebol Clube', 'MFC', 'Maringá', 'PR', 'Willie Davids', 21600, [BLUE, WHITE], 'band', 40, 8, 'serie-c', ['londrina']),
  club('csa', 'CSA', 'Centro Sportivo Alagoano', 'CSA', 'Maceió', 'AL', 'Rei Pelé', 17126, [BLUE, WHITE], 'vertical', 48, 15, 'serie-d', ['crb']),
  club('sampaio-correa', 'Sampaio Corrêa', 'Sampaio Corrêa Futebol Clube', 'SAM', 'São Luís', 'MA', 'Castelão (MA)', 40149, [YELLOW, GREEN, RED], 'tricolor', 45, 12, 'serie-d', ['moto-club']),
  club('ferroviario-ce', 'Ferroviário', 'Ferroviário Atlético Clube', 'FEC', 'Fortaleza', 'CE', 'Presidente Vargas', 20262, [RED, BLACK, WHITE], 'band', 42, 8, 'serie-d', ['ceara', 'fortaleza']),

  club('barra-sc', 'Barra-SC', 'Barra Futebol Clube', 'BAR', 'Itajaí', 'SC', 'Arena Barra', 5000, [BLUE, WHITE], 'solid', 40, 8, 'serie-c', []),
  club('itabaiana', 'Itabaiana', 'Associação Olímpica de Itabaiana', 'ITA', 'Itabaiana', 'SE', 'Etelvino Mendonça', 11000, [BLUE, RED, WHITE], 'band', 40, 6, 'serie-c', ['confianca', 'sergipe']),
  club('maranhao', 'Maranhão', 'Maranhão Atlético Clube', 'MAC', 'São Luís', 'MA', 'Castelão (MA)', 40149, [BLUE, RED, WHITE], 'tricolor', 40, 6, 'serie-c', ['sampaio-correa', 'moto-club']),

  // ── Série D
  club('portuguesa', 'Portuguesa', 'Associação Portuguesa de Desportos', 'POR', 'São Paulo', 'SP', 'Canindé', 21004, [RED, GREEN, WHITE], 'band', 55, 30, 'serie-d', ['juventus-sp']),
  club('santo-andre', 'Santo André', 'Esporte Clube Santo André', 'SAA', 'Santo André', 'SP', 'Bruno José Daniel', 15157, [SKY, WHITE], 'solid', 44, 10, 'serie-d', ['sao-bernardo']),
  club('parana', 'Paraná Clube', 'Paraná Clube', 'PRC', 'Curitiba', 'PR', 'Vila Capanema', 20083, [BLUE, RED, WHITE], 'tricolor', 48, 10, 'serie-d', ['coritiba', 'athletico-pr']),
  club('juventus-sp', 'Juventus-SP', 'Clube Atlético Juventus', 'JTS', 'São Paulo', 'SP', 'Rua Javari', 4000, [GRENA, WHITE], 'solid', 42, 6, 'serie-d', ['portuguesa']),
  club('xv-piracicaba', 'XV de Piracicaba', 'Esporte Clube XV de Novembro', 'XVP', 'Piracicaba', 'SP', 'Barão de Serra Negra', 18000, [BLACK, WHITE], 'vertical', 40, 6, 'serie-d', []),
  club('inter-limeira', 'Inter de Limeira', 'Associação Atlética Internacional', 'INL', 'Limeira', 'SP', 'Major José Levy Sobrinho', 18000, [BLACK, WHITE], 'vertical', 42, 8, 'serie-c', []),
  club('america-rn', 'América-RN', 'América Futebol Clube (RN)', 'AMR', 'Natal', 'RN', 'Arena das Dunas', 31375, [RED, WHITE], 'solid', 45, 8, 'serie-d', ['abc']),
  club('treze', 'Treze', 'Treze Futebol Clube', 'TRE', 'Campina Grande', 'PB', 'Amigão', 19000, [BLACK, WHITE], 'vertical', 42, 5, 'serie-d', ['campinense', 'botafogo-pb']),
  club('campinense', 'Campinense', 'Campinense Clube', 'CPN', 'Campina Grande', 'PB', 'Amigão', 19000, [RED, BLACK], 'horizontal', 42, 5, 'serie-d', ['treze', 'botafogo-pb']),
  club('rio-branco-ac', 'Rio Branco-AC', 'Rio Branco Football Club', 'RBA', 'Rio Branco', 'AC', 'Arena da Floresta', 20000, [RED, WHITE], 'band', 36, 3, 'serie-d', []),
  club('tuna-luso', 'Tuna Luso', 'Tuna Luso Brasileira', 'TUN', 'Belém', 'PA', 'Francisco Vasques', 8000, [GREEN, RED, WHITE], 'cross', 38, 4, 'serie-d', ['paysandu', 'remo']),
  club('joinville', 'Joinville', 'Joinville Esporte Clube', 'JEC', 'Joinville', 'SC', 'Arena Joinville', 22000, [RED, BLACK, WHITE], 'tricolor', 44, 8, 'serie-d', ['chapecoense', 'criciuma']),
  club('brasil-pelotas', 'Brasil de Pelotas', 'Grêmio Esportivo Brasil', 'BRP', 'Pelotas', 'RS', 'Bento Freitas', 18000, [RED, BLACK], 'horizontal', 42, 6, 'serie-d', []),
  club('anapolis', 'Anápolis', 'Anápolis Futebol Clube', 'ANA', 'Anápolis', 'GO', 'Jonas Duarte', 15000, [RED, WHITE], 'solid', 38, 4, 'serie-c', []),
  club('aparecidense', 'Aparecidense', 'Associação Atlética Aparecidense', 'APA', 'Aparecida de Goiânia', 'GO', 'Annibal Batista de Toledo', 5000, [BLUE, WHITE], 'diagonal', 40, 5, 'serie-d', []),
  club('gama', 'Gama', 'Sociedade Esportiva do Gama', 'GAM', 'Gama', 'DF', 'Bezerrão', 20310, [GREEN, WHITE], 'solid', 38, 4, 'serie-d', []),
  club('moto-club', 'Moto Club', 'Moto Club de São Luís', 'MOT', 'São Luís', 'MA', 'Castelão (MA)', 40149, [RED, BLACK], 'horizontal', 40, 5, 'serie-d', ['sampaio-correa']),
  club('river-pi', 'River-PI', 'River Atlético Clube', 'RPI', 'Teresina', 'PI', 'Albertão', 44200, [RED, WHITE, BLACK], 'band', 36, 3, 'serie-d', []),
  club('sergipe', 'Sergipe', 'Club Sportivo Sergipe', 'SER', 'Aracaju', 'SE', 'Batistão', 15575, [RED, WHITE], 'solid', 38, 4, 'serie-d', ['confianca']),
  club('manaus', 'Manaus', 'Manaus Futebol Clube', 'MAN', 'Manaus', 'AM', 'Arena da Amazônia', 44300, [RED, YELLOW], 'halves', 40, 6, 'serie-d', ['amazonas']),
  club('nova-iguacu', 'Nova Iguaçu', 'Nova Iguaçu Futebol Clube', 'NIG', 'Nova Iguaçu', 'RJ', 'Laranjão', 4000, [ORANGE, WHITE], 'solid', 40, 6, 'serie-d', []),
  club('marcilio-dias', 'Marcílio Dias', 'Clube Náutico Marcílio Dias', 'MDI', 'Itajaí', 'SC', 'Gigantão das Avenidas', 6000, [RED, NAVY], 'vertical', 36, 3, 'serie-d', []),

  // ── Sul-americanos (Libertadores)
  club('river-plate', 'River Plate', 'Club Atlético River Plate', 'RIV', 'Buenos Aires', 'ARG', 'Más Monumental', 85018, [WHITE, RED], 'sash', 95, 1500, 'sul-americano', ['boca-juniors'], 'ARG'),
  club('boca-juniors', 'Boca Juniors', 'Club Atlético Boca Juniors', 'BOC', 'Buenos Aires', 'ARG', 'La Bombonera', 54000, ['#00337f', YELLOW], 'band', 95, 1200, 'sul-americano', ['river-plate'], 'ARG'),
  club('racing', 'Racing', 'Racing Club', 'RAC', 'Avellaneda', 'ARG', 'El Cilindro', 51389, [SKY, WHITE], 'vertical', 82, 400, 'sul-americano', [], 'ARG'),
  club('estudiantes', 'Estudiantes', 'Club Estudiantes de La Plata', 'EST', 'La Plata', 'ARG', 'Jorge Luis Hirschi', 32530, [RED, WHITE], 'vertical', 78, 250, 'sul-americano', [], 'ARG'),
  club('penarol', 'Peñarol', 'Club Atlético Peñarol', 'PEÑ', 'Montevidéu', 'URU', 'Campeón del Siglo', 40000, [YELLOW, BLACK], 'vertical', 85, 200, 'sul-americano', ['nacional'], 'URU'),
  club('nacional', 'Nacional', 'Club Nacional de Football', 'NAC', 'Montevidéu', 'URU', 'Gran Parque Central', 34000, [WHITE, '#00337f', RED], 'tricolor', 84, 200, 'sul-americano', ['penarol'], 'URU'),
  club('olimpia', 'Olimpia', 'Club Olimpia', 'OLI', 'Assunção', 'PAR', 'Manuel Ferreira', 25000, [WHITE, BLACK], 'band', 80, 120, 'sul-americano', ['cerro-porteno'], 'PAR'),
  club('cerro-porteno', 'Cerro Porteño', 'Club Cerro Porteño', 'CCP', 'Assunção', 'PAR', 'La Nueva Olla', 45000, ['#c8102e', '#003da5'], 'vertical', 78, 120, 'sul-americano', ['olimpia'], 'PAR'),
  club('colo-colo', 'Colo-Colo', 'Club Social y Deportivo Colo-Colo', 'COL', 'Santiago', 'CHI', 'Monumental David Arellano', 47000, [WHITE, BLACK], 'solid', 80, 180, 'sul-americano', [], 'CHI'),
  club('ldu-quito', 'LDU', 'Liga Deportiva Universitaria', 'LDU', 'Quito', 'EQU', 'Rodrigo Paz Delgado', 41575, [WHITE, RED, '#003da5'], 'band', 80, 150, 'sul-americano', [], 'EQU'),
  club('independiente-del-valle', 'Independiente del Valle', 'Independiente del Valle', 'IDV', 'Sangolquí', 'EQU', 'Banco Guayaquil', 12000, [BLACK, '#003da5'], 'vertical', 77, 120, 'sul-americano', [], 'EQU'),
  club('atletico-nacional', 'Atlético Nacional', 'Club Atlético Nacional', 'ATN', 'Medellín', 'COL', 'Atanasio Girardot', 40943, [GREEN, WHITE], 'vertical', 82, 200, 'sul-americano', [], 'COL'),
]

const BY_ID = new Map(REAL_CLUBS.map((c) => [c.id, c]))

export const getRealClub = (id: string | null | undefined): RealClub | undefined => (id ? BY_ID.get(id) : undefined)

export const realClubsOf = (division: RealClubDivision): RealClub[] => REAL_CLUBS.filter((c) => c.division === division)

/** Clubes brasileiros de um estado (todas as divisões), do maior para o menor. */
export const realClubsOfState = (state: string): RealClub[] =>
  REAL_CLUBS.filter((c) => c.country === 'BRA' && c.state === state).sort((a, b) => b.prestige - a.prestige)

export const SOUTH_AMERICAN_CLUBS: RealClub[] = realClubsOf('sul-americano')

/** É clássico? Rivalidade declarada (em qualquer sentido) ou mesma cidade. */
export const isRealDerby = (a: RealClub, b: RealClub): boolean =>
  a.rivals.includes(b.id) || b.rivals.includes(a.id) || (a.country === b.country && a.city === b.city)

/** "Gigante em crise": clube de massa que o jogo entrega endividado e pressionado. */
export const isGiant = (c: RealClub): boolean => c.prestige >= 84 && c.country === 'BRA'

/** Escala que converte receita real (R$ milhões) para a economia do jogo. */
export const GAME_ECONOMY_SCALE = 0.025

export const gameBudget = (c: RealClub): number => Math.round(c.budgetMillions * 1_000_000 * GAME_ECONOMY_SCALE)

export const LEAGUE_DIVISIONS: LeagueDivisionId[] = ['serie-a', 'serie-b', 'serie-c', 'serie-d']

/** Nomes populares dos clássicos (par de ids em ordem alfabética → nome). */
const DERBY_NAMES: Record<string, string> = {
  'flamengo|fluminense': 'Fla-Flu',
  'flamengo|vasco': 'Clássico dos Milhões',
  'botafogo|flamengo': 'Clássico da Rivalidade',
  'fluminense|vasco': 'Clássico dos Gigantes',
  'botafogo|fluminense': 'Clássico Vovô',
  'botafogo|vasco': 'Clássico da Amizade',
  'corinthians|palmeiras': 'Dérbi Paulista',
  'corinthians|sao-paulo': 'Majestoso',
  'palmeiras|sao-paulo': 'Choque-Rei',
  'santos|sao-paulo': 'San-São',
  'corinthians|santos': 'Clássico Alvinegro',
  'palmeiras|santos': 'Clássico da Saudade',
  'gremio|internacional': 'Gre-Nal',
  'atletico-mg|cruzeiro': 'Clássico Mineiro',
  'bahia|vitoria': 'Ba-Vi',
  'athletico-pr|coritiba': 'Atletiba',
  'paysandu|remo': 'Re-Pa',
  'nautico|sport': 'Clássico dos Clássicos',
  'santa-cruz|sport': 'Clássico das Multidões',
  'ceara|fortaleza': 'Clássico-Rei',
  'avai|figueirense': 'Clássico da Capital',
  'guarani|ponte-preta': 'Dérbi Campineiro',
  'caxias|juventude': 'Ca-Ju',
  'campinense|treze': 'Clássico dos Maiorais',
  'abc|america-rn': 'Clássico-Rei do RN',
  'boca-juniors|river-plate': 'Superclásico',
  'nacional|penarol': 'Clássico Uruguaio',
  'cerro-porteno|olimpia': 'Superclássico Paraguaio',
}

/** Nome do clássico entre dois clubes reais, quando o confronto tem apelido popular. */
export const derbyName = (a: string | null | undefined, b: string | null | undefined): string | null => {
  if (!a || !b) return null
  const key = [a, b].sort().join('|')
  return DERBY_NAMES[key] ?? null
}
