export interface GuideSection {
  id: string
  title: string
  tips: string[]
}

/** Manual dos Bastidores: resumo das regras-chave, escrito pelo Seu Zeca. */
export const GUIDE_SECTIONS: GuideSection[] = [
  {
    id: 'prisao',
    title: 'Prisão, suspensão e PF',
    tips: [
      'Empresário: com o Risco em 80% ou mais, a PF pode fazer operação e apreender 40% do Caixa 2. Se a FIFA te suspender, as jogadas ficam travadas até acabar o prazo, ou até pagar os advogados (o botão aparece no topo).',
      'Cartola: a Investigação sobe com os esquemas do Cofre. Em 35% abre inquérito, em 60% vem a operação da PF (confisca 35% do patrimônio e trava os esquemas por 3 rodadas), em 80% o STJD tira 6 pontos do clube e em 100% é prisão: fim da gestão.',
      'Aprovação abaixo de 15% no Cartola é impeachment. Fique de olho na barra de Aprovação.',
    ],
  },
  {
    id: 'janela',
    title: 'Janela de transferências',
    tips: [
      'Empresário: a janela abre por 2 minutos a cada ciclo de 6 minutos. O contador no topo mostra quando abre e quando fecha. Vender atleta só dá com a janela aberta.',
      'Cartola: as janelas são nas rodadas 1 a 4 e 9 a 12 de cada temporada. Fora delas você só pode vender e planejar.',
    ],
  },
  {
    id: 'conflito',
    title: 'Conflito de interesses entre os modos',
    tips: [
      'Se você joga de Empresário e de Cartola ao mesmo tempo, sua agência pode vender atleta para o seu próprio clube, e o seu clube pode fazer proposta por atletas da agência.',
      'A negociação acontece com a janela do Cartola aberta e com cofre suficiente. É negócio entre as suas duas carreiras, então confira o preço antes de fechar.',
    ],
  },
  {
    id: 'economia',
    title: 'Dicas de economia',
    tips: [
      'Empresário: lave o Caixa 2 pelas empresas do Império, que cobram taxa menor do que a lavagem manual (45% e mais Risco). Mantenha Energia para as jogadas mais lucrativas.',
      'Cartola: não deixe o Cofre ficar negativo. Salário atrasado gera crise no vestiário e derruba a aprovação. Folha salarial e obras de estádio precisam caber na receita.',
      'Patrimônio pessoal e Cofre do Clube são bolsos diferentes. Misturar é um atalho para a Investigação subir.',
    ],
  },
  {
    id: 'saves',
    title: 'Saves e atalhos',
    tips: [
      'O jogo salva sozinho no navegador. Use os 3 slots e a exportação em JSON no Hub, e a nuvem se tiver conta.',
      'Tecla C abre e fecha o Bastidores Phone dentro de qualquer modo com carreira iniciada.',
      'Saves só são aceitos se saírem do próprio jogo: arquivo editado à mão é recusado.',
    ],
  },
]
