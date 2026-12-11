import type { BadgePattern } from '../../types/clubs'
import type { ClubColors } from '../../types/president'

/**
 * Clubes que disputam os Estaduais além dos que já estão no banco nacional (Séries A a D).
 * Servem de cenário esportivo (tabela, jogos, mercado amador): nomes reais de clubes tradicionais
 * de cada estado, com cores e prestígio aproximados. Nenhum esquema ou escândalo usa esses clubes.
 */
export interface StateClub {
  id: string
  name: string
  short: string
  city: string
  state: string
  colors: ClubColors
  /** 1 a 100, na mesma escala dos clubes nacionais (estes ficam entre 22 e 40). */
  prestige: number
}

type Row = [id: string, name: string, short: string, city: string, primary: string, secondary: string, prestige: number, pattern?: BadgePattern]

const RED = '#d4111e'
const BLACK = '#111111'
const WHITE = '#fafafa'
const GREEN = '#00843d'
const BLUE = '#0050a8'
const NAVY = '#0b2a5b'
const SKY = '#5bc2e7'
const YELLOW = '#ffd100'
const GRENA = '#7a0026'
const ORANGE = '#f58220'

const ROWS: Record<string, Row[]> = {
  AC: [
    ['atletico-acreano', 'Atlético Acreano', 'ACR', 'Rio Branco', BLUE, WHITE, 32],
    ['independencia-ac', 'Independência', 'IND', 'Rio Branco', RED, WHITE, 30],
    ['galvez', 'Galvez', 'GAL', 'Rio Branco', GREEN, WHITE, 28],
    ['humaita-ac', 'Humaitá', 'HUM', 'Porto Acre', YELLOW, BLACK, 26],
    ['placido-de-castro', 'Plácido de Castro', 'PLC', 'Plácido de Castro', GREEN, YELLOW, 25],
    ['andira-ac', 'Andirá', 'AND', 'Rio Branco', BLUE, YELLOW, 24],
    ['santa-cruz-ac', 'Santa Cruz-AC', 'SCA', 'Rio Branco', RED, BLACK, 24],
  ],
  AL: [
    ['asa', 'ASA', 'ASA', 'Arapiraca', BLACK, WHITE, 38, 'vertical'],
    ['cse', 'CSE', 'CSE', 'Palmeira dos Índios', RED, WHITE, 30],
    ['murici', 'Murici', 'MUR', 'Murici', BLUE, WHITE, 28],
    ['coruripe', 'Coruripe', 'COR', 'Coruripe', GREEN, YELLOW, 29],
    ['cruzeiro-al', 'Cruzeiro-AL', 'CRU', 'Arapiraca', BLUE, WHITE, 27],
    ['penedense', 'Penedense', 'PEN', 'Penedo', RED, BLACK, 25],
  ],
  AM: [
    ['nacional-am', 'Nacional-AM', 'NAC', 'Manaus', BLUE, WHITE, 36],
    ['princesa-do-solimoes', 'Princesa do Solimões', 'PRI', 'Manacapuru', RED, BLACK, 30],
    ['sao-raimundo-am', 'São Raimundo-AM', 'SRA', 'Manaus', SKY, WHITE, 32],
    ['fast-clube', 'Fast Clube', 'FAS', 'Manaus', RED, WHITE, 30],
    ['manauara', 'Manauara', 'MNR', 'Manaus', ORANGE, BLACK, 26],
    ['parintins', 'Parintins', 'PAR', 'Parintins', BLUE, RED, 24],
  ],
  BA: [
    ['jacuipense', 'Jacuipense', 'JAC', 'Riachão do Jacuípe', RED, BLUE, 34],
    ['juazeirense', 'Juazeirense', 'JUA', 'Juazeiro', BLACK, YELLOW, 34],
    ['atletico-alagoinhas', 'Atlético de Alagoinhas', 'ATL', 'Alagoinhas', RED, WHITE, 33],
    ['bahia-de-feira', 'Bahia de Feira', 'BFE', 'Feira de Santana', BLUE, RED, 32, 'tricolor'],
    ['barcelona-ilheus', 'Barcelona de Ilhéus', 'BAR', 'Ilhéus', GRENA, BLUE, 28],
    ['jequie', 'Jequié', 'JEQ', 'Jequié', GREEN, WHITE, 26],
  ],
  CE: [
    ['iguatu', 'Iguatu', 'IGU', 'Iguatu', RED, WHITE, 30],
    ['maracana-ce', 'Maracanã-CE', 'MAR', 'Maracanaú', BLUE, YELLOW, 30],
    ['caucaia', 'Caucaia', 'CAU', 'Caucaia', GREEN, WHITE, 28],
    ['horizonte', 'Horizonte', 'HOR', 'Horizonte', RED, YELLOW, 28],
  ],
  DF: [
    ['brasiliense', 'Brasiliense', 'BRS', 'Taguatinga', YELLOW, GREEN, 38],
    ['ceilandia', 'Ceilândia', 'CEI', 'Ceilândia', RED, BLACK, 33],
    ['capital-df', 'Capital', 'CAP', 'Brasília', BLUE, WHITE, 32],
    ['real-brasilia', 'Real Brasília', 'RBR', 'Brasília', BLUE, YELLOW, 30],
    ['brasilia', 'Brasília', 'BSB', 'Brasília', RED, WHITE, 28],
    ['paranoa', 'Paranoá', 'PNO', 'Paranoá', BLUE, WHITE, 25],
    ['sobradinho', 'Sobradinho', 'SOB', 'Sobradinho', RED, WHITE, 25],
  ],
  GO: [
    ['goiania', 'Goiânia', 'GOI', 'Goiânia', BLACK, WHITE, 32, 'vertical'],
    ['crac', 'CRAC', 'CRA', 'Catalão', RED, WHITE, 32],
    ['inhumas', 'Inhumas', 'INH', 'Inhumas', GREEN, WHITE, 26],
  ],
  MA: [
    ['iape', 'IAPE', 'IAP', 'São Luís', RED, WHITE, 30],
    ['imperatriz', 'Imperatriz', 'IMP', 'Imperatriz', BLUE, WHITE, 32],
    ['pinheiro', 'Pinheiro', 'PIN', 'Pinheiro', GREEN, WHITE, 26],
    ['juventude-samas', 'Juventude Samas', 'JUV', 'São Mateus do Maranhão', GREEN, YELLOW, 26],
    ['tuntum', 'Tuntum', 'TUN', 'Tuntum', BLUE, RED, 24],
  ],
  MG: [
    ['pouso-alegre', 'Pouso Alegre', 'POU', 'Pouso Alegre', RED, BLACK, 34],
    ['uberlandia', 'Uberlândia', 'UBE', 'Uberlândia', GREEN, WHITE, 34],
    ['villa-nova-mg', 'Villa Nova', 'VIL', 'Nova Lima', RED, WHITE, 33],
  ],
  MT: [
    ['mixto', 'Mixto', 'MIX', 'Cuiabá', BLACK, WHITE, 34],
    ['operario-vg', 'Operário-VG', 'OPE', 'Várzea Grande', RED, WHITE, 32],
    ['luverdense', 'Luverdense', 'LUV', 'Lucas do Rio Verde', GREEN, WHITE, 34],
    ['uniao-rondonopolis', 'União Rondonópolis', 'UNI', 'Rondonópolis', RED, WHITE, 30],
    ['primavera-mt', 'Primavera', 'PRM', 'Primavera do Leste', GREEN, WHITE, 26],
    ['sinop', 'Sinop', 'SIN', 'Sinop', RED, WHITE, 28],
    ['nova-mutum', 'Nova Mutum', 'NMU', 'Nova Mutum', BLUE, WHITE, 26],
  ],
  PA: [
    ['aguia-de-maraba', 'Águia de Marabá', 'AGU', 'Marabá', NAVY, WHITE, 34],
    ['cameta', 'Cametá', 'CAM', 'Cametá', BLUE, WHITE, 30],
    ['bragantino-pa', 'Bragantino-PA', 'BRG', 'Bragança', RED, BLACK, 28],
    ['castanhal', 'Castanhal', 'CAS', 'Castanhal', BLACK, YELLOW, 28],
    ['canaa', 'Canaã', 'CAN', 'Canaã dos Carajás', GREEN, YELLOW, 26],
  ],
  PB: [
    ['sousa', 'Sousa', 'SOU', 'Sousa', GREEN, YELLOW, 32],
    ['nacional-de-patos', 'Nacional de Patos', 'NAP', 'Patos', BLUE, WHITE, 28],
    ['serra-branca', 'Serra Branca', 'SEB', 'Serra Branca', GREEN, WHITE, 26],
    ['atletico-pb', 'Atlético-PB', 'ATC', 'Cajazeiras', RED, WHITE, 28],
    ['csp', 'CSP', 'CSP', 'João Pessoa', BLUE, YELLOW, 26],
  ],
  PE: [
    ['retro', 'Retrô', 'RET', 'Camaragibe', BLUE, YELLOW, 34],
    ['central-pe', 'Central', 'CEN', 'Caruaru', BLACK, WHITE, 32, 'vertical'],
    ['afogados', 'Afogados', 'AFO', 'Afogados da Ingazeira', BLUE, RED, 28],
    ['maguary', 'Maguary', 'MAG', 'Bonito', GREEN, WHITE, 26],
    ['petrolina', 'Petrolina', 'PET', 'Petrolina', RED, WHITE, 28],
  ],
  PI: [
    ['altos', 'Altos', 'ALT', 'Altos', BLUE, YELLOW, 32],
    ['fluminense-pi', 'Fluminense-PI', 'FLU', 'Teresina', GRENA, GREEN, 30, 'tricolor'],
    ['parnahyba', 'Parnahyba', 'PHB', 'Parnaíba', BLACK, WHITE, 30],
    ['piaui', 'Piauí', 'PIA', 'Teresina', RED, WHITE, 28],
    ['oeirense', 'Oeirense', 'OEI', 'Oeiras', GREEN, WHITE, 25],
    ['4-de-julho', '4 de Julho', 'QJU', 'Piripiri', RED, BLUE, 26],
    ['corisabba', 'Corisabbá', 'COR', 'Floriano', BLUE, WHITE, 24],
  ],
  PR: [
    ['cianorte', 'Cianorte', 'CIA', 'Cianorte', BLUE, WHITE, 34],
    ['fc-cascavel', 'FC Cascavel', 'CAS', 'Cascavel', NAVY, YELLOW, 34],
  ],
  RJ: [
    ['bangu', 'Bangu', 'BAN', 'Rio de Janeiro', RED, WHITE, 38, 'vertical'],
    ['madureira', 'Madureira', 'MAD', 'Rio de Janeiro', YELLOW, BLUE, 34, 'tricolor'],
    ['portuguesa-rj', 'Portuguesa-RJ', 'POR', 'Rio de Janeiro', RED, GREEN, 32],
    ['boavista-rj', 'Boavista', 'BOA', 'Saquarema', GREEN, WHITE, 32],
  ],
  RN: [
    ['potiguar-mossoro', 'Potiguar de Mossoró', 'POT', 'Mossoró', RED, WHITE, 32],
    ['santa-cruz-rn', 'Santa Cruz de Natal', 'SCN', 'Natal', RED, BLACK, 28],
    ['globo-fc', 'Globo FC', 'GLO', 'Ceará-Mirim', BLUE, YELLOW, 30],
    ['forca-e-luz', 'Força e Luz', 'FEL', 'Natal', RED, BLACK, 26],
    ['laguna-rn', 'Laguna', 'LAG', 'Tibau do Sul', BLUE, WHITE, 26],
    ['baraunas', 'Baraúnas', 'BAR', 'Mossoró', BLUE, WHITE, 30],
  ],
  RS: [
    ['sao-jose-rs', 'São José-RS', 'SJO', 'Porto Alegre', BLUE, WHITE, 36],
    ['novo-hamburgo', 'Novo Hamburgo', 'NOV', 'Novo Hamburgo', BLUE, WHITE, 34],
    ['avenida', 'Avenida', 'AVE', 'Santa Cruz do Sul', GREEN, WHITE, 32],
    ['guarany-de-bage', 'Guarany de Bagé', 'GUA', 'Bagé', RED, WHITE, 30],
  ],
  SC: [['hercilio-luz', 'Hercílio Luz', 'HER', 'Tubarão', GREEN, WHITE, 30]],
  SE: [
    ['lagarto', 'Lagarto', 'LAG', 'Lagarto', GREEN, WHITE, 28],
    ['falcon', 'Falcon', 'FAL', 'Barra dos Coqueiros', BLACK, YELLOW, 26],
    ['dorense', 'Dorense', 'DOR', 'Nossa Senhora das Dores', BLUE, WHITE, 26],
    ['maruinense', 'Maruinense', 'MRU', 'Maruim', RED, WHITE, 24],
    ['frei-paulistano', 'Frei Paulistano', 'FRE', 'Frei Paulo', BLUE, YELLOW, 25],
  ],
}

export const STATE_CLUBS: StateClub[] = Object.entries(ROWS).flatMap(([state, rows]) =>
  rows.map(([id, name, short, city, primary, secondary, prestige, pattern]) => ({
    id: `st-${id}`,
    name,
    short,
    city,
    state,
    prestige,
    colors: { primary, secondary, pattern: pattern ?? 'diagonal' },
  })),
)

const BY_ID = new Map(STATE_CLUBS.map((c) => [c.id, c]))

export const getStateClub = (id: string | null | undefined): StateClub | undefined => (id ? BY_ID.get(id) : undefined)

export const stateClubsOf = (state: string): StateClub[] => STATE_CLUBS.filter((c) => c.state === state)

/** Nome do campeonato estadual de cada UF. */
export const ESTADUAL_NAMES: Record<string, string> = {
  AC: 'Campeonato Acreano',
  AL: 'Campeonato Alagoano',
  AM: 'Campeonato Amazonense',
  BA: 'Campeonato Baiano',
  CE: 'Campeonato Cearense',
  DF: 'Campeonato Brasiliense',
  GO: 'Campeonato Goiano',
  MA: 'Campeonato Maranhense',
  MG: 'Campeonato Mineiro',
  MT: 'Campeonato Mato-Grossense',
  PA: 'Campeonato Paraense',
  PB: 'Campeonato Paraibano',
  PE: 'Campeonato Pernambucano',
  PI: 'Campeonato Piauiense',
  PR: 'Campeonato Paranaense',
  RJ: 'Campeonato Carioca',
  RN: 'Campeonato Potiguar',
  RS: 'Campeonato Gaúcho',
  SC: 'Campeonato Catarinense',
  SE: 'Campeonato Sergipano',
  SP: 'Campeonato Paulista',
}

export const estadualName = (state: string): string => ESTADUAL_NAMES[state] ?? `Campeonato Estadual (${state})`
