import type {
  UltrasEventDef,
  UltrasLeaderStyle,
  UltrasRankId,
  UltrasWingId,
} from '../../types/ultras'
import { getUltrasRank } from './ranks'

/**
 * Eventos da semana. Todos os personagens são inventados (coordenadores, dirigentes genéricos,
 * jornalistas, policiais, torcedores). Clubes reais nunca aparecem no texto: fala-se em "o clube",
 * "o rival", "a diretoria". Confusão e violência só aparecem como algo a evitar, e a escolha
 * de entrar nela sempre dá calor, sanção e perda de imagem.
 */
export const ULTRAS_EVENTS: UltrasEventDef[] = [
  // ─── Arquibancada ─────────────────────────────────────────────────────────
  {
    id: 'vento-bandeirao',
    category: 'arquibancada',
    title: 'Vento contra o bandeirão',
    text: 'Rajada forte na hora do aquecimento. Tião Lona avisa que o bandeirão pode rasgar se subir agora.',
    weight: 6,
    cooldownWeeks: 10,
    condition: { minRank: 'organizada' },
    choices: [
      { id: 'adiar', label: 'Subir só no segundo tempo', effects: { status: { festa: 1, organizacao: 2 } }, result: 'O vento acalmou e o bandeirão subiu no gol de empate. Foto perfeita.' },
      { id: 'subir-mesmo-assim', label: 'Subir no apito inicial', effects: { status: { festa: 3 } }, risk: { chance: 0.45, effects: { status: { festa: -4, unidade: -3 }, materials: { bandeirao: -1 } }, text: 'Rasgou de ponta a ponta. Vai precisar de um novo.' }, result: 'Subiu tremendo, mas subiu.' },
    ],
  },
  {
    id: 'setor-vazio',
    category: 'arquibancada',
    title: 'Horário ingrato',
    text: 'Jogo marcado para as 19h de uma quarta-feira chuvosa. A previsão é setor vazio.',
    weight: 7,
    cooldownWeeks: 6,
    condition: {},
    choices: [
      { id: 'mutirao', label: 'Convocar mutirão de presença', effects: { status: { respeito: 3, energia: -10, unidade: 2 } }, result: 'Setor com cara de domingo. O time agradeceu na saída.' },
      { id: 'ingresso-solidario', label: 'Bancar ingresso para quem não pode', cashCost: 1_500, effects: { cash: -1_500, status: { imagemPublica: 3, festa: 2 }, members: 10 }, result: 'Arquibancada cheia e dez sócios novos.' },
      { id: 'liberar', label: 'Liberar a galera', effects: { status: { festa: -2 } }, result: 'Pouca gente, pouco canto. Ninguém morreu por isso.' },
    ],
  },
  {
    id: 'canto-ofensivo',
    category: 'arquibancada',
    title: 'Canto que passa do ponto',
    text: 'Um grupo puxa um canto ofensivo contra o rival. A TV capta o som e o árbitro avisa que vai relatar em súmula.',
    weight: 6,
    cooldownWeeks: 8,
    condition: {},
    choices: [
      { id: 'cortar', label: 'Cortar no megafone e puxar outro', effects: { status: { imagemPublica: 4, calor: -2, unidade: -2 } }, result: 'A bateria entrou por cima e o canto morreu. A imprensa elogiou a postura.' },
      { id: 'ignorar', label: 'Fingir que não ouviu', effects: { status: { calor: 8, imagemPublica: -5 } }, risk: { chance: 0.4, effects: { status: { calor: 8, relacaoDiretoria: -5 }, cash: -3_000 }, text: 'Súmula, multa ao clube e a diretoria repassou a conta para a organizada.' }, result: 'A súmula saiu com o nome do setor.' },
    ],
  },
  {
    id: 'crianca-perdida',
    category: 'arquibancada',
    title: 'Criança perdida no setor',
    text: 'No meio do jogo, uma menina de 7 anos se perde do pai no meio da bateria.',
    weight: 4,
    cooldownWeeks: 20,
    condition: {},
    choices: [
      { id: 'parar-bateria', label: 'Parar a bateria e anunciar no megafone', effects: { status: { imagemPublica: 6, unidade: 3, festa: -1 } }, result: 'Em dois minutos ela estava no colo do pai. O vídeo rodou o país.' },
      { id: 'chamar-seguranca', label: 'Levar até a segurança do estádio', effects: { status: { imagemPublica: 3, relacaoAutoridades: 3 } }, result: 'A segurança resolveu rápido e agradeceu a ajuda.' },
    ],
  },
  {
    id: 'pirotecnia-tentacao',
    category: 'arquibancada',
    title: 'Sinalizador escondido',
    text: 'Antes do clássico, Marquinho Megafone aparece com uma caixa de sinalizadores: "Vai ser a foto do ano!"',
    weight: 5,
    cooldownWeeks: 10,
    condition: { minRank: 'setor', derbyWeek: true },
    choices: [
      { id: 'recusar', label: 'Proibir e mandar a caixa embora', effects: { status: { relacaoAutoridades: 3, unidade: -2 } }, result: 'Marquinho resmungou, mas a festa saiu limpa.' },
      { id: 'liberar', label: 'Liberar os sinalizadores', effects: { status: { festa: 5, calor: 20, imagemPublica: -4 } }, risk: { chance: 0.5, effects: { status: { calor: 10, relacaoDiretoria: -8 }, cash: -8_000 }, text: 'Jogo paralisado, multa ao clube e inquérito aberto contra a organizada.' }, result: 'A imagem ficou linda. A fiscalização também achou.' },
    ],
  },
  // ─── Diretoria ────────────────────────────────────────────────────────────
  {
    id: 'ingresso-caro',
    category: 'diretoria',
    title: 'Ingresso nas alturas',
    text: 'A diretoria anuncia aumento de 60% no setor popular. O grupo da torcida explode.',
    weight: 6,
    cooldownWeeks: 20,
    condition: {},
    choices: [
      { id: 'negociar', label: 'Negociar meia-entrada para sócios', effects: { status: { relacaoDiretoria: 2, organizacao: 2, respeito: 2 } }, risk: { chance: 0.35, effects: { status: { relacaoDiretoria: -4, respeito: -3 } }, text: 'A diretoria não cedeu e a base achou a negociação mole.' }, result: 'Desconto de 30% para sócios da organizada.' },
      { id: 'boicote', label: 'Convocar boicote pacífico ao setor', effects: { status: { respeito: 4, relacaoDiretoria: -10, festa: -3 } }, result: 'Setor vazio por um jogo. Na semana seguinte, o preço voltou.' },
      { id: 'aceitar', label: 'Aceitar e seguir', effects: { status: { relacaoDiretoria: 4, unidade: -5 } }, result: 'A diretoria agradeceu. Metade da bateria não.' },
    ],
  },
  {
    id: 'sala-na-sede',
    category: 'diretoria',
    title: 'Sala na sede social',
    text: 'Um vice-presidente genérico oferece uma sala na sede social do clube, em troca de "apoio político" na eleição.',
    weight: 4,
    cooldownWeeks: 40,
    condition: { minRank: 'organizada' },
    choices: [
      { id: 'aceitar-sem-apoio', label: 'Aceitar a sala sem compromisso eleitoral', effects: { status: { relacaoDiretoria: -2, organizacao: 4 } }, risk: { chance: 0.5, effects: { status: { relacaoDiretoria: -6 } }, text: 'O vice retirou a oferta e espalhou que a organizada é ingrata.' }, result: 'A sala saiu, sem promessa nenhuma em ata.' },
      { id: 'recusar', label: 'Recusar: organizada não tem candidato', effects: { status: { respeito: 3, imagemPublica: 3, relacaoDiretoria: -3 } }, result: 'A base aplaudiu a independência.' },
    ],
  },
  {
    id: 'convite-camarote',
    category: 'diretoria',
    title: 'Convite para o camarote',
    text: 'O presidente do clube convida o líder para ver o jogo no camarote, longe do setor.',
    weight: 4,
    cooldownWeeks: 30,
    condition: { minRank: 'setor' },
    choices: [
      { id: 'ir', label: 'Ir ao camarote', effects: { status: { relacaoDiretoria: 6, respeito: -4, unidade: -4 } }, result: 'Salgadinho bom. Mas a foto de você de terno rodou no grupo.' },
      { id: 'ficar', label: 'Agradecer e ficar no setor', effects: { status: { respeito: 4, unidade: 3, relacaoDiretoria: -1 } }, result: '"Meu lugar é na arquibancada." A frase virou faixa.' },
    ],
  },
  {
    id: 'material-guardado',
    category: 'diretoria',
    title: 'Depósito no estádio',
    text: 'O clube oferece guardar o material da organizada num depósito do estádio, sem custo.',
    weight: 3,
    cooldownWeeks: 0,
    condition: { minRank: 'setor' },
    choices: [
      { id: 'aceitar', label: 'Aceitar e inventariar tudo', effects: { status: { organizacao: 5, relacaoDiretoria: 4 }, flag: 'deposito-estadio' }, result: 'Material conferido, etiquetado e guardado. Acabou o frete de toda semana.' },
      { id: 'recusar', label: 'Manter tudo na sede', effects: { status: { unidade: 2 } }, result: 'O acervo segue na sede, longe de qualquer pressão.' },
    ],
  },
  // ─── Autoridades ──────────────────────────────────────────────────────────
  {
    id: 'revista-demorada',
    category: 'autoridades',
    title: 'Revista que não acaba',
    text: 'A PM segura o material na revista e o jogo começa com o setor ainda na fila.',
    weight: 6,
    cooldownWeeks: 8,
    condition: { maxHeat: 70 },
    choices: [
      { id: 'dialogar', label: 'Chamar o oficial responsável e mostrar a autorização', effects: { status: { relacaoAutoridades: 4, organizacao: 2 } }, result: 'Material liberado aos 10 minutos. Combinaram chegada mais cedo no próximo jogo.' },
      { id: 'pressionar', label: 'Pressionar a fila no grito', effects: { status: { calor: 10, relacaoAutoridades: -8 } }, risk: { chance: 0.4, effects: { status: { calor: 10, imagemPublica: -5 } }, text: 'Tumulto no portão. A imprensa filmou e a promotoria abriu procedimento.' }, result: 'Entraram, mas a relação com a PM azedou.' },
    ],
  },
  {
    id: 'reuniao-promotoria',
    category: 'autoridades',
    title: 'Chamado da promotoria',
    text: 'A promotoria do torcedor convoca todas as organizadas para assinar um termo de conduta.',
    weight: 5,
    cooldownWeeks: 30,
    condition: { minRank: 'setor' },
    choices: [
      { id: 'assinar', label: 'Assinar e cumprir', effects: { status: { relacaoAutoridades: 8, calor: -10, unidade: -3 } }, result: 'Termo assinado. Calor lá embaixo e regras claras.' },
      { id: 'faltar', label: 'Não comparecer', effects: { status: { relacaoAutoridades: -10, calor: 12, respeito: 2 } }, result: 'A ausência foi registrada. A fiscalização vai ficar em cima.' },
    ],
  },
  {
    id: 'escolta-classico',
    category: 'autoridades',
    title: 'Rota combinada para o clássico',
    text: 'A PM propõe uma rota fixa para a torcida chegar ao estádio no clássico, longe da torcida rival.',
    weight: 5,
    cooldownWeeks: 6,
    condition: { derbyWeek: true },
    choices: [
      { id: 'seguir', label: 'Seguir a rota e avisar todo mundo', effects: { status: { relacaoAutoridades: 6, calor: -4, organizacao: 2 }, rivalTension: -5 }, result: 'Chegada tranquila, festa inteira e zero ocorrência.' },
      { id: 'rota-propria', label: 'Ir pelo caminho de sempre', effects: { status: { respeito: 1, relacaoAutoridades: -6, calor: 6 }, rivalTension: 10 }, risk: { chance: 0.35, effects: { status: { calor: 15, imagemPublica: -8 }, members: -30 }, text: 'O caminho cruzou com a torcida rival fictícia. A PM separou, mas houve detidos e a organizada foi punida.' }, result: 'Chegaram, mas a PM anotou tudo.' },
    ],
  },
  // ─── Imprensa ─────────────────────────────────────────────────────────────
  {
    id: 'reportagem-festa',
    category: 'imprensa',
    title: 'Reportagem especial',
    text: 'A jornalista Lia Prado, de um canal fictício de esportes, quer acompanhar a preparação de um mosaico.',
    weight: 5,
    cooldownWeeks: 20,
    condition: { minRank: 'setor' },
    choices: [
      { id: 'abrir-portas', label: 'Abrir a sede e os bastidores', effects: { status: { imagemPublica: 7, festa: 2 }, members: 25 }, result: 'Reportagem de 8 minutos no domingo. Choveu pedido de associação.' },
      { id: 'recusar', label: 'Recusar: festa não é espetáculo', effects: { status: { respeito: 2, imagemPublica: -2 } }, result: 'A raiz gostou. A imprensa achou a organizada fechada.' },
    ],
  },
  {
    id: 'fake-news',
    category: 'imprensa',
    title: 'Boato nas redes',
    text: 'Um perfil anônimo espalha que a organizada recebe dinheiro do clube por fora.',
    weight: 5,
    cooldownWeeks: 20,
    condition: { minMembers: 100 },
    choices: [
      { id: 'abrir-contas', label: 'Publicar extratos e balancete', effects: { status: { imagemPublica: 5, organizacao: 3, unidade: 3 } }, result: 'Os números calaram o perfil. Ninguém mais fala nisso.' },
      { id: 'responder-raiva', label: 'Responder com raiva nas redes', effects: { status: { imagemPublica: -4, unidade: 2 } }, risk: { chance: 0.3, effects: { status: { imagemPublica: -5, calor: 4 } }, text: 'A discussão virou ameaça de um membro e caiu no colo da organizada.' }, result: 'A treta rendeu engajamento, mas a dúvida ficou.' },
    ],
  },
  // ─── Interna ──────────────────────────────────────────────────────────────
  {
    id: 'racha-alas',
    category: 'interna',
    title: 'Ameaça de racha',
    text: 'Bateria e ala jovem discutem quem manda no setor. Neguinho do Surdo ameaça fundar outra torcida.',
    weight: 6,
    cooldownWeeks: 15,
    condition: { maxUnity: 45, minMembers: 80 },
    choices: [
      { id: 'assembleia', label: 'Convocar assembleia geral', effects: { status: { unidade: 10, energia: -15, organizacao: 2 }, wingMood: 8 }, result: 'Votação, abraço e churrasco. O racha ficou para outro dia.' },
      { id: 'afastar', label: 'Afastar o coordenador rebelde', effects: { status: { unidade: -4, organizacao: 3 }, members: -40, wingMood: -5 }, result: 'Quarenta membros saíram junto com ele.' },
      { id: 'ceder', label: 'Dar mais espaço à bateria', effects: { status: { unidade: 5, festa: 2 }, wingMood: 3 }, result: 'A bateria ganhou o centro do setor. A ala jovem ficou de cara feia.' },
    ],
  },
  {
    id: 'tesoureiro-sumiu',
    category: 'interna',
    title: 'Furo no caixa',
    text: 'A contadora voluntária Jéssica encontra R$ 4 mil sem comprovante na prestação de contas.',
    weight: 4,
    cooldownWeeks: 30,
    condition: { minRank: 'setor', minCash: 4_000 },
    choices: [
      { id: 'auditar', label: 'Auditoria e boletim de ocorrência', effects: { status: { organizacao: 5, imagemPublica: 2, unidade: -3 }, cash: -4_000 }, result: 'O responsável (um ex-diretor fictício da torcida) foi afastado e a polícia investiga.' },
      { id: 'abafar', label: 'Cobrir o rombo e não falar nada', effects: { cash: -4_000, status: { unidade: 1 } }, risk: { chance: 0.4, effects: { status: { imagemPublica: -8, unidade: -8, calor: 6 } }, text: 'A história vazou e todo mundo achou que você estava junto.' }, result: 'O caixa fechou. A dúvida, não.' },
    ],
  },
  {
    id: 'homenagem-fundador',
    category: 'interna',
    title: 'Homenagem ao fundador',
    text: 'Seu Arlindo, primeiro presidente da organizada, completa 80 anos.',
    weight: 3,
    cooldownWeeks: 0,
    condition: { minRank: 'setor' },
    choices: [
      { id: 'faixa', label: 'Faixa e canto em homenagem no jogo', cashCost: 500, effects: { cash: -500, status: { unidade: 8, respeito: 3, imagemPublica: 3 } }, result: 'Seu Arlindo chorou na arquibancada. O time inteiro foi abraçá-lo.' },
      { id: 'jantar', label: 'Jantar fechado na sede', effects: { status: { unidade: 4 } }, result: 'Noite de histórias e fotos antigas.' },
    ],
  },
  // ─── Rival ────────────────────────────────────────────────────────────────
  {
    id: 'provocacao-redes',
    category: 'rival',
    title: 'Provocação da organizada rival',
    text: 'A organizada rival (fictícia) posta um vídeo zombando do último mosaico de vocês.',
    weight: 6,
    cooldownWeeks: 8,
    condition: {},
    choices: [
      { id: 'resposta-festa', label: 'Responder com festa maior no próximo jogo', effects: { status: { festa: 3, energia: -10 }, rivalTension: 3 }, result: 'A resposta veio na arquibancada. O vídeo deles sumiu.' },
      { id: 'resposta-humor', label: 'Responder com humor e sem ofensa', effects: { status: { imagemPublica: 3, respeito: 1 }, rivalTension: -2 }, result: 'Meme de primeira. Até torcedor rival deu risada.' },
      { id: 'marcar-encontro', label: 'Marcar "acerto de contas"', effects: { status: { calor: 25, imagemPublica: -10, relacaoAutoridades: -10 }, rivalTension: 20 }, risk: { chance: 0.6, effects: { status: { calor: 20, respeito: -5 }, members: -80 }, text: 'A polícia chegou antes. Detidos, membros banidos e a organizada na manchete policial.' }, result: 'A conversa no grupo foi parar na mão da polícia. Péssima ideia.' },
    ],
  },
  {
    id: 'paz-entre-organizadas',
    category: 'rival',
    title: 'Pacto de paz',
    text: 'A federação propõe um pacto de não agressão entre as organizadas do estado, com festa conjunta.',
    weight: 4,
    cooldownWeeks: 40,
    condition: { minRank: 'organizada' },
    choices: [
      { id: 'assinar', label: 'Assinar e levar a bateria', effects: { status: { imagemPublica: 8, relacaoAutoridades: 8, calor: -10, respeito: -2 }, rivalTension: -20 }, result: 'Foto histórica: duas baterias rivais tocando juntas.' },
      { id: 'recusar', label: 'Recusar', effects: { status: { respeito: 2, relacaoAutoridades: -5 } }, result: 'A federação lamentou em nota.' },
    ],
  },
  // ─── Caravana ─────────────────────────────────────────────────────────────
  {
    id: 'onibus-quebrado',
    category: 'caravana',
    title: 'Ônibus quebrado na estrada',
    text: 'Pneu estourado a 300 km do estádio. O jogo começa em cinco horas.',
    weight: 6,
    cooldownWeeks: 8,
    condition: { awayWeek: true, minRank: 'setor' },
    choices: [
      { id: 'socorro', label: 'Pagar o socorro e seguir', cashCost: 1_200, effects: { cash: -1_200, status: { respeito: 2, organizacao: 1 } }, result: 'Chegaram no segundo tempo, cantando mais alto que todo mundo.' },
      { id: 'vaquinha', label: 'Vaquinha entre os passageiros', effects: { status: { unidade: 3, energia: -10 } }, result: 'Todo mundo deu dez reais. Chegaram no intervalo.' },
    ],
  },
  {
    id: 'parada-posto',
    category: 'caravana',
    title: 'Encontro no posto',
    text: 'Na parada do posto, um ônibus de torcedores de outro clube (fictícios) estaciona do lado.',
    weight: 5,
    cooldownWeeks: 10,
    condition: { awayWeek: true, minRank: 'setor' },
    choices: [
      { id: 'seguir', label: 'Recolher todo mundo e seguir viagem', effects: { status: { organizacao: 2, relacaoAutoridades: 2 } }, result: 'Cinco minutos depois a caravana já estava na estrada. Nada aconteceu.' },
      { id: 'chamar-pm', label: 'Avisar a polícia rodoviária', effects: { status: { relacaoAutoridades: 5, respeito: -1 } }, result: 'Uma viatura acompanhou os dois ônibus até a divisa.' },
      { id: 'provocar', label: 'Deixar a turma provocar', effects: { status: { calor: 15, imagemPublica: -8 } }, risk: { chance: 0.5, effects: { status: { calor: 15, relacaoAutoridades: -10 }, members: -25 }, text: 'Confusão no posto, ônibus retido e membros identificados e afastados.' }, result: 'O dono do posto chamou a polícia. A viagem atrasou duas horas.' },
    ],
  },
  {
    id: 'hospitalidade',
    category: 'caravana',
    title: 'Recepção do torcedor local',
    text: 'Na cidade do jogo, uma família de torcedores do clube que mora lá oferece almoço para a caravana.',
    weight: 4,
    cooldownWeeks: 12,
    condition: { awayWeek: true },
    choices: [
      { id: 'aceitar', label: 'Aceitar e levar faixa de presente', effects: { status: { unidade: 4, imagemPublica: 3 }, members: 6 }, result: 'Feijão, farofa e seis sócios novos no interior.' },
      { id: 'agradecer', label: 'Agradecer e seguir para o estádio', effects: { status: { organizacao: 1 } }, result: 'Pontualidade britânica na chegada.' },
    ],
  },
  // ─── Finanças ─────────────────────────────────────────────────────────────
  {
    id: 'patrocinio-suspeito',
    category: 'financas',
    title: 'Patrocínio generoso demais',
    text: 'Um empresário fictício, dono de uma "consultoria" sem endereço, oferece R$ 30 mil para estampar a marca no bandeirão.',
    weight: 4,
    cooldownWeeks: 30,
    condition: { minRank: 'setor' },
    choices: [
      { id: 'recusar', label: 'Recusar e registrar a oferta', effects: { status: { organizacao: 3, relacaoAutoridades: 3 } }, result: 'Meses depois, a tal consultoria apareceu numa operação policial. Ufa.' },
      { id: 'aceitar', label: 'Aceitar o dinheiro', effects: { cash: 30_000, status: { festa: 2 } }, risk: { chance: 0.55, effects: { status: { calor: 25, imagemPublica: -15, unidade: -6 }, cash: -20_000 }, text: 'A consultoria era fachada. A organizada foi intimada a depor e teve contas bloqueadas.' }, result: 'Bandeirão novo e caixa cheio. Por enquanto.' },
    ],
  },
  {
    id: 'marca-camisa',
    category: 'financas',
    title: 'Loja de material esportivo',
    text: 'Uma loja de bairro (fictícia) quer vender as camisas da organizada e dividir o lucro.',
    weight: 5,
    cooldownWeeks: 20,
    condition: {},
    choices: [
      { id: 'contrato', label: 'Fechar contrato com nota fiscal', effects: { cash: 3_000, status: { organizacao: 3 } }, result: 'Parceria registrada, comissão todo mês.' },
      { id: 'recusar', label: 'Manter a venda só entre os membros', effects: { status: { unidade: 2 } }, result: 'A camisa segue exclusiva de quem é sócio.' },
    ],
  },
  // ─── Comunidade ───────────────────────────────────────────────────────────
  {
    id: 'enchente-bairro',
    category: 'comunidade',
    title: 'Enchente no bairro',
    text: 'Chuva forte alaga o bairro onde fica a sede. Muitas famílias perderam tudo.',
    weight: 3,
    cooldownWeeks: 40,
    condition: {},
    choices: [
      { id: 'mutirao', label: 'Transformar a sede em ponto de doação', effects: { status: { imagemPublica: 10, unidade: 6, relacaoAutoridades: 5, energia: -20 }, members: 20 }, result: 'Caminhões de doação e voluntários de camisa da torcida. O bairro nunca esqueceu.' },
      { id: 'doar', label: 'Doar parte do caixa', cashCost: 3_000, effects: { cash: -3_000, status: { imagemPublica: 5, unidade: 3 } }, result: 'Doação entregue à defesa civil com recibo.' },
    ],
  },
  {
    id: 'escola-pintura',
    category: 'comunidade',
    title: 'Muro da escola',
    text: 'A diretora de uma escola pública pede ajuda para pintar o muro, pichado há meses.',
    weight: 4,
    cooldownWeeks: 30,
    condition: { requiresWing: 'social' },
    choices: [
      { id: 'pintar', label: 'Mutirão de pintura com as cores da escola', cashCost: 800, effects: { cash: -800, status: { imagemPublica: 6, relacaoAutoridades: 3, unidade: 2 } }, result: 'Muro novo e a molecada da escola ajudando a pintar.' },
      { id: 'recusar', label: 'Não dá agora', effects: {}, result: 'Quem sabe no próximo mês.' },
    ],
  },
  // ─── Time ─────────────────────────────────────────────────────────────────
  {
    id: 'sequencia-derrotas',
    category: 'time',
    title: 'Sequência de derrotas',
    text: 'Quatro derrotas seguidas. Parte da torcida quer protestar no aeroporto na chegada do time.',
    weight: 6,
    cooldownWeeks: 12,
    condition: {},
    choices: [
      { id: 'apoio', label: 'Fazer festa de apoio no treino', effects: { status: { imagemPublica: 4, relacaoDiretoria: 3, respeito: -1 } }, result: 'O elenco treinou ouvindo a bateria. Venceram no fim de semana.' },
      { id: 'faixa-cobranca', label: 'Faixa de cobrança respeitosa no jogo', effects: { status: { respeito: 3, relacaoDiretoria: -2 }, materials: { 'faixa-protesto': -1 } }, result: '"Raça e respeito à camisa." A cobrança foi ouvida sem ninguém passar do limite.' },
      { id: 'aeroporto', label: 'Ir em massa ao aeroporto', effects: { status: { calor: 12, imagemPublica: -6, respeito: 2 } }, risk: { chance: 0.4, effects: { status: { calor: 12, relacaoDiretoria: -8 } }, text: 'Tumulto no desembarque. O caso foi parar na promotoria e a organizada foi responsabilizada.' }, result: 'Cobrança tensa, polícia no saguão e repercussão ruim.' },
    ],
  },
  {
    id: 'titulo-festa',
    category: 'time',
    title: 'Clima de decisão',
    text: 'O time está a uma vitória de garantir o objetivo da temporada. A cidade inteira só fala nisso.',
    weight: 3,
    cooldownWeeks: 20,
    condition: { minRank: 'setor' },
    choices: [
      { id: 'festa-maior', label: 'Preparar a maior festa do ano', cashCost: 2_000, effects: { cash: -2_000, status: { festa: 6, respeito: 3, energia: -15 } }, result: 'Estádio pintado de cima a baixo. Ninguém vai esquecer esse dia.' },
      { id: 'recepcao', label: 'Recepção ao ônibus do time', effects: { status: { festa: 3, imagemPublica: 3 } }, result: 'Corredor de bandeiras do hotel ao estádio, com escolta.' },
    ],
  },
]

const EVENT_BY_ID = new Map(ULTRAS_EVENTS.map((e) => [e.id, e]))

export const getUltrasEvent = (id: string): UltrasEventDef | undefined => EVENT_BY_ID.get(id)

export interface UltrasEventContext {
  rank: UltrasRankId
  members: number
  respect: number
  heat: number
  unity: number
  cash: number
  style: UltrasLeaderStyle
  wings: readonly UltrasWingId[]
  derbyWeek: boolean
  awayWeek: boolean
  flags: readonly string[]
  absoluteWeek: number
  /** Semana absoluta em que o evento pode voltar; 0 = nunca mais. */
  cooldowns: Readonly<Record<string, number>>
}

export const isUltrasEventEligible = (event: UltrasEventDef, ctx: UltrasEventContext): boolean => {
  const c = event.condition
  const rankIndex = getUltrasRank(ctx.rank).index
  if (c.minRank && rankIndex < getUltrasRank(c.minRank).index) return false
  if (c.maxRank && rankIndex > getUltrasRank(c.maxRank).index) return false
  if (c.minMembers !== undefined && ctx.members < c.minMembers) return false
  if (c.minRespect !== undefined && ctx.respect < c.minRespect) return false
  if (c.minHeat !== undefined && ctx.heat < c.minHeat) return false
  if (c.maxHeat !== undefined && ctx.heat > c.maxHeat) return false
  if (c.maxUnity !== undefined && ctx.unity > c.maxUnity) return false
  if (c.minCash !== undefined && ctx.cash < c.minCash) return false
  if (c.styles && !c.styles.includes(ctx.style)) return false
  if (c.requiresWing && !ctx.wings.includes(c.requiresWing)) return false
  if (c.derbyWeek && !ctx.derbyWeek) return false
  if (c.awayWeek && !ctx.awayWeek) return false
  if (c.requiresFlag && !ctx.flags.includes(c.requiresFlag)) return false
  if (c.blockedByFlag && ctx.flags.includes(c.blockedByFlag)) return false
  const until = ctx.cooldowns[event.id]
  if (until !== undefined && (until === 0 || ctx.absoluteWeek < until)) return false
  return true
}

/** Sorteia um evento elegível pelo peso (ou `null`). `roll` em [0, 1). */
export const pickUltrasEvent = (ctx: UltrasEventContext, roll: number): UltrasEventDef | null => {
  const pool = ULTRAS_EVENTS.filter((e) => isUltrasEventEligible(e, ctx))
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
export const ultrasEventCooldownAfter = (event: UltrasEventDef, absoluteWeek: number): number =>
  event.cooldownWeeks === 0 ? 0 : absoluteWeek + event.cooldownWeeks
