import type { Personality } from '../../types/football'
import type { CareerEventCategory, CareerEventDef, CareerTierId } from '../../types/playerCareer'
import { getCareerTier } from './tiers'

/**
 * Eventos de vestiário e de vida. Todos os personagens são inventados (técnicos, colegas,
 * empresários, influencers, jornalistas). Clubes e atletas reais nunca aparecem aqui:
 * o texto fala em "o clube", "o capitão", "o rival".
 */
export const CAREER_EVENTS: CareerEventDef[] = [
  // ─── Vestiário ────────────────────────────────────────────────────────────
  {
    id: 'trote-novato',
    category: 'vestiario',
    title: 'Trote do novato',
    text: 'Na primeira semana, o veterano Toninho Brasa manda você cantar em cima da mesa do refeitório.',
    weight: 8,
    cooldownWeeks: 0,
    condition: { minTier: 'base', requiresContract: true },
    choices: [
      { id: 'cantar', label: 'Cantar o pagode inteiro', effects: { status: { relacaoElenco: 10, moral: 3 } }, result: 'O elenco aplaude de pé. Você virou "o cantor" da concentração.' },
      { id: 'recusar', label: 'Recusar com educação', effects: { status: { relacaoElenco: -6, disciplina: 2 } }, result: 'Toninho fecha a cara. O grupo acha você metido.' },
    ],
  },
  {
    id: 'panelinha',
    category: 'vestiario',
    title: 'A panelinha do fundão',
    text: 'Os mais antigos do elenco reclamam do técnico em grupo de mensagens e chamam você para assinar um "manifesto".',
    weight: 5,
    cooldownWeeks: 30,
    condition: { minTier: 'serie-d', requiresContract: true },
    choices: [
      { id: 'assinar', label: 'Assinar junto', effects: { status: { relacaoElenco: 8, relacaoTecnico: -12 } }, risk: { chance: 0.4, effects: { status: { relacaoTecnico: -10, moral: -5 } }, text: 'O print vazou e o técnico leu seu nome na lista.' }, result: 'Você ganhou moral com os antigos.' },
      { id: 'ficar-fora', label: 'Ficar de fora', effects: { status: { relacaoElenco: -5, relacaoTecnico: 4 } }, result: 'Você segue neutro. O fundão te chama de "puxa-saco".' },
      { id: 'avisar-capitao', label: 'Conversar com o capitão', effects: { status: { relacaoElenco: 2, relacaoTecnico: 2, disciplina: 2 } }, result: 'O capitão esfria a crise e lembra de você na hora de escalar o grupo.' },
    ],
  },
  {
    id: 'bronca-tecnico',
    category: 'vestiario',
    title: 'Bronca no intervalo',
    text: 'O Professor Adilson Catraca grita no seu ouvido no vestiário: "Você não marcou ninguém!"',
    weight: 7,
    cooldownWeeks: 12,
    condition: { minTier: 'base', requiresContract: true },
    choices: [
      { id: 'ouvir', label: 'Ouvir e voltar mordendo', effects: { status: { relacaoTecnico: 4, disciplina: 3, moral: -2 } }, result: 'No segundo tempo você roubou três bolas. O técnico bateu nas suas costas.' },
      { id: 'responder', label: 'Responder na lata', effects: { status: { relacaoTecnico: -12, moral: 3 } }, risk: { chance: 0.35, effects: { status: { relacaoTecnico: -8 } }, text: 'Você foi substituído e afastado por uma semana.' }, result: 'O vestiário ficou em silêncio. Ninguém fala assim com o professor.' },
    ],
  },
  {
    id: 'cobrar-penalti',
    category: 'vestiario',
    title: 'Quem bate o pênalti?',
    text: 'Pênalti aos 44 do segundo tempo, jogo empatado. O batedor oficial está nervoso e olha para você.',
    weight: 5,
    cooldownWeeks: 15,
    condition: { minTier: 'base', requiresContract: true },
    choices: [
      { id: 'pegar-bola', label: 'Pegar a bola', effects: { status: { fama: 2 } }, risk: { chance: 0.25, effects: { status: { moral: -12, relacaoTorcida: -8, fama: -2 } }, text: 'O goleiro pegou. A torcida não perdoa.' }, result: 'Gol! Você corre para a torcida e vira herói da rodada.' },
      { id: 'deixar', label: 'Deixar com o batedor oficial', effects: { status: { relacaoElenco: 3, relacaoTecnico: 2 } }, result: 'Ele bate e converte. O grupo respeita a hierarquia.' },
    ],
  },
  {
    id: 'mentor-veterano',
    category: 'vestiario',
    title: 'Conselho do veterano',
    text: 'O lateral Juarez Pimenta, 35 anos e 600 jogos, oferece ficar depois do treino para te ensinar a se posicionar.',
    weight: 6,
    cooldownWeeks: 0,
    condition: { minTier: 'base', maxTier: 'serie-a', requiresContract: true, maxAge: 23 },
    choices: [
      { id: 'aceitar', label: 'Aceitar as aulas', effects: { status: { energia: -10, disciplina: 5, relacaoElenco: 4 }, attributes: { marcacao: 1, passe: 1 }, potential: 1 }, result: 'Três semanas depois você lê o jogo de outro jeito.' },
      { id: 'agradecer', label: 'Agradecer e ir embora', effects: { status: { relacaoElenco: -2 } }, result: 'Juarez dá de ombros. "Juventude…"' },
    ],
  },
  {
    id: 'dupla-entrosada',
    category: 'vestiario',
    title: 'Parceria de ataque',
    text: 'O centroavante Dudu Marreta propõe treinar tabelinhas extras com você durante a semana.',
    weight: 5,
    cooldownWeeks: 20,
    condition: { minTier: 'base', requiresContract: true },
    choices: [
      { id: 'topar', label: 'Topar', effects: { status: { energia: -8, relacaoElenco: 6 }, attributes: { passe: 1, finalizacao: 1 } }, result: 'A dupla vira assunto: "parece que jogam juntos desde a várzea".' },
      { id: 'sozinho', label: 'Prefiro treinar sozinho', effects: { status: { relacaoElenco: -3 } }, result: 'Dudu acha estranho, mas segue a vida.' },
    ],
  },
  // ─── Vida pessoal e família ───────────────────────────────────────────────
  {
    id: 'mae-doente',
    category: 'familia',
    title: 'Ligação de casa',
    text: 'Sua mãe está internada e o hospital público tem fila. A família pede ajuda.',
    weight: 4,
    cooldownWeeks: 0,
    condition: { minTier: 'varzea' },
    choices: [
      { id: 'pagar-particular', label: 'Pagar o hospital particular', cashCost: 3000, effects: { cash: -3000, status: { moral: 6 } }, result: 'Ela se recupera rápido e manda áudio chorando de orgulho.' },
      { id: 'ir-visitar', label: 'Ir visitar e faltar ao treino', effects: { status: { moral: 4, relacaoTecnico: -6, energia: -10 } }, result: 'A família agradece. O técnico nem tanto.' },
      { id: 'focar', label: 'Mandar mensagem e seguir focado', effects: { status: { moral: -10, disciplina: 2 } }, result: 'Você treina, mas a cabeça está longe.' },
    ],
  },
  {
    id: 'primo-negocio',
    category: 'vida',
    title: 'O primo do negócio',
    text: 'O primo Jefinho tem um "investimento garantido": uma franquia de açaí que "não tem como dar errado".',
    weight: 5,
    cooldownWeeks: 40,
    condition: { minTier: 'serie-d' },
    choices: [
      { id: 'investir', label: 'Investir R$ 20 mil', cashCost: 20000, effects: { cash: -20000 }, risk: { chance: 0.65, effects: { status: { moral: -6 } }, text: 'A franquia fechou em três meses. Jefinho sumiu do grupo da família.' }, result: 'Contra todas as previsões, o açaí deu certo e devolveu o dinheiro com lucro.' },
      { id: 'negar', label: 'Dizer não', effects: { status: { moral: -2, disciplina: 2 } }, result: 'O almoço de domingo ficou estranho, mas o dinheiro ficou na conta.' },
    ],
  },
  {
    id: 'saudade-de-casa',
    category: 'vida',
    title: 'Saudade de casa',
    text: 'No alojamento, longe de todo mundo, você pensa em largar tudo e voltar para o bairro.',
    weight: 6,
    cooldownWeeks: 25,
    condition: { minTier: 'base', maxTier: 'serie-c', maxAge: 20 },
    choices: [
      { id: 'ligar', label: 'Ligar para a família toda noite', effects: { status: { moral: 6, energia: -3 } }, result: 'A voz da sua avó resolve mais do que qualquer psicólogo.' },
      { id: 'aguentar', label: 'Engolir o choro e treinar', effects: { status: { moral: -4, disciplina: 4 } }, result: 'Você fica mais casca-grossa, mas mais calado.' },
    ],
  },
  {
    id: 'namoro-famosa',
    category: 'vida',
    title: 'Romance com influencer',
    text: 'A influencer Kamyla Glow (2 milhões de seguidores) curtiu todas as suas fotos e mandou mensagem.',
    weight: 4,
    cooldownWeeks: 0,
    condition: { minTier: 'serie-b', minFame: 35 },
    choices: [
      { id: 'assumir', label: 'Assumir o namoro', effects: { status: { fama: 6, moral: 6, disciplina: -4 }, followers: 80000, flag: 'namoro-influencer' }, risk: { chance: 0.3, effects: { status: { moral: -10, fama: 2 } }, text: 'O término foi ao vivo nos stories. Semana pesada.' }, result: 'Vocês viram o casal do momento nas redes.' },
      { id: 'discreto', label: 'Manter discreto', effects: { status: { moral: 3 } }, result: 'Ninguém fica sabendo. Por enquanto.' },
    ],
  },
  {
    id: 'aniversario-avo',
    category: 'familia',
    title: 'Aniversário de 80 anos da avó',
    text: 'A festa é no sábado, véspera de jogo decisivo, a 400 km de distância.',
    weight: 3,
    cooldownWeeks: 0,
    condition: { minTier: 'base', requiresContract: true },
    choices: [
      { id: 'ir-voltar', label: 'Ir e voltar de madrugada', effects: { status: { moral: 10, energia: -25, condicao: -6 } }, result: 'Ela chorou ao ver você chegar. Você jogou cansado, mas feliz.' },
      { id: 'video', label: 'Fazer chamada de vídeo', effects: { status: { moral: -3, disciplina: 2 } }, result: 'Ela entende. Você promete um gol para ela.' },
    ],
  },
  // ─── Balada ───────────────────────────────────────────────────────────────
  {
    id: 'flagra-balada',
    category: 'balada',
    title: 'Flagrado na balada',
    text: 'Um perfil de fofoca postou vídeo seu dançando às 4h da manhã, dois dias antes do jogo.',
    weight: 6,
    cooldownWeeks: 10,
    condition: { minTier: 'serie-d', maxDiscipline: 55, minFame: 10 },
    choices: [
      { id: 'pedir-desculpas', label: 'Pedir desculpas no vestiário', effects: { status: { relacaoTecnico: -3, relacaoElenco: 2, disciplina: 4, fama: -1 } }, result: 'O grupo aceita. O técnico avisa que é a última vez.' },
      { id: 'negar', label: 'Dizer que o vídeo é antigo', effects: { status: { relacaoTecnico: -6, relacaoTorcida: -6 } }, risk: { chance: 0.5, effects: { status: { relacaoTorcida: -10, fama: -2 } }, text: 'Alguém achou a data no story original. Virou meme.' }, result: 'A desculpa colou, pelo menos na imprensa.' },
      { id: 'assumir-marra', label: 'Assumir e mandar a torcida cuidar da vida', effects: { status: { fama: 4, relacaoTorcida: -15, disciplina: -6 }, followers: 20000 }, result: 'Os seguidores adoram; a arquibancada, não.' },
    ],
  },
  {
    id: 'camarote-roubada',
    category: 'balada',
    title: 'Convite de camarote suspeito',
    text: 'Um "empresário da noite" fictício, o Lelo Bombom, oferece camarote de graça e uma "parceria" que ninguém explica direito.',
    weight: 4,
    cooldownWeeks: 30,
    condition: { minTier: 'serie-c', minFame: 20 },
    choices: [
      { id: 'recusar', label: 'Recusar e ir para casa', effects: { status: { disciplina: 5 } }, result: 'Semanas depois, Lelo Bombom aparece no noticiário policial. Você dormiu tranquilo.' },
      { id: 'aceitar', label: 'Aceitar só o camarote', effects: { status: { moral: 6, fama: 2, disciplina: -5 } }, risk: { chance: 0.45, effects: { status: { fama: -6, relacaoTorcida: -10, disciplina: -8 } }, text: 'Sua foto com Lelo Bombom estampa a reportagem da operação policial.' }, result: 'Noite boa, nenhuma consequência. Desta vez.' },
    ],
  },
  {
    id: 'resenha-concentracao',
    category: 'balada',
    title: 'Resenha na concentração',
    text: 'Os colegas querem jogar baralho até tarde na concentração antes da final.',
    weight: 5,
    cooldownWeeks: 15,
    condition: { minTier: 'base', requiresContract: true },
    choices: [
      { id: 'jogar', label: 'Ficar na resenha', effects: { status: { relacaoElenco: 6, energia: -12 } }, result: 'Você perdeu dez reais e ganhou cinco amigos.' },
      { id: 'dormir', label: 'Dormir cedo', effects: { status: { energia: 10, relacaoElenco: -2, disciplina: 2 } }, result: 'Descansado, você voa em campo.' },
    ],
  },
  // ─── Imprensa ─────────────────────────────────────────────────────────────
  {
    id: 'entrevista-polemica',
    category: 'imprensa',
    title: 'Microfone na zona mista',
    text: 'Depois da derrota, o repórter Edgar Bolacha pergunta se o técnico perdeu o vestiário.',
    weight: 6,
    cooldownWeeks: 10,
    condition: { minTier: 'serie-d', requiresContract: true },
    choices: [
      { id: 'cliche', label: '"Agora é levantar a cabeça e trabalhar"', effects: { status: { relacaoTecnico: 2 } }, result: 'Resposta sem manchete. Missão cumprida.' },
      { id: 'sincero', label: 'Admitir que o clima está ruim', effects: { status: { fama: 3, relacaoTecnico: -10, relacaoElenco: -4 } }, result: 'Manchete em todos os portais. O técnico recorta e cola no mural.' },
      { id: 'defender', label: 'Defender o técnico com unhas e dentes', effects: { status: { relacaoTecnico: 8, relacaoTorcida: -3 } }, result: 'O técnico agradece em particular.' },
    ],
  },
  {
    id: 'apelido-imprensa',
    category: 'imprensa',
    title: 'Ganhou um apelido',
    text: 'Um narrador da rádio local começa a te chamar de "Foguete do Subúrbio".',
    weight: 4,
    cooldownWeeks: 0,
    condition: { minTier: 'serie-d', minFame: 12 },
    choices: [
      { id: 'abracar', label: 'Abraçar o apelido', effects: { status: { fama: 4, moral: 3 }, followers: 3000 }, result: 'Vira estampa de camiseta no camelô da porta do estádio.' },
      { id: 'ignorar', label: 'Ignorar', effects: {}, result: 'O apelido some em duas semanas.' },
    ],
  },
  {
    id: 'mesa-redonda',
    category: 'imprensa',
    title: 'Convite para a mesa redonda',
    text: 'Um programa esportivo de domingo à noite quer você ao vivo no estúdio.',
    weight: 4,
    cooldownWeeks: 20,
    condition: { minTier: 'serie-b', minFame: 30 },
    choices: [
      { id: 'ir', label: 'Ir ao programa', effects: { status: { fama: 5, energia: -10 }, followers: 15000 }, risk: { chance: 0.2, effects: { status: { relacaoTorcida: -6 } }, text: 'Você elogiou o rival sem querer e a torcida ficou brava.' }, result: 'Simpático e bem-humorado: você vira o queridinho da bancada.' },
      { id: 'recusar', label: 'Recusar e descansar', effects: { status: { energia: 5 } }, result: 'Domingo no sofá. Tudo certo.' },
    ],
  },
  // ─── Redes sociais ────────────────────────────────────────────────────────
  {
    id: 'post-antigo',
    category: 'redes',
    title: 'Post antigo resgatado',
    text: 'Um perfil anônimo resgata um tuíte seu de quando tinha 14 anos zoando o clube onde você joga hoje.',
    weight: 4,
    cooldownWeeks: 0,
    condition: { minTier: 'serie-c', minFollowers: 10000 },
    choices: [
      { id: 'pedir-desculpas', label: 'Pedir desculpas em vídeo', effects: { status: { relacaoTorcida: 4, fama: 1 } }, result: 'A torcida aceita: "todo mundo foi moleque um dia".' },
      { id: 'apagar', label: 'Apagar a conta antiga e ficar quieto', effects: { status: { relacaoTorcida: -6 } }, result: 'O print já tinha rodado o país.' },
    ],
  },
  {
    id: 'viral-golaco',
    category: 'redes',
    title: 'Seu golaço viralizou',
    text: 'O gol de bicicleta no jogo da base passou de 5 milhões de visualizações.',
    weight: 4,
    cooldownWeeks: 30,
    condition: { minTier: 'varzea', maxTier: 'serie-c' },
    choices: [
      { id: 'aproveitar', label: 'Fazer collab com perfis de futebol', effects: { status: { fama: 6, energia: -5 }, followers: 40000 }, result: 'Seu nome aparece na timeline de olheiros do país inteiro.' },
      { id: 'humilde', label: 'Agradecer e seguir', effects: { status: { fama: 3, disciplina: 2 }, followers: 10000 }, result: 'Humildade que a comissão técnica nota.' },
    ],
  },
  {
    id: 'hater',
    category: 'redes',
    title: 'Ataque de haters',
    text: 'Depois de um jogo ruim, sua caixa de comentários vira um tribunal.',
    weight: 6,
    cooldownWeeks: 12,
    condition: { minTier: 'serie-d', minFollowers: 5000 },
    choices: [
      { id: 'responder', label: 'Responder um por um', effects: { status: { moral: -6, disciplina: -3, fama: 2 } }, result: 'Briga até as duas da manhã. Ninguém ganhou.' },
      { id: 'desligar', label: 'Desligar o celular por uma semana', effects: { status: { moral: 4, energia: 5 } }, result: 'Paz. O próximo jogo é melhor.' },
    ],
  },
  // ─── Mercado ──────────────────────────────────────────────────────────────
  {
    id: 'empresario-assedio',
    category: 'mercado',
    title: 'Empresário na porta',
    text: 'Um empresário fictício de óculos escuros, o Rubão Pastinha, aparece no campo da várzea com um contrato pronto.',
    weight: 7,
    cooldownWeeks: 0,
    condition: { minTier: 'varzea', maxTier: 'base', maxAge: 19 },
    choices: [
      { id: 'assinar', label: 'Assinar com ele', effects: { status: { moral: 4 }, flag: 'agente:rubao-pastinha' }, result: 'Rubão promete peneira em clube grande "já na semana que vem".' },
      { id: 'mostrar-mae', label: 'Mostrar o contrato para a mãe', effects: { status: { disciplina: 3 } }, result: 'Sua mãe risca metade das cláusulas. Rubão vai embora resmungando.' },
    ],
  },
  {
    id: 'sondagem-rival',
    category: 'mercado',
    title: 'Sondagem do rival',
    text: 'O maior rival do seu clube faz uma sondagem por você. A notícia vaza.',
    weight: 4,
    cooldownWeeks: 30,
    condition: { minTier: 'serie-c', requiresContract: true, minFame: 25 },
    choices: [
      { id: 'desmentir', label: 'Desmentir e beijar o escudo', effects: { status: { relacaoTorcida: 8, relacaoTecnico: 2 } }, result: 'A torcida estende faixa com seu nome.' },
      { id: 'silencio', label: 'Ficar em silêncio', effects: { status: { relacaoTorcida: -8, fama: 3 } }, result: 'O silêncio vira manchete: "fulano não descarta o rival".' },
    ],
  },
  {
    id: 'luvas-por-fora',
    category: 'mercado',
    title: 'Proposta "por fora"',
    text: 'Um intermediário fictício, o Doutor Valdecir, promete luvas maiores se parte do pagamento for "por fora", numa consultoria de fachada.',
    weight: 3,
    cooldownWeeks: 40,
    condition: { minTier: 'serie-c' },
    choices: [
      { id: 'recusar', label: 'Recusar e exigir tudo no contrato', effects: { status: { disciplina: 6 } }, result: 'O Doutor Valdecir some. Seu contrato fica limpo.' },
      { id: 'aceitar', label: 'Aceitar o dinheiro por fora', effects: { cash: 40000, status: { disciplina: -10 } }, risk: { chance: 0.35, effects: { cash: -60000, status: { fama: -8, relacaoTorcida: -12 } }, text: 'A consultoria de fachada caiu numa investigação fiscal. Multa e manchete.' }, result: 'O dinheiro caiu. Ninguém perguntou nada. Ainda.' },
    ],
  },
  // ─── Saúde ────────────────────────────────────────────────────────────────
  {
    id: 'dor-coxa',
    category: 'saude',
    title: 'Fisgada na coxa',
    text: 'No aquecimento, você sente a posterior da coxa repuxar.',
    weight: 6,
    cooldownWeeks: 8,
    condition: { minTier: 'varzea' },
    choices: [
      { id: 'avisar', label: 'Avisar o departamento médico', effects: { injuryWeeks: 1, status: { condicao: 4, disciplina: 2 } }, result: 'Uma semana de tratamento e você volta inteiro.' },
      { id: 'jogar', label: 'Jogar assim mesmo', effects: { status: { relacaoTecnico: 2 } }, risk: { chance: 0.5, effects: { injuryWeeks: 5, status: { moral: -8 } }, text: 'Estiramento no primeiro pique. Cinco semanas fora.' }, result: 'A dor passou no segundo tempo. Sorte.' },
    ],
  },
  {
    id: 'suplemento-duvidoso',
    category: 'saude',
    title: 'Suplemento milagroso',
    text: 'Um vendedor fictício de academia oferece um suplemento importado "que todo atleta usa".',
    weight: 4,
    cooldownWeeks: 0,
    condition: { minTier: 'base' },
    choices: [
      { id: 'recusar', label: 'Perguntar ao médico do clube', effects: { status: { disciplina: 4 } }, result: 'O médico arregala os olhos: substância proibida. Você escapou de um doping.' },
      { id: 'tomar', label: 'Tomar escondido', effects: { status: { condicao: 5 } }, risk: { chance: 0.6, effects: { injuryWeeks: 8, status: { fama: -10, disciplina: -20, relacaoTorcida: -15 } }, text: 'Exame antidoping positivo. Suspensão e manchete nacional.' }, result: 'Nada no exame desta vez. O frio na barriga fica.' },
    ],
  },
  {
    id: 'exame-cardiaco',
    category: 'saude',
    title: 'Check-up completo',
    text: 'O clube oferece uma bateria de exames de pré-temporada com tecnologia nova.',
    weight: 3,
    cooldownWeeks: 40,
    condition: { minTier: 'serie-c', requiresContract: true },
    choices: [
      { id: 'fazer', label: 'Fazer tudo', effects: { status: { condicao: 6, energia: -5 }, potential: 1 }, result: 'Ajuste na carga de treino e na alimentação: corpo mais preparado.' },
      { id: 'pular', label: 'Pular, está tudo bem', effects: { status: { energia: 5 } }, result: 'Você economiza uma manhã.' },
    ],
  },
]

const BY_ID = new Map(CAREER_EVENTS.map((e) => [e.id, e]))

export const getCareerEvent = (id: string): CareerEventDef | undefined => BY_ID.get(id)

export const CAREER_EVENT_CATEGORY_LABELS: Record<CareerEventCategory, string> = {
  vestiario: 'Vestiário',
  vida: 'Vida pessoal',
  familia: 'Família',
  imprensa: 'Imprensa',
  redes: 'Redes sociais',
  balada: 'Balada',
  mercado: 'Mercado',
  saude: 'Saúde',
}

/** Situação do atleta usada para filtrar eventos (montada pela store do Ciclo 22). */
export interface CareerEventContext {
  tier: CareerTierId
  age: number
  fame: number
  discipline: number
  followers: number
  personality: Personality
  hasContract: boolean
  flags: readonly string[]
  /** Semana absoluta da carreira (para cooldown). */
  absoluteWeek: number
  /** Semana absoluta em que o evento pode voltar; 0 = nunca mais (eventos únicos já vistos). */
  cooldowns: Readonly<Record<string, number>>
}

export const isCareerEventEligible = (event: CareerEventDef, ctx: CareerEventContext): boolean => {
  const c = event.condition
  const tierIndex = getCareerTier(ctx.tier).index
  if (c.minTier && tierIndex < getCareerTier(c.minTier).index) return false
  if (c.maxTier && tierIndex > getCareerTier(c.maxTier).index) return false
  if (c.minAge !== undefined && ctx.age < c.minAge) return false
  if (c.maxAge !== undefined && ctx.age > c.maxAge) return false
  if (c.minFame !== undefined && ctx.fame < c.minFame) return false
  if (c.maxDiscipline !== undefined && ctx.discipline > c.maxDiscipline) return false
  if (c.minFollowers !== undefined && ctx.followers < c.minFollowers) return false
  if (c.personalities && !c.personalities.includes(ctx.personality)) return false
  if (c.requiresContract && !ctx.hasContract) return false
  if (c.requiresFlag && !ctx.flags.includes(c.requiresFlag)) return false
  if (c.blockedByFlag && ctx.flags.includes(c.blockedByFlag)) return false
  const until = ctx.cooldowns[event.id]
  if (until !== undefined && (until === 0 || ctx.absoluteWeek < until)) return false
  return true
}

/** Sorteia um evento elegível pelo peso (ou `null` se nenhum couber). `roll` em [0, 1). */
export const pickCareerEvent = (ctx: CareerEventContext, roll: number): CareerEventDef | null => {
  const pool = CAREER_EVENTS.filter((e) => isCareerEventEligible(e, ctx))
  const total = pool.reduce((s, e) => s + e.weight, 0)
  if (total <= 0) return null
  let r = Math.min(0.999999, Math.max(0, roll)) * total
  for (const e of pool) {
    r -= e.weight
    if (r < 0) return e
  }
  return pool[pool.length - 1] ?? null
}

/** Cooldown a gravar depois que o evento acontece (0 = único). */
export const careerEventCooldownAfter = (event: CareerEventDef, absoluteWeek: number): number =>
  event.cooldownWeeks === 0 ? 0 : absoluteWeek + event.cooldownWeeks
