/**
 * Textos jurídicos do BASTIDORES FC (Termos de Uso, Privacidade/LGPD, Isenção e Contato).
 * Ao mudar o conteúdo de forma relevante, suba TERMS_VERSION: todos precisam aceitar de novo.
 */

export const TERMS_VERSION = '2026-12-08'
export const TERMS_UPDATED_LABEL = '8 de dezembro de 2026'

export type LegalDocId = 'termos' | 'privacidade' | 'isencao' | 'contato'

export interface LegalSection {
  heading: string
  paragraphs: string[]
}

export interface LegalDoc {
  id: LegalDocId
  title: string
  short: string
  sections: LegalSection[]
}

export const FICTION_DISCLAIMER =
  'BASTIDORES FC é uma obra de ficção e sátira esportiva desenvolvida exclusivamente para entretenimento. Situações de bastidores, negociações, crises, punições e personagens não retratam fatos reais nem atribuem condutas ilícitas a clubes, atletas, dirigentes ou entidades.'

/** E-mail do canal de contato, privacidade e remoção (VITE_CONTACT_EMAIL). */
export const contactEmail = (): string | null => {
  const value = (import.meta.env.VITE_CONTACT_EMAIL ?? '').trim()
  return /^[^\s@<>]+@[^\s@<>]+\.[a-z]{2,}$/i.test(value) ? value : null
}

const contactLine = (): string => {
  const email = contactEmail()
  return email
    ? `Canal oficial: ${email}. Respondemos em até 15 dias, prazo previsto no art. 19, II, da LGPD.`
    : 'Canal oficial: o e-mail de contato publicado na página do jogo no domínio oficial. Respondemos em até 15 dias, prazo previsto no art. 19, II, da LGPD.'
}

export const LEGAL_DOCS: Record<LegalDocId, LegalDoc> = {
  termos: {
    id: 'termos',
    title: 'Termos de Uso',
    short: 'Termos',
    sections: [
      {
        heading: '1. O que é o jogo',
        paragraphs: [
          'BASTIDORES FC ("Jogo") é um jogo eletrônico de estratégia, gratuito, de natureza ficcional e satírica, executado no navegador. Ao usar o Jogo você declara ter lido e aceitado estes Termos, a Isenção de Responsabilidade Esportiva e a Política de Privacidade.',
          'O Jogo é indicado para maiores de 16 anos, por tratar de forma humorística temas como corrupção, apostas e crimes fictícios. Menores de 18 anos devem usá-lo com ciência e autorização dos pais ou responsáveis.',
        ],
      },
      {
        heading: '2. Conta e modo convidado',
        paragraphs: [
          'Você pode jogar sem conta (modo convidado), com o progresso guardado apenas no seu navegador. Criar conta (e-mail e senha ou Google) é opcional e serve para guardar até 3 saves na nuvem.',
          'Você é responsável pela guarda da sua senha e pelas atividades na sua conta. Use dados verdadeiros no cadastro e não crie contas em nome de terceiros.',
        ],
      },
      {
        heading: '3. Conduta proibida',
        paragraphs: [
          'É proibido: tentar acessar contas ou dados de outras pessoas; explorar falhas de segurança; sobrecarregar o serviço com requisições automatizadas; inserir conteúdo ofensivo, discriminatório, difamatório ou ilegal em nomes de personagens, agências ou clubes; e usar o Jogo para qualquer finalidade ilícita.',
          'Saves adulterados (saldos, atributos ou resultados editados fora do Jogo) são recusados automaticamente. Contas envolvidas em abuso podem ser suspensas ou excluídas.',
        ],
      },
      {
        heading: '4. Propriedade intelectual e marcas de terceiros',
        paragraphs: [
          'O código, os textos, a arte e as mecânicas do Jogo pertencem aos seus desenvolvedores. Os personagens, empresas, consultorias, operações policiais e esquemas apresentados no Jogo são inventados.',
          'Nomes de clubes, competições, estádios e cidades reais aparecem apenas de forma nominativa e descritiva, como cenário esportivo (tabelas, calendário, mercado e rivalidades), conforme o uso legítimo admitido pela Lei de Propriedade Industrial (Lei nº 9.279/1996, art. 132). Esses nomes e marcas pertencem aos respectivos titulares. O Jogo não é oficial, não é patrocinado, licenciado nem endossado por clubes, federações, ligas, atletas ou entidades esportivas.',
          'Os escudos exibidos são composições geométricas genéricas (formas, listras e cores) geradas pelo próprio Jogo e não reproduzem escudos, símbolos ou logotipos registrados.',
        ],
      },
      {
        heading: '5. Disponibilidade e alterações',
        paragraphs: [
          'O Jogo é oferecido "no estado em que se encontra", sem garantia de disponibilidade contínua. Saves locais podem ser perdidos se você limpar os dados do navegador; recomendamos exportar o save em JSON ou usar a nuvem.',
          'Estes Termos podem mudar. Mudanças relevantes geram nova versão e um novo pedido de aceite dentro do Jogo.',
        ],
      },
      {
        heading: '6. Lei aplicável',
        paragraphs: [
          'Estes Termos seguem a legislação brasileira, incluindo o Marco Civil da Internet (Lei nº 12.965/2014), a LGPD (Lei nº 13.709/2018) e o Código de Defesa do Consumidor, quando aplicável. Fica eleito o foro do domicílio do usuário consumidor.',
        ],
      },
    ],
  },
  isencao: {
    id: 'isencao',
    title: 'Isenção de Responsabilidade Esportiva',
    short: 'Isenção',
    sections: [
      {
        heading: 'Obra de ficção e sátira',
        paragraphs: [
          FICTION_DISCLAIMER,
          'O humor do Jogo é crítica de costumes do futebol em geral, protegida pela liberdade de expressão artística (Constituição Federal, art. 5º, IX). Nenhuma situação deve ser lida como notícia, denúncia ou afirmação de fato.',
        ],
      },
      {
        heading: 'Separação entre o real e o fictício',
        paragraphs: [
          'Clubes, estádios e competições reais entram somente em mecânicas esportivas legítimas: partidas, tabelas, títulos, acesso e rebaixamento, transferências, contratos e rivalidades.',
          'Toda conduta ilícita do Jogo (manipulação de resultados, apostas irregulares, propina, lavagem de dinheiro, investigações e prisões) é praticada e sofrida exclusivamente por personagens e entidades 100% fictícios: o próprio personagem do jogador, consultorias de fachada, intermediários e clubes-satélite inventados. Quando o seu personagem dirige um clube real, as notícias de investigação citam apenas o personagem fictício, nunca o clube.',
          'Qualquer semelhança de nomes de personagens fictícios com pessoas reais é coincidência.',
        ],
      },
      {
        heading: 'Apostas e dinheiro',
        paragraphs: [
          'O Jogo não envolve dinheiro real, apostas reais nem prêmios. Valores em reais (R$) são moeda fictícia do Jogo. O Jogo não incentiva apostas esportivas, manipulação de resultados ou qualquer prática vedada pela Lei Geral do Esporte (Lei nº 14.597/2023) e pela Lei nº 14.790/2023.',
        ],
      },
    ],
  },
  privacidade: {
    id: 'privacidade',
    title: 'Política de Privacidade (LGPD)',
    short: 'Privacidade',
    sections: [
      {
        heading: '1. Quem trata seus dados',
        paragraphs: [
          'O controlador dos dados é o responsável pelo BASTIDORES FC, contatável pelo canal indicado em "Contato e Remoção". Esta política segue a Lei Geral de Proteção de Dados (Lei nº 13.709/2018).',
        ],
      },
      {
        heading: '2. Modo convidado (sem conta)',
        paragraphs: [
          'Jogando sem conta, o progresso, as configurações e o registro do seu aceite destes termos ficam somente no armazenamento local (LocalStorage) do seu navegador. Nada disso é enviado para servidores do Jogo.',
        ],
      },
      {
        heading: '3. Dados coletados com conta',
        paragraphs: [
          'Conta por e-mail: endereço de e-mail, senha (guardada apenas como hash pelo provedor de autenticação) e o nome de usuário, se informado.',
          'Conta Google: e-mail, nome e foto de perfil fornecidos pelo Google no login. Não acessamos seus contatos, arquivos ou outros dados da conta Google.',
          'Dados de jogo: até 3 saves (conteúdo do jogo, código de integridade e data de gravação), e a data e a versão do aceite dos termos.',
          'Dados técnicos: o provedor de nuvem registra endereço IP, data e hora de acesso e identificadores de sessão, por segurança e para cumprir o art. 15 do Marco Civil da Internet (guarda de registros de acesso por 6 meses).',
        ],
      },
      {
        heading: '4. Para que usamos e com qual base legal',
        paragraphs: [
          'Autenticar você e guardar seus saves na nuvem: execução do contrato de uso (LGPD, art. 7º, V).',
          'Prevenir fraude, abuso e trapaça (limites de gravação, verificação de integridade): legítimo interesse e segurança (art. 7º, IX, e art. 46).',
          'Registrar o aceite dos termos e atender pedidos de titulares: cumprimento de obrigação legal e exercício regular de direitos (art. 7º, II e VI).',
          'Não vendemos dados, não usamos publicidade comportamental e não fazemos perfilamento.',
        ],
      },
      {
        heading: '5. Com quem compartilhamos',
        paragraphs: [
          'Supabase (autenticação e banco de dados), que pode armazenar dados em servidores fora do Brasil, com transferência internacional baseada no art. 33 da LGPD e em cláusulas contratuais do provedor.',
          'Google, apenas se você escolher "Continuar com Google".',
          'O provedor de hospedagem e CDN do domínio, que processa registros técnicos de acesso. As fontes tipográficas são carregadas do Google Fonts, que recebe o endereço IP do navegador.',
        ],
      },
      {
        heading: '6. Por quanto tempo',
        paragraphs: [
          'Mantemos conta e saves enquanto a conta existir. Ao excluir a conta, perfil e saves são apagados na hora; registros técnicos obrigatórios seguem o prazo legal e depois são descartados.',
        ],
      },
      {
        heading: '7. Seus direitos (art. 18 da LGPD)',
        paragraphs: [
          'Você pode confirmar e acessar seus dados, corrigir, pedir portabilidade (exporte o save em JSON pelo próprio Jogo), revogar consentimento e pedir a eliminação.',
          'Eliminação imediata: em "Minha conta", use o botão "Excluir Minha Conta e Todos os Dados". Para os demais pedidos, use o canal de contato.',
          'Você também pode reclamar à Autoridade Nacional de Proteção de Dados (ANPD).',
        ],
      },
      {
        heading: '8. Segurança',
        paragraphs: [
          'Conexão HTTPS obrigatória, cabeçalhos de segurança, isolamento de dados por conta (Row Level Security: cada pessoa só lê e grava os próprios saves), senhas nunca armazenadas em texto puro e limites contra abuso. Em caso de incidente relevante, comunicaremos os titulares e a ANPD (art. 48).',
        ],
      },
    ],
  },
  contato: {
    id: 'contato',
    title: 'Contato e Remoção',
    short: 'Contato',
    sections: [
      {
        heading: 'Fale com o responsável',
        paragraphs: [
          contactLine(),
          'Use este canal para dúvidas, exercício de direitos da LGPD, denúncia de abuso ou falhas de segurança (divulgação responsável).',
        ],
      },
      {
        heading: 'Pedido de remoção de conteúdo',
        paragraphs: [
          'Clubes, atletas, dirigentes, entidades e titulares de marcas que se sintam atingidos por qualquer nome, texto ou elemento do Jogo podem pedir revisão ou remoção. Informe quem você representa, o conteúdo exato (tela e texto) e o motivo. Pedidos procedentes são atendidos com prioridade, sem necessidade de medida judicial.',
        ],
      },
      {
        heading: 'Excluir seus dados agora',
        paragraphs: [
          'Com conta: abra "Minha conta" e toque em "Excluir Minha Conta e Todos os Dados". Sem conta: use "Apagar tudo" na área de saves ou limpe os dados do site no navegador.',
        ],
      },
    ],
  },
}

export const LEGAL_ORDER: LegalDocId[] = ['termos', 'isencao', 'privacidade', 'contato']
