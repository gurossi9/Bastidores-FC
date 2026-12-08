# Bastidores FC

Jogo web de estratégia sobre o poder e o submundo do futebol brasileiro, inspirado em Rei do Submundo, The Crims e Football Manager. Dark mode, mobile-first, salvo no navegador.

## Modos

### 1. Empresário da Bola (disponível)
Tempo real (tick de 1 s, progresso offline de até 2 h).
- **Jogadas de bastidores**: 36 ações em 6 regiões (Várzea → Europa) e 5 categorias, com chance calculada por atributos, patente, equipe e risco.
- **Carteira de atletas**: observe garotos, compre 20/50/80% do passe, treine, renove, venda na janela (limpo ou com parte por fora) ou leve para uma região maior recebendo comissão.
- **Caixa 2 e lavagem**: 5 empresas de fachada esquentam o dinheiro sujo por minuto; o doleiro faz na hora, mais caro.
- **Risco FIFA e PF**: acima de 80% a PF pode fazer operação na agência (apreende 40% do dinheiro sujo, e atleta dedo-duro pode delatar); em 100%, suspensão com cronômetro e confisco; advogados derrubam a punição.
- **Mercado VIP**: relógios, carros, imóveis e aviação com bônus de atributos; equipe com perks.
- 5 patentes: Olheiro de Várzea → Superagente FIFA.

### 2. Cartola / Presidente (disponível)
Por rodadas (18 por temporada, 10 clubes).
- Clube falido na Série D com dívida. Suba até a Série A e dispute Estadual, Copa do Brasil e Libertadores.
- **Futebol**: elenco com escalação 4-3-3, medalhões, mercado, técnicos, bicho por vitória, tabela ao vivo e simulação por Poisson.
- **Gabinete**: finanças por rodada e 11 tipos de crise com escolhas (greve, balada, STJD, CPI, SAF…).
- **Política**: 14 articulações com conselho, torcida, federação, imprensa e oposição, com risco de escândalo.
- **Estádio & CT**: obras, CT, sócio-torcedor e patrocínio master.
- **Cofre**: empréstimos, amortização, bônus legal, aporte pessoal e desvio de verba.
- **Esquemas**: combinar resultado, mala branca, apostar contra o próprio time e aliciar o craque do concorrente. A investigação leva a inquérito, operação da PF, perda de pontos no STJD e prisão; o criminalista ajuda a esfriar.
- Impeachment abaixo de 15% de aprovação; a SAF pode encerrar a gestão com você milionário; a prisão encerra com você algemado.

### 3. Da Várzea ao Topo e 4. Rei da Arquibancada (em breve)
Visíveis no Hub com prévia das mecânicas.

### Sistemas globais
- 3 slots de save + exportar/importar JSON.
- 20 conquistas (inclusive cruzadas entre os modos).
- Efeitos sonoros sintetizados (Web Audio) com volume.

## Stack
Vite + React + TypeScript + Tailwind CSS 4 + Lucide-React + Zustand (persistência em LocalStorage).

## Rodando

```bash
npm install
npm run dev      # desenvolvimento
npm run build    # build de produção em dist/
npm run preview  # serve o build
```

O andamento do desenvolvimento fica em [PROGRESS.md](./PROGRESS.md).

Jogo de ficção: clubes, atletas e situações são inventados.
