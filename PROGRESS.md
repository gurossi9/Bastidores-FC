# PROGRESS — Bastidores FC

Arquivo de rastreio entre execuções. Leia antes de começar qualquer ciclo e atualize ao terminar.

## Estado atual

- **Último ciclo concluído:** Ciclo 25C — Bastidores Phone nos Modos 3 e 4 (2026-12-08)
- **Extra (fora da numeração):** Bastidores Phone — smartphone flutuante nos modos Empresário e Cartola (2026-12-08), ver seção no fim
- **Próximo ciclo:** **Ciclo 25D — Polimento final** (melhorias na partida ao vivo e no mercado, balanceamento entre os 4 modos)
- **Build:** `npm run build` passando sem erros de TypeScript

## Roadmap

- [x] Ciclo 1 — Setup, Arquitetura Multi-Modo & Hub Inicial
- [x] Ciclo 2 — Dados Ricos do Modo Empresário
- [x] Ciclo 3 — Engine do Modo Empresário (`agentStore.ts`)
- [x] Ciclo 4 — UI Modo Empresário (Parte 1: QG & Bastidores)
- [x] Ciclo 5 — UI Modo Empresário (Parte 2: Carteira, Empresas & VIP)
- [x] Ciclo 6 — Dados Ricos do Modo Cartola/Presidente
- [x] Ciclo 7 — Engine do Modo Cartola (`presidentStore.ts`)
- [x] Ciclo 8 — UI Modo Cartola (Parte 1: Gabinete & Futebol)
- [x] Ciclo 9 — UI Modo Cartola (Parte 2: Política, Estádio & Finanças)
- [x] Ciclo 10 — Saves globais, Conquistas & Áudio
- [x] Ciclo 11 — Polimento, Balanceamento & Responsividade
- [x] Ciclo 12 — Atletas detalhados (atributos, personalidade, forma, contrato)
- [x] Ciclo 13 — Mesa de negociação estilo Football Manager
- [x] Ciclo 14 — Mercado real e modos conectados
- [x] Ciclo 15 — Partida ao vivo
- [x] Ciclo 16 — Copas (Estadual, Copa do Brasil, Libertadores)
- [x] Ciclo 17 — Crime fora de campo e consequências
- [x] Ciclo 18 — Banco de dados de times reais (Séries A–D & Libertadores) integrado ao Cartola
- [x] Ciclo 18B — Elencos reais da Série A: `src/data/realPlayersSerieA.ts` (443 jogadores reais nos 20 clubes de 2026; Corinthians, Athletico-PR e Remo abaixo de 20 nomes, completados com gerados)
- [x] Ciclo 18C — Elencos reais da Série B: `src/data/realPlayersSerieB.ts` (406 jogadores reais nos 20 clubes de 2026; Botafogo-SP, Cuiabá, Criciúma, Goiás e Athletic abaixo de 20 nomes, completados com gerados)
- [x] Ciclo 18D — Elencos reais das Séries C, D e sul-americanos: `src/data/realPlayersLowerAndSouthAmerica.ts` (14–18 por clube) + índice `src/data/realPlayers.ts` (`getPlayersByClub`, `getFreeAgents`, `searchRealPlayers`) — parte 1 (Série C 2026 com 269 reais e 12 sul-americanos com 200) e parte 2 (Série D 2026 com 372 reais em 23 clubes)
- [x] Ciclo 19 — Times reais no mercado do Empresário & clássicos (`ClubBadge` com listras, faixas e estrelas em todas as telas)
- [x] Ciclo 20 — Upgrade visual esportivo (`PlayerCard` estilo carta, HUD de TV na partida ao vivo, "Plantão da Bola", mobile) — feito no Redesign visual de 08/12 (ver log)
- [x] Ciclo 21 — Arquitetura e dados do Modo 3 (Da Várzea ao Topo — Carreira de Jogador)
- [x] Ciclo 22 — Engine e UI completa do Modo 3 (`playerCareerStore`, card liberado no Hub, saves)
- [x] Ciclo 23 — Arquitetura e dados do Modo 4 (Rei da Arquibancada — Torcida Organizada)
- [x] Ciclo 24 — Engine e UI completa do Modo 4 (`ultrasStore`, 4º card no Hub, saves e conquistas)
- [x] Ciclos 25+ — Polimento final & expansão (auditoria de tipos, balanceamento entre os 4 modos, conquistas cruzadas) — 25A–25E feitos (balanceamento do Modo 4, conquista cruzada, auditoria de saves, Bastidores Phone nos Modos 3 e 4, partida ao vivo e mercado, teto de seguidores do Modo 3 e teste de ponta a ponta). Roadmap concluído; novas ideias entram como Ciclo 26+

**Redesign visual concluído (08/12):** Ciclo 20 inteiro e a parte visual do `ClubBadge` do Ciclo 19 estão feitos (ver "Redesign visual" no log). No Ciclo 19 falta só a parte de dados/mercado: usar `NamedClubBadge`/`badgeForName` (ou `ClubBadge` com cores do `REAL_CLUBS`) nas telas novas e nos clássicos do Empresário. Telas novas devem reaproveitar `src/components/ui/` (`PlayerCard`, `StatBar`, `NewsTicker`, `ClubBadge`), a classe `.glass` para cards e `font-display` (Rajdhani, caixa alta) para títulos.

**Elencos reais (diretriz de 08/12):** cada jogador real em `RealPlayer` com `id`, `name`, `fullName`, `clubId`, `position` (GOL, ZAG, LD, LE, VOL, MC, MEI, PD, PE, ATA), `age`, `nationality`, `marketValue` (R$, convertido do Transfermarkt), `overall`/`potential` (proporcionais a valor, idade e status), `contractUntil`, `salary` (mensal estimado). Cartola: ao assumir clube real, começa com o elenco real (folha e contratos), mercado com jogadores reais de outros clubes. Empresário: atletas reais nas sondagens/propostas e jovens promessas reais (Sub-20/Sub-23) para agenciar. Jogadores reais só em mecânicas esportivas legítimas (partidas, lesões esportivas, treinos, transferências, renovações, convocação); crimes e escândalos só com personagens fictícios. Dados vêm de pesquisa (Transfermarkt ou outra fonte pública); não inventar jogadores: se não der para confirmar um nome, completar o elenco com atletas gerados (fictícios) e registrar no PROGRESS.md.

**Regra editorial (clubes reais):** nomes, estádios, cores e rivalidades reais em tabela, copas, mercado e escolha de clube. Golpes, esquemas e escândalos criminais ficam com entidades fictícias (consultorias de fachada, clubes-satélite, intermediários genéricos).

## Produção: domínio próprio, login, segurança e compliance (2026-12-08)

O jogo não depende de nenhum host específico: build estático em `dist/`, links de login calculados a partir de `window.location.origin` (ou `VITE_SITE_URL`) e cabeçalhos de segurança em arquivos de referência para Nginx, Cloudflare, Netlify e Vercel. `netlify.toml` foi removido (o Netlify detecta Vite sozinho: `npm run build`, pasta `dist`); `public/_headers` vale para Netlify e Cloudflare Pages.

**Regras para os próximos ciclos (não quebrar):**
- Todo save que sai do jogo (slot, nuvem, JSON) passa por `signSave` (`src/utils/saveSecurity.ts`). Import só aceita save **assinado** e validado por `validateImportedData` (sem `__proto__`/`constructor`, sem NaN/Infinity, sem HTML em texto, dinheiro ≤ R$ 1 tri, percentuais 0–100). Campo novo de dinheiro ou percentual: acrescente a chave em `MONEY_KEYS`/`PERCENT_KEYS`.
- O progresso automático (`bastidores-fc:shared|agent|president`) tem selo síncrono em `bastidores-fc:seal` (`src/utils/progressSeal.ts`, carregado primeiro no `main.tsx`). **Nova store persistida (Modo 3/4): inclua a chave em `SEALED_KEYS` e a store em `progressSealWatch.ts`**, senão a edição manual dela não é detectada.
- Texto livre do jogador sempre por `sanitizeText`/`sanitizeTextOr` na store (início de carreira e `sanitizeX` de hidratação).
- Separação de narrativa: notícias e textos de ilícitos (apostas, manipulação, propina, inquérito, PF, STJD, prisão, aliciamento) **nunca** citam clube, atleta ou dirigente real. Use o personagem fictício do jogador, consultorias de fachada e clubes-satélite inventados (`crimeClubRef` em `presidentStore.ts`; `SchemesSection` esconde nomes de rivais reais). Vale para o Empresário quando o Ciclo 19 levar clubes/atletas reais para lá.
- Mudança relevante nos textos legais (`src/data/legal/texts.ts`): suba `TERMS_VERSION` (todos aceitam de novo).

**Arquivos novos:** `src/lib/supabase.ts` (cliente opcional), `src/lib/cloudSave.ts`, `src/stores/authStore.ts` (sessão, sync, conflitos, autosave do slot ativo), `src/stores/legalStore.ts`, `src/components/auth/` (`AuthModal`, `SyncConflictModal`, `CloudSyncBadge`), `src/components/legal/` (`LegalModal` + `TermsAcceptance`, `TermsGate`, `LegalFooter`), `src/data/legal/texts.ts`, `src/utils/` (`saveSecurity`, `progressSeal`, `progressSealWatch`), `supabase/schema.sql`, `deploy/security-headers.conf`, `deploy/nginx.conf.example`, `public/_headers`, `.env.example`.

### Guia rápido: deploy em domínio próprio

1. **Supabase (opcional; sem ele o jogo roda offline):**
   - Crie o projeto em supabase.com (região São Paulo, `sa-east-1`, de preferência por causa da LGPD e da latência).
   - SQL Editor → cole e rode `supabase/schema.sql` inteiro (tabelas, RLS, limite de 500 KB, trava de 10 s entre gravações, perfil automático e `delete_my_account`).
   - Authentication → URL Configuration: **Site URL** = `https://seudominio.com.br`; **Redirect URLs**: `https://seudominio.com.br/**`, `https://www.seudominio.com.br/**`, `http://localhost:5173/**` (dev) e, enquanto existir, `https://bastidores-fc.netlify.app/**`.
   - Authentication → Providers → Email: mantenha "Confirm email" ligado; em Auth → Policies/Passwords defina mínimo 8 caracteres.
   - Authentication → Providers → Google: crie um OAuth Client (tipo Web) no Google Cloud Console; em "Authorized redirect URIs" coloque `https://SEU-PROJETO.supabase.co/auth/v1/callback`; cole Client ID/Secret no Supabase. Na tela de consentimento do Google, informe o domínio próprio e os links de Termos/Privacidade.
   - Project Settings → API: copie `Project URL` e a chave `anon` (nunca a `service_role`).
2. **Variáveis no build** (painel do host ou `.env.local`, ver `.env.example`): `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, `VITE_SITE_URL=https://seudominio.com.br`, `VITE_CONTACT_EMAIL=contato@seudominio.com.br`. Rode `npm run build` e publique `dist/` (sem source maps).
3. **DNS + HTTPS na Cloudflare:** adicione o domínio, troque os nameservers no registro.br, crie os registros apontando para o host (CNAME `@`/`www` para Cloudflare Pages/Netlify/Vercel, ou A/AAAA para o seu servidor) com proxy laranja. SSL/TLS → modo **Full (strict)**; Edge Certificates → "Always Use HTTPS" e "Automatic HTTPS Rewrites" ligados, TLS mínimo 1.2, HSTS ligado (max-age 2 anos, includeSubDomains; preload só depois de testar todos os subdomínios).
4. **Cabeçalhos de segurança:** Cloudflare Pages/Netlify já leem `public/_headers`. Servidor próprio: copie `deploy/security-headers.conf` para `/etc/nginx/snippets/bastidores-security-headers.conf` e use `deploy/nginx.conf.example`. Cloudflare na frente de outra origem: Rules → Transform Rules → Modify Response Header com os pares do arquivo. Confira em securityheaders.com.
5. **Teste:** abrir o domínio, aceitar termos, "Continuar com Google", criar conta por e-mail (link de confirmação deve voltar para o domínio), "Esqueci minha senha", salvar slot logado (indicador "Nuvem Sincronizada ✓"), logar em outro navegador e ver o slot baixar, e "Excluir Minha Conta e Todos os Dados".

### Produção, auth e compliance — 2026-12-08
**Construído:**
- Login Supabase opcional (Google OAuth, e-mail/senha com confirmação, senha forte com 4 regras, "Esqueci minha senha" com troca de senha no retorno, modo convidado). Redirecionamentos por `window.location.origin`/`VITE_SITE_URL`.
- Cloud save dos 3 slots: login sobe os slots do modo convidado, baixa os que só existem na nuvem e abre a resolução de conflitos (local × nuvem, mais recente pré-marcado). Slot salvo/carregado vira "ativo" e é salvo sozinho a cada minuto e ao sair da aba. Apagar slot logado apaga na nuvem. Indicador no Hub e nos headers dos modos ("Nuvem Sincronizada ✓", "Modo Offline", "Convidado", "Falha na nuvem").
- `supabase/schema.sql`: `profiles` e `game_saves` com RLS (dono só vê o seu), `pg_column_size < 512000`, trigger anti-spam (10 s por slot, `updated_at` e `version` do servidor, máx. 3 slots), perfil criado no cadastro com aceite dos termos, `delete_my_account()`.
- Anti-tampering: selo SHA-256 (Web Crypto) em slots, nuvem e JSON exportado; selo síncrono do progresso automático detecta edição do LocalStorage com o jogo fechado e bloqueia salvar/exportar/subir até carregar save íntegro ou recomeçar. Slots antigos são assinados uma vez na primeira abertura (`signLegacySlots`).
- Import blindado (tamanho, Prototype Pollution, NaN/Infinity, limites, HTML/script) e sanitização XSS dos nomes do empresário, agência, presidente, clube e sigla.
- Build: `sourcemap: false`; CSP e Referrer-Policy em meta no `index.html` gerado (só no build, para não quebrar o HMR); cabeçalhos completos em `deploy/` e `public/_headers`.
- Compliance: aviso de obra ficcional na tela de aceite, no Hub e no rodapé global; aceite obrigatório (Termos, Isenção, Privacidade) antes do primeiro jogo e antes de criar conta, gravado no perfil; textos completos de Termos, Isenção Esportiva, Privacidade LGPD e Contato/Remoção; botão "Excluir Minha Conta e Todos os Dados". Notícias de crime com clube real deixaram de citar o clube; esquemas não nomeiam rivais reais. `ClubBadge` já era só geometria e cores.

**Pendências do dono do projeto:** criar o projeto Supabase e as variáveis; definir `VITE_CONTACT_EMAIL`; revisão dos textos por advogado. Atenção ao uso de nomes de atletas reais (Ciclos 18B–D): direito de imagem/nome de atleta costuma exigir licença (sindicato/FIFPro); considere alternativa de nomes fictícios antes do lançamento público.

## Stack

Vite 8 + React 19 + TypeScript 7 + Tailwind CSS 4 (`@tailwindcss/vite`, tema via `@theme` em `src/index.css`) + Lucide-React + Zustand 5 (`persist` em LocalStorage).

Cores do tema (classes Tailwind): `bg-bg` #07090e, `bg-card` (translúcido), `border-line` #27272a, `money` #10b981, `gold` #f59e0b, `vip` #3b82f6, `crisis` #ef4444, `muted` #a1a1aa. Fontes (Google Fonts no `index.html`, tema via `@theme` em `src/index.css`, sem `tailwind.config` no Tailwind 4): Rajdhani 600/700 em caixa alta (`font-display`: títulos, nomes, placares), Inter (`font-sans`: textos), JetBrains Mono (`font-mono`, e todo `tabular-nums` que não seja `font-display`: dinheiro, %, cronômetros). Classes próprias: `.glass` (card VIP translúcido com borda superior iluminada), `.glass-bar` (barras fixas), `.pitch-stripes`; animações `animate-live-pulse`, `animate-ticker`, `animate-float-up`, `animate-goal-flash`, `animate-danger-glow`, `animate-shine`, `animate-stamp`, `animate-score-pop`.

## Estrutura

```
src/
  App.tsx                     roteamento por tela (sharedStore.screen)
  index.css                   tema Tailwind, fundo, animações
  types/                      game.ts, agent.ts, president.ts, clubs.ts, football.ts, playerCareer.ts (Modo 3), ultras.ts (Modo 4)
  data/playerCareer/          dados do Modo 3 (patamares, origens, clubes, treinos, vida, marketing, carreira, eventos)
  data/ultras/                dados do Modo 4 (patamares, setores, caravanas, festas, alas, ações, rivais, sanções, marcos, eventos)
  data/shared/modes.ts        definição dos 4 modos (disponível/bloqueado, mecânicas de prévia)
  data/agent/ranks.ts         patentes, recursos e atributos iniciais do Empresário
  data/president/divisions.ts divisões, recursos iniciais, cores e clubes sugeridos
  stores/sharedStore.ts       tela atual, prévia aberta, som/volume, último acesso, conquistas
  stores/toastStore.ts        avisos na tela (notify)
  stores/agentStore.ts        perfil, recursos e atributos do Empresário
  stores/presidentStore.ts    perfil do clube, recursos, divisão e temporada
  lib/saveSystem.ts           slots, exportar/importar save JSON, apagar tudo
  lib/agentEngine.ts          fórmulas do Empresário
  lib/presidentEngine.ts      fórmulas e simulação do Cartola
  lib/gameEvents.ts           conquistas + sons ligados às stores
  lib/audio.ts                efeitos sintetizados (Web Audio)
  lib/format.ts               moeda BRL, porcentagem, clamp
  components/shared/          Modal, StatBar/StatTile, ModeTopBar, ModeIcon, accent.ts
  components/hub/             Hub, ModeCard, LockedPreviewModal, SaveControls
  components/agent/           AgentMode (criação de agência + visão geral)
  components/president/       PresidentMode (posse + visão geral do clube)
```

Chaves de LocalStorage: `bastidores-fc:shared`, `bastidores-fc:agent`, `bastidores-fc:president`, `bastidores-fc:player` (Modo 3; seladas em `bastidores-fc:seal`), `bastidores-fc:slot:N`, `bastidores-fc:legal`, `bastidores-fc:auth` (sessão Supabase), `bastidores-fc:active-slot`. Cada store expõe `hydrateX(data)` usado pelo `saveSystem` na importação. Novos modos (Jogador, Torcida) devem seguir o mesmo padrão: `src/stores/<modo>Store.ts` + entrada em `GAME_MODES` + `case` em `App.tsx` + campo no `SaveFile`.

## Log de ciclos

### Ciclo 1 — 2026-12-07
**Construído:**
- Projeto Vite + React + TS + Tailwind 4 + Lucide + Zustand inicializado no repositório.
- Hub inicial com os 4 modos: Empresário da Bola e Cartola/Presidente jogáveis; Da Várzea ao Topo e Rei da Arquibancada bloqueados, com modal de prévia das mecânicas.
- Status de carreira salva aparece no card do Hub (agência + patente; clube + divisão + temporada).
- Fluxo de início do Empresário (nome + agência) e visão geral com caixa limpo, Caixa 2, energia, risco FIFA, prestígio por patente e atributos.
- Fluxo de posse do Presidente (nome, clube sugerido ou próprio, sigla, cores) e visão geral com cofre, patrimônio, energia política, aprovação, pressão da mídia, limite de impeachment e escada Série D → Libertadores.
- Save: exportar/importar JSON validado, apagar todo o progresso com confirmação, toggle de som persistido.
- Testado em 390px e 1280px sem erros de console.

**Arquivos:** todos os listados em "Estrutura", mais `index.html`, `vite.config.ts`, `package.json`, `public/favicon.svg`.

**Próximo passo exato (Ciclo 2):** criar em `src/data/agent/` os arquivos `regions.ts` (Várzea → Europa), `actions.ts` (corres com custo de energia, risco, recompensas limpo/sujo, prestígio, nível mínimo e região), `players.ts` (pool de jovens com idade, posição, overall, potencial, moral, valor), `businesses.ts` (empresas de lavagem com custo, taxa de lavagem/min e renda passiva por nível), `items.ts` e `staff.ts` (bônus de atributos), `news.ts` (manchetes geradas por evento). Adicionar os tipos correspondentes em `src/types/agent.ts`.

### Ciclo 2 — 2026-12-07
**Construído:** bancos de dados do Modo Empresário.
- `src/types/agent.ts`: tipos de região, ação (corre), atleta, atleta observado, empresa, item, staff, notícia, evento aleatório, resultado de ação e estatísticas.
- `src/data/agent/regions.ts`: 6 regiões (Várzea → Estadual → Série B → Série A → América do Sul → Europa) com multiplicador de valor, overall mínimo para subir, faixas de overall/idade, salário base e custo de treino; clubes fictícios por região; `getNextRegion`.
- `src/data/agent/actions.ts`: 22 corres em 5 categorias (olheiro, imprensa, política, transferência, esquema) com energia, custo, cooldown, chance base, atributo, recompensas limpa/suja, prestígio, risco e efeitos especiais (descobrir atleta, hype, moral, esfriar risco).
- `src/data/agent/players.ts`: gerador de jovens talentos com nomes BR/sul-americanos/europeus, valor de mercado (overall, potencial, idade, posição, região, hype, moral), salário, luvas e opções de % do passe.
- `src/data/agent/businesses.ts` (5 empresas de lavagem), `items.ts` (consumíveis de energia + 10 itens de luxo com bônus), `staff.ts` (6 contratações), `news.ts` (17 eventos aleatórios + manchetes de venda, assinatura, evolução, patente e suspensão).
- `src/data/agent/ranks.ts`: índice de patente, `RANK_SCALE`, custo de treino de atributo. `src/lib/random.ts` e `src/data/shared/names.ts` criados.

**Próximo passo exato (Ciclo 3):** reescrever `src/stores/agentStore.ts` com tick de 1s (energia, lavagem, renda, decaimento de risco, salários de staff, evolução dos atletas, janela de 2 min a cada 6 min, temporada), `performAction`, assinar/treinar/renovar/vender atletas, treinar atributos, comprar empresas/itens/staff, suspensão FIFA com cronômetro e pagamento de advogados, progresso offline limitado a 2 h.

### Ciclo 3 — 2026-12-07
**Construído:** motor completo do Modo Empresário.
- `src/lib/agentEngine.ts`: constantes (janela de 120 s a cada ciclo de 360 s, regeneração de energia 1/3 por s, decaimento de risco, offline máx. 2 h), atributos efetivos (base + itens + staff), chance de sucesso dos corres (atributo, patente, staff, penalidade de risco alto), redução de risco pela Frieza, status da janela, oferta estável por janela (`saleOffer`), subida de região (`transferUpInfo`), custo de advogados e tempo de suspensão, lavagem/renda por minuto das empresas, renda da carteira, limite de carteira por patente.
- `src/stores/agentStore.ts` (persist v2 com migração): `tick(now)` processa energia, salários da equipe (demissão automática se faltar caixa), lavagem de Caixa 2 com taxa, renda passiva, decaimento de risco, hype/moral, evolução natural dos jovens, temporadas (idade +0,5, contrato −0,5, declínio após 31, saída sem contrato), expiração dos observados, fim da suspensão, eventos aleatórios escalados pela patente e notícia de nova patente. Ações: `performAction`, `trainAttribute`, `signPlayer`, `dismissScouted`, `trainPlayer`, `renewContract`, `sellPlayer` (limpo ou com parte por fora), `transferUp` (mantém % e recebe comissão), `releasePlayer`, `upgradeBusiness`, `buyItem`, `hireStaff`, `fireStaff`, `launderManually` (doleiro), `payLawyers`. Risco em 100% → suspensão FIFA com cronômetro e 40% do Caixa 2 confiscado.
- `src/hooks/useGameClock.ts`: `useInterval` (loop de 1 s) e `useNow`. Loop ligado no `AgentMode`.
- `saveSystem` exporta o estado completo do Empresário via `selectAgentPersisted`.

**Próximo passo exato (Ciclo 4):** layout do Empresário com header de status fixo e navegação por abas; aba QG (treino de atributos, feed de notícias, equipe, suspensão) e aba Bastidores (corres filtrados por região/categoria com chance calculada e cooldown).

### Ciclo 4 — 2026-12-07
**Construído:** UI do Empresário, parte 1.
- `AgentHeader`: header fixo com agência, patente, XP, caixa limpo, Caixa 2, energia, risco (cor por faixa), contador da janela de transferências e faixa de suspensão FIFA com botão de advogados.
- `TabNav` (compartilhado): abas no topo no desktop e barra inferior fixa no mobile, com badges.
- `QGTab`: patente e progresso, estatísticas, treino dos 4 atributos (custo e bônus de itens/staff), fluxo por minuto (renda, lavagem, salários, total lavado), compra rápida de café/energético, equipe contratada e feed de notícias com tom por cor.
- `ActionsTab`: filtros por região (com cadeado) e categoria, cards de corre com chance calculada, energia, custo, recompensas limpa/suja, prestígio, risco ajustado pela Frieza e cooldown ao vivo; modal de resultado.
- Compartilhados novos: `Toaster` + `toastStore` (`notify`), `ConfirmModal`, `ui.tsx` (Section, ActionButton, Pill, EmptyState, MiniBar). `format.ts` ganhou duração, tempo relativo e números compactos.

**Próximo passo exato (Ciclo 5):** abas Atletas (observados com assinatura por % do passe, carteira com treino, renovação, venda limpa ou por fora, subida de região na janela), Império (empresas de lavagem e doleiro) e VIP (luxo e staff).

### Ciclo 5 — 2026-12-07
**Construído:** UI do Empresário, parte 2. Modo Empresário jogável de ponta a ponta.
- `AthletesTab`: lista "Na mira" (potencial mostrado como faixa que estreita com Olho Clínico, valor, luvas, tempo para sumir, assinatura com 20/50/80% do passe) e Carteira (limite por patente; barras de treino, moral e hype; contrato; treinar, renovar; com janela aberta: vender limpo, vender com parte por fora, levar para a próxima região recebendo comissão; liberar com confirmação).
- `EmpireTab`: painel do Caixa 2 com ritmo de lavagem e tempo estimado, doleiro (−45%, +risco) e as 5 empresas com compra/expansão até nível 5.
- `VipTab`: contratação/demissão da equipe com perks e itens de luxo por categoria (relógios, carros, imóveis, aviação) com bônus de atributos e energia máxima.
- `AgentMode`: 5 abas (QG, Corres, Atletas com badge de observados, Império, VIP).

**Próximo passo exato (Ciclo 6):** dados do Cartola em `src/data/president/`: clubes por divisão (D, C, B, A, Libertadores), gerador de elenco + medalhões e técnicos (`squadPool.ts`), ações políticas (`politics.ts`), obras/sócio/patrocínio/TV (`infrastructure.ts`) e crises com escolhas (`crises.ts`), com tipos em `src/types/president.ts`.

### Ciclo 6 — 2026-12-07
**Construído:** bancos de dados do Modo Cartola/Presidente.
- `src/types/president.ts`: divisões de liga, regras, rivais, atleta do elenco, técnico, ação política, níveis de estádio/CT/sócio, patrocínio, crise com opções e efeitos, crise ativa, tabela, rodada, Libertadores, relatório de jogo, finanças da rodada, notícias, nível de bicho, estatísticas e fim de jogo.
- `divisions.ts`: regras por divisão (acesso, rebaixamento, vagas na Libertadores, cota de TV, ingresso, prêmio, faixa de força), escala de valores, constantes (18 rodadas, impeachment < 15%, energia política por rodada, dívida inicial e juros, base de torcida).
- `clubs.ts`: 9 rivais fictícios por divisão + 8 clubes da Libertadores; `buildRivals` e clássico regional.
- `squadPool.ts`: elenco inicial de 18 (molde 4-3-3), gerador por divisão, salário e valor de transferência, 8 medalhões fictícios (fama alta, pouca corrida), mercado da temporada e 6 técnicos.
- `politics.ts`: 14 ações em 5 frentes (conselho, torcida, federação, imprensa, oposição) com custo, aprovação, pressão, arbitragem favorável, moral, risco de escândalo e cooldown em rodadas.
- `infrastructure.ts`: 5 níveis de estádio, CT e sócio-torcedor; 8 patrocínios; 3 tipos de empréstimo.
- `crises.ts`: 11 crises (greve, balada, interdição, SAF, protesto, clássico, CPI, lesões, medalhão, empresário, patrocinador) com gatilhos e opções de sucesso/falha.

**Próximo passo exato (Ciclo 7):** reescrever `src/stores/presidentStore.ts` com tabela e calendário de turno e returno, simulação por Poisson (força do XI, técnico, moral, mando, arbitragem), finanças por rodada, aprovação/pressão, crises por gatilho, Libertadores em mata-mata, virada de temporada com acesso/rebaixamento, impeachment e SAF.

### Ciclo 7 — 2026-12-07
**Construído:** motor completo do Modo Cartola.
- `src/lib/presidentEngine.ts`: calendário de turno e returno (método do círculo, 18 rodadas com 10 clubes), tabela com critérios de desempate e últimos 5 jogos, escalação automática 4-3-3 (overall × entrega), força do time (base do XI, técnico, moral + bicho, entrega dos medalhões), placar por Poisson com mando (+2,5) e arbitragem favorável (+3), público (torcida × aprovação × forma × clássico × fama dos medalhões, limitado pela capacidade), sócios e receita, base de torcida por divisão e títulos, folha salarial.
- `src/stores/presidentStore.ts` (persist v2): `playRound` simula a rodada inteira, Libertadores em mata-mata (rodadas 4/8/12/16, pênaltis, prêmios), finanças da rodada (bilheteria, sócios, TV, patrocínio, folha, manutenção, juros, bicho, prêmios), aprovação/pressão/moral, salário atrasado, evolução no CT, lesões, fim de patrocínio, gatilhos de crise (atraso, sequência de derrotas, clássico, pressão alta, SAF a partir da Série C na 2ª temporada, aleatória), sobrevivência ao impeachment, impeachment (< 15%) e virada de temporada (acesso, rebaixamento, título, vaga na Libertadores, envelhecimento, novo mercado). Também: escalar titular/autoescalar, comprar/vender, técnico, nível de bicho, 14 ações políticas com escândalo, resolver crise (inclui vender o clube para SAF), obras de estádio/CT/sócio, patrocínio, empréstimos e amortização, desviar verba, bônus legal, aporte pessoal e recomeçar em clube menor mantendo o patrimônio.
- Balanceamento validado com simulações automáticas de 6 temporadas (ticket e TV por divisão, salários e valores de transferência ajustados; aprovação volta devagar para 50%).

**Próximo passo exato (Ciclo 8):** layout do Presidente com header político/financeiro e abas; Gabinete (resumo financeiro, aprovação, crises com escolhas, notícias) e Futebol (escalação, mercado, técnico, bicho, jogar rodada com relatório, tabela ao vivo, Libertadores).

### Ciclo 8 — 2026-12-07
**Construído:** UI do Cartola, parte 1.
- `PresidentHeader`: escudo, clube, divisão/temporada/rodada, cofre, patrimônio, energia política, aprovação (vermelha perto do impeachment), pressão e alerta de impeachment. No mobile, 2 linhas (dinheiro em cima, barras embaixo).
- `PlayRoundButton`: próximo adversário, mando, clássico, força do rival, arbitragem amiga e botão Jogar (bloqueado com crise aberta).
- `CabinetTab` (Gabinete): crises com opções (energia, chance, custo no cofre/bolso, aviso de encerrar gestão), resumo financeiro da última rodada, folha, dívida, sócios, patrocínio, alerta de cofre negativo, placar de V/E/D, títulos e crises e plantão de notícias.
- `FootballTab` (Futebol): força do time detalhada, elenco por posição com escalar/tirar, lesões e venda; autoescalar; mercado com medalhões; tabela ao vivo com zonas de acesso, Libertadores e rebaixamento e forma; chaveamento da Libertadores; bicho por vitória; troca de técnico.
- `PresidentModals`: relatório do jogo (placar, gols ordenados por minuto, lesões, público, saldo), fim de temporada e tela de fim de gestão (impeachment ou SAF) com recomeço em clube menor mantendo o patrimônio.
- Motor: `repairLineup` substitui titulares lesionados automaticamente.

**Próximo passo exato (Ciclo 9):** abas Articulação Política (14 ações por frente, com custo, efeitos, escândalo e cooldown), Estádio & CT (obras, sócio-torcedor, patrocínios) e Cofre & Patrimônio (dívida, empréstimos, desvio, bônus, aporte, SAF).

### Ciclo 9 — 2026-12-07
**Construído:** UI do Cartola, parte 2. Modo Cartola jogável de ponta a ponta.
- `PoliticsTab` (Articulação Política): painel de energia política, aprovação e rodadas de apito amigo; filtro por frente; 14 ações com custo em energia/cofre/bolso escalado pela divisão, efeitos (aprovação, pressão, arbitragem, moral), chance de escândalo (sobe com a pressão), cooldown e bloqueio por divisão.
- `StadiumTab` (Estádio & CT): obras do estádio (capacidade e manutenção), CT (evolução e moral), sócio-torcedor (sócios e receita) com trilha de níveis; patrocínio master ativo e 8 propostas com luvas, exigência de aprovação e pressão.
- `VaultTab` (Cofre & Patrimônio): cofre e patrimônio, dívida com juros e amortização, 3 empréstimos, bônus de gestão legal, aporte do próprio bolso e desvio de verba com confirmação e chance de auditoria; aviso sobre SAF.
- `PresidentMode`: 5 abas (Gabinete com badge de crises, Futebol, Política, Estádio, Cofre).

**Próximo passo exato (Ciclo 10):** saves com 3 slots no LocalStorage + exportar/importar JSON, conquistas cruzadas entre os modos com toast e Web Audio sintetizado (apito, moedas, flash, torcida, vaia) com volume.

### Ciclo 10 — 2026-12-07
**Construído:** saves globais, conquistas e áudio.
- `src/lib/saveSystem.ts` (save v2): 3 slots no LocalStorage (`bastidores-fc:slot:N`) com resumo e data, salvar/carregar/limpar; exportar/importar JSON com validação; save inclui conquistas; saves v1 sem calendário reiniciam só a gestão do presidente.
- `src/data/shared/achievements.ts`: 20 conquistas (9 Empresário, 8 Cartola, 3 cruzadas), entre elas Rei da Janela, Campeão da América, Sobreviveu ao Impeachment, Vendi o Clube, Dupla Jornada, Magnata da Bola e Dono do Jogo.
- `src/lib/gameEvents.ts`: assina as stores, desbloqueia conquistas (toast dourado + fanfarra) e toca sons nos eventos (corre: moedas/vaia; venda: moedas; assinatura/suspensão/crise: flash; jogo: apito + torcida/vaia; título/acesso: fanfarra).
- `src/lib/audio.ts`: efeitos sintetizados com Web Audio API (apito com trinado, moedas, flash de câmera, torcida, vaia, fanfarra, clique), respeitando som ligado/desligado e volume.
- `sharedStore` v2: `achievements`, `unlockAchievement`, volume padrão 50%.
- Hub: painel de conquistas por modo e `SaveControls` novo (slots, exportar, importar, apagar tudo, controle de volume).

**Próximo passo exato (Ciclo 11):** polimento e balanceamento: revisar fórmulas dos dois modos, testar fluxo completo mobile e desktop, corrigir bugs de UI/estado e otimizar.

### Ciclo 11 — 2026-12-07
**Construído:** polimento, balanceamento e responsividade.
- **Balanceamento do Empresário** (simulação automática de 2 h de jogo ativo): evolução passiva dos jovens ×2,4; temporada de mercado agora vale 1/4 de ano (contratos e idade −/+0,25 por ciclo de 6 min, então um contrato de 3 anos dura ~72 min); overall mínimo para Estadual 52 e Série B 60; declínio após 31 anos menos agressivo; aviso de último ano de contrato no feed. Ritmo medido: Agente Local ~10 min, Série B ~40 min, Tubarão ~1h55, com vendas de até R$ 480 mil.
- **Balanceamento do Cartola** (ciclo 7): validado de novo pela UI numa temporada completa com crises reais.
- **UX**: aviso de progresso offline ao voltar ao Empresário; card do Hub mostra "gestão encerrada"; resumo de temporada mostra o último jogo; header do presidente em 2 linhas no mobile; tabela com colunas espaçadas; titulares lesionados substituídos automaticamente; gols ordenados por minuto.
- **Limpeza**: removidos `StatBar.tsx`, helpers de formatação sem uso, `REGION_ORDER` e o estado `lastResolution` não utilizado.
- **Testes**: regressão via Playwright em 390 px, 768 px e 1280 px (Hub, 5 abas do Empresário, 5 abas do Cartola, slots de save, conquistas, temporada completa) sem erros de console.

**Próximo passo exato (Ciclo 12):** iniciar o Modo 3 (Da Várzea ao Topo): tipos em `src/types/player.ts`, dados em `src/data/player/` (treinos, baladas, contratos, marketing), `src/stores/playerStore.ts`, mudar o modo para `available` em `GAME_MODES`, adicionar `case` no `App.tsx` e campo `player` no `SaveFile`/`saveSystem`.

### Auditoria de estabilidade — 2026-12-07
**Pedido:** rodar `npm run build`, procurar erros de TypeScript, importações quebradas e estado indefinido nos modos Empresário e Cartola, e corrigir tudo.

**Diagnóstico:**
- `npm run build` e `tsc -b --force` já passavam sem erros e sem importações quebradas.
- O `tsconfig.app.json` do template não ligava `strict`. Com `strict` + `noUncheckedIndexedAccess` apareceram 41 pontos de acesso a lista que podiam devolver `undefined`. Os perigosos liam a lista pelo valor salvo: nível de estádio/CT/sócio, rodada da Libertadores e próxima divisão. Um save antigo ou editado podia derrubar a tela ou a rodada.
- A persistência do Zustand só chama `migrate` quando a versão muda; um save da mesma versão com valores inválidos entrava sem checagem (ex.: CT em −3 mostrava "nível máximo" e escondia a obra seguinte).
- Bug de UI: ao fechar o resumo de fim de temporada, o relatório do último jogo reabria por cima.

**Correções:**
- `tsconfig.app.json`: `strict: true` e `noUncheckedIndexedAccess: true` ligados de vez (o build agora barra esse tipo de erro).
- `src/lib/safe.ts` (novo): `at`/`first` (leitura de lista com índice limitado), `finiteOr`, `intInRange`, `arrayOr`, `recordOr`, `mergeNumbers`.
- Acesso seguro aplicado em `ActionsTab`, `EmpireTab`, `VipTab`, `PresidentMode`, `StadiumTab`, `ranks.ts`, `squadPool.ts` (medalhão ausente e técnico padrão), `agentEngine.ts`, `presidentEngine.ts` (calendário, capacidade, sócios), `random.ts`, `agentStore.ts` (demissão por salário, escala de eventos) e `presidentStore.ts` (Libertadores, manutenção, CT, acesso/rebaixamento).
- `sanitizeAgent` e `sanitizePresident` normalizam todo estado carregado (arrays e objetos ausentes, números NaN, níveis fora do intervalo, itens/staff/empresas/técnico/patrocinador desconhecidos, divisão inválida, rodada, estágio da Libertadores). Usados em `migrate`, no novo `merge` da persistência e na importação/slots (`hydrateAgent`/`hydratePresident`).
- `dismissSeasonSummary` também limpa `lastReport`.

**Verificação:**
- `npm run build` e checagem estrita sem erros.
- Teste Playwright no servidor de desenvolvimento (avisos do React ativos): fluxo completo do Empresário (assinar, treinar, corres, vender, todas as abas, ticks), temporada inteira do Cartola até a temporada 2 com crises, todas as abas; save corrompido (estádio 99, CT −3, sócio 42, técnico inexistente, Libertadores no estágio 9), save v1 do Empresário e importação de JSON v1 do presidente. Resultado: zero erros e zero avisos no console.
- Simulações dos motores repetidas: ritmo igual ao do Ciclo 11.

**Próximo passo exato:** segue o Ciclo 12 (Modo 3: Da Várzea ao Topo).

### Humor ácido e referências do futebol brasileiro — 2026-12-07
**Pedido:** mais humor ácido e referências culturais reais do futebol brasileiro nos eventos aleatórios, manchetes e nomes de ações dos dois modos.

**Diretriz de conteúdo:** lugares, competições, instituições e bordões reais (Gávea, Parque São Jorge, São Januário, Maracanã, Fla-Flu, Copinha, VAR, Seleção, "não tem Mundial", "cheirinho", Nota de Repúdio, DVD de melhores momentos, pedido de música no programa de domingo) aparecem como cenário e piada. Golpes, escândalos e trapalhadas ficam sempre com clubes, cartolas e atletas fictícios do jogo; nenhuma pessoa real é citada.

**Empresário (`src/data/agent/`):**
- `actions.ts`: 15 corres renomeados/reescritos com mais veneno e 9 novos (DVD de melhores momentos enganador, live de dancinha, Nota de Repúdio Oficial, treino secreto fechado à imprensa, desbancar o "pai-empresário", proposta inventada da Arábia, "desconforto na coxa", espaço na mesa redonda de domingo, apresentação com beijo no escudo). Total: 31.
- Novo efeito `soften-risk` (−12% de risco no sucesso) em `types/agent.ts` e `agentStore.ts`, usado pela Nota de Repúdio.
- `news.ts` reescrito: 30 eventos aleatórios (eram 17) e manchetes novas de venda, assinatura, evolução, patente e suspensão.

**Cartola (`src/data/president/`):**
- `politics.ts`: textos reescritos e 7 ações novas (Nota de Repúdio Oficial, bicho dobrado no vestiário, treino secreto fechado à imprensa, exigir os áudios do VAR, recepção no aeroporto, camisa retrô "do título de 1981", pai de santo para quebrar o tabu). Total: 21.
- `crises.ts`: 6 crises novas (o reforço do DVD, áudio do vestiário vazado no grupo da família, gramado virou piscina, briga de mascotes, "o time jogou bem" após 0 a 4, faixa de cobrança no muro do CT). Total: 17.
- `headlines.ts` (novo): 23 manchetes de jogo por tipo de resultado (vitória, goleada, empate, derrota, vexame, clássico vencido/perdido), 19 fofocas do plantão com efeitos leves (aprovação, pressão, moral, cofre escalado) e manchetes de contratação de medalhão.
- `presidentStore.ts`: manchete do jogo sorteada pelo resultado; plantão de fofocas em ~35% das rodadas; notícias fixas (posse, salário atrasado, impeachment, sobrevivência) reescritas.

**Verificação:** build e checagem estrita sem erros; script confirma zero variáveis sem preencher nas manchetes e zero ids duplicados; teste Playwright no servidor de desenvolvimento (dois modos completos, saves corrompidos e v1, impeachment e recomeço) sem erros nem avisos; simulação de 6 temporadas do Cartola com ritmo igual ao anterior.

### Deploy para teste — 2026-12-07
- Projeto Netlify `bastidores-fc` criado (site id `6248cc6c-5dab-4cf3-b56c-f5bfb833009b`), URL https://bastidores-fc.netlify.app.
- `netlify.toml` adicionado: build `npm run build`, publicação de `dist`, Node 22 e redirecionamento de SPA para `index.html`.
- Primeiro deploy pronto (id `6b1715bb44bcd07c0bcf58fa`). O projeto nasceu com acesso restrito ao login da equipe Netlify.
- Para novos deploys: `npx -y @netlify/mcp@latest --site-id 6248cc6c-5dab-4cf3-b56c-f5bfb833009b --proxy-path <url do proxy gerado pela ferramenta de deploy>` na raiz do repositório.
- Senha de visitante pela Netlify recusada (erro 422, recurso de plano pago). Alternativa: `src/components/shared/AccessGate.tsx`, tela de senha no próprio jogo (SHA-256 da senha em `ACCESS_HASH`, acesso lembrado no LocalStorage). Segura visitantes casuais; não é proteção forte.
- O login de equipe da Netlify continua ligado até o dono do projeto desligar em Visitor access.

### Novo roadmap (pedido em 2026-12-07)
O usuário pediu "mais futebol" com crime: negociação de contratos no estilo Football Manager nos dois modos e com o mercado conectado, partida mais viva, atletas mais detalhados, mercado e janela de verdade, Estadual e Copa do Brasil, e crime dentro do contrato, fora de campo e com consequência. Os ciclos 12–17 acima substituem o antigo "Ciclos 12+"; os Modos 3 e 4 passaram para 18+.

### Ciclo 12 — 2026-12-07
**Construído:** atletas detalhados nos dois modos.
- `src/types/football.ts`: personalidade (profissional, baladeiro, mercenário, líder, pipoqueiro, raçudo, vaidoso), 8 atributos e cláusulas de contrato (luvas, multa rescisória, bônus por gol, direitos de imagem, % de revenda, pagamento por fora, retorno/gaveta).
- `src/lib/football.ts`: atributos por posição derivados de forma estável do overall + id (acompanham a evolução, sem migração), personalidades com pesos de negociação, gosto por dinheiro por fora, chance de denúncia e paciência; forma (1–10) com rótulos; cláusulas padrão; `normalizeTraits` para saves antigos; `updateForm`.
- `AgentPlayer` e `SquadPlayer` agora estendem `FootballTraits`; `SquadPlayer` ganhou `contractYears` e `suspendedRounds`. Geradores dos dois modos criam personalidade, forma e cláusulas; sanitizers completam saves antigos.
- Cartola: força do time considera forma, líderes em campo e pipoqueiros em clássico; cada titular recebe nota por jogo (melhor em campo no relatório), forma atualizada; baladeiros oscilam a moral; atletas suspensos ficam fora (`isAvailable`).
- Empresário: forma muda a cada trimestre e entra no valor de mercado; vaidoso ganha mais hype e perde mais devagar; baladeiro oscila a moral; notícias de fase artilheira e de vaia.
- `PlayerSheet` (compartilhado): ficha com atributos (destaque da posição, cores relativas ao overall), personalidade, forma, moral, entrega e contrato completo, inclusive contrato de gaveta. Abre ao tocar no nome do atleta na carteira, nos observados, no elenco e no mercado.
- `App.tsx`: os dois modos viraram pacotes carregados sob demanda (`React.lazy`), eliminando o aviso de pacote acima de 500 KB.

**Próximo passo exato (Ciclo 13):** `src/lib/negotiation.ts` (sessão com campos, demandas ideais por personalidade, avaliação, contraproposta, paciência, campos ilegais e denúncia) + `negotiationStore` + `NegotiationModal` estilo formulário do FM.

### Ciclo 13 — 2026-12-07
**Construído:** mesa de negociação no estilo do formulário de contrato do Football Manager.
- `src/lib/negotiation.ts`: sessão genérica com campos (valor, exigência, direção, aspecto, peso, ilegal, recorrente), satisfação por campo, avaliação geral (pesos da personalidade, gosto por dinheiro por fora, custo de retorno, humor), resposta: aceita (≥ 0,95), contraproposta que cede nos campos pendentes, recusa, proposta ofensiva (< 0,5 gasta paciência em dobro), levanta da mesa quando a paciência acaba e denúncia de proposta ilegal (personalidades honestas). Frases do outro lado com humor.
- `src/lib/contracts.ts`: três mesas prontas — clube → atleta (salário, duração, luvas, multa, bônus por gol, imagem; por fora do seu bolso e retorno para o presidente), compra do passe com o diretor do clube vendedor (valor, % de revenda, agrado ilegal) e agente → clube (salário, duração, luvas, multa, comissão da agência, comissão por fora para o Caixa 2).
- `src/stores/negotiationStore.ts` + `NegotiationModal` (montado no `App`): clima da proposta, paciência, histórico da conversa, cada campo com menos/mais, controle deslizante, exigência e indicador (atende/perto/longe), área "Por baixo da mesa" em vermelho, assinatura ou fechamento.
- Cartola: contratos com duração em temporadas; na virada saem de graça os que acabam (com tampão para não ficar abaixo de 14 atletas); `renewContract` aplica salário, duração e cláusulas, cobra luvas do cofre, por fora do bolso e soma retorno ao bolso; `negotiationFailed` bloqueia novas conversas por 3 rodadas e, na denúncia, sobe investigação, pressão e derruba aprovação. Novo recurso `investigation` (0–100).
- Empresário: "Negociar renovação" substitui a renovação por sorte (gasta 10 de energia); `applyContract` atualiza o contrato, paga comissão (limpo) e por fora (Caixa 2, com risco); denúncia sobe o risco e bloqueia o clube por 4 min.
- Balanceamento validado por simulação das 7 personalidades nas 3 mesas.

**Próximo passo exato (Ciclo 14):** compra de jogador no Cartola em duas etapas (passe com o clube + contrato com o atleta), propostas recebidas na janela (multa rescisória libera o atleta), venda negociada no Empresário com propostas de clubes, e mercado cruzado entre os dois modos (atletas da agência no mercado do Cartola e propostas do seu clube no Empresário).

### Ciclo 14 — 2026-12-07
**Construído:** mercado de verdade nos dois modos e ligação entre eles.
- **Cartola:** janelas de transferência nas rodadas 1–4 e 9–12 (`isWindowOpen`, `nextWindowRound`); mercado com clube de origem (rivais, base, clubes fictícios do exterior para medalhões); contratação em duas etapas pela mesa — passe com o diretor do clube vendedor (valor, % de revenda, agrado ilegal) e depois contrato com o atleta — via `signFromMarket` (cofre paga passe + luvas; bolso paga por fora; retorno vai para o bolso; investigação sobe por crime); venda direta só com a janela aberta.
- **Propostas recebidas (Cartola):** a cada rodada de janela, 50% de chance de um clube de divisão igual ou maior fazer proposta por um destaque; se a oferta bate a multa rescisória, o atleta sai na hora e o clube recebe a multa; caixa no Gabinete com aceitar, negociar (mesa `clubSaleSession`, com retorno ilegal para o presidente) e recusar (moral cai, mais para mercenário).
- **Empresário:** propostas de clubes a cada abertura de janela (`offers`), com chance por hype, forma e potencial, inclusive da região seguinte; multa rescisória paga transfere sozinha; caixa "Propostas na mesa" com aceitar, negociar em duas etapas (passe com `agentSaleSession` — valor, % que a agência mantém, luvas em dinheiro vivo — e contrato do atleta no clube novo com `agentToClubSession`) e recusar. Após a venda, a agência continua representando o atleta (com a % mantida).
- **Modos conectados (`src/lib/crossMode.ts`):** o mercado do Cartola lista atletas da sua agência compatíveis com a divisão (compra com confirmação: agência recebe a parte + 5%, risco e investigação sobem); na abertura da janela do Empresário, o seu clube pode fazer proposta por um atleta da agência (`fromUserClub`). Conquistas novas: Conflito de Interesses e Contrato de Gaveta.
- **Calibragem:** propostas de abertura entre 70% e 86% de satisfação (firmes, sem ofender); passos dos valores entre 2% e 10%.
- **Correção de trava:** sem 11 atletas aptos ou abaixo de 14 no elenco, o clube sobe garotos da base automaticamente; botão "Subir da base" no Futebol.
- **Verificação:** build e checagem estrita sem erros; testes Playwright (contratação em duas etapas, compra da própria agência, propostas no Gabinete, venda em duas etapas no Empresário) e regressão completa sem erros nem avisos; 4 simulações de 6 temporadas sem trava.

**Próximo passo exato (Ciclo 15):** partida ao vivo no Cartola: motor lance a lance (`matchEngine.ts`), mentalidade, substituições, cartões e lesões em campo, notas por atleta e intervalo para mexer no time.

### Ciclo 15 — 2026-12-07
**Construído:** partida ao vivo no Cartola.
- `src/lib/matchEngine.ts`: motor minuto a minuto com força do time em campo recalculada a cada lance (overall, moral, entrega, forma, cansaço após os 70', jogadores a menos), 5 mentalidades (retranca, defensiva, equilibrada, ofensiva, abafa) com ataque/exposição, chances (1 em 3 vira gol, autor ponderado por posição, overall e forma), defesas, amarelos (pendurado "tira o pé"), vermelhos (segundo amarelo ou direto), expulsões do adversário, lesões, VAR e lances de cor com humor, intervalo, acréscimos, até 5 substituições e "pular para o fim".
- Calibragem por 1.000 partidas por cenário: mandante igual vence ~55%; +8 de força vence ~85%; retranca segura empates contra time mais forte; abafa abre o jogo sem ser vantagem automática; ~2,3 amarelos, ~0,2 vermelho e ~0,2 lesão por jogo.
- `presidentStore`: `liveMatch` salvo (retoma depois de fechar o jogo), `startLiveMatch` (sobe garotos da base se faltar gente, vantagem de técnico, bicho, mando e arbitragem), `liveAdvance`, `liveResume`, `liveMentality`, `liveSubstitute`, `liveSimulateToEnd`, `finishLiveMatch`; `playRound(forced)` aplica o placar, os autores, quem jogou (notas e forma), expulsões (suspensão de 1 rodada) e lesões em campo.
- `MatchLiveModal`: placar com escudos, relógio e barra de tempo, pausar, velocidades 1x/2x/4x, mentalidade, substituições (pendurados e machucados destacados), narração com cores por tipo de lance, intervalo e relatório.
- `PlayRoundButton`: "Ao vivo" (principal) e "Simular" (resultado direto).

**Próximo passo exato (Ciclo 16):** generalizar a Libertadores num sistema de copas (`src/data/president/cups.ts`): Estadual (rodadas 1, 5, 9), Copa do Brasil (3, 7, 11, 14, 17) e Libertadores (4, 8, 12, 16), com prêmios, adversários por fase, títulos, conquistas e migração do estado antigo.

## Ajuste — "Corres" vira "Jogadas" (Empresário)
- Aba, botões ("Fazer a jogada"), modal de resultado, QG, VIP, Atletas, descrição do modo no hub, conquista ("Primeira Jogada") e item renomeados de "Corres" para "Jogadas".
- O id interno da conquista (`primeiro-corre`) foi mantido para não quebrar saves existentes.

## Ciclo 16 — Copas (Estadual, Copa do Brasil, Libertadores) ✅
- `src/data/president/cups.ts`: definição genérica de copas (rodadas de meio de semana, fases, prêmios por fase, aprovação pelo título, peso de zebra), `seasonCups`, `cupOpponent` (Estadual com locais e um grande de time misto na final; Copa do Brasil com sorteio misturando divisões e grandes a partir das oitavas; Libertadores com clubes sul-americanos) e `cupPrize` (Estadual escala com a divisão).
- Calendário: Estadual nas rodadas 1, 5 e 9; Copa do Brasil em 3, 7, 11, 14 e 17; Libertadores (se classificado) em 4, 8, 12 e 16. Jogo único com pênaltis; quando o clube é o azarão a diferença técnica pesa 60% (80% na Libertadores).
- `presidentStore`: `cups` substitui `libertadores`; o motor joga todas as copas da rodada (também após a partida ao vivo), soma prêmios em `finance.other`, gera manchetes e destaques do relatório e conta títulos (`estaduais`, `copasDoBrasil`, `libertadores`), com aprovação e moral. Virada de temporada recria as copas; saves antigos migram a Libertadores e entram nas copas que ainda não começaram.
- UI: seção "Copas" na aba Futebol com chaveamento por fase, placar, pênaltis e status (campeão/eliminado/próximo jogo). Tela de fim de gestão soma todas as taças.
- Conquistas novas: "Dono do Estado" (Estadual) e "Atalho para a Glória" (Copa do Brasil).
- Balanceamento (sim com bot, 12 carreiras de 8 temporadas): títulos estaduais ~19% na Série D, ~28% na C, ~50% na B, ~27% na A; Copa do Brasil 0% na D/C, ~6% na B, ~13% na A; Libertadores rara.
- Verificação: `npm run build` ok, `tsc` estrito ok, regressão Playwright sem erros.

**Próximo passo exato (Ciclo 17):** crimes do Cartola (combinar resultado, apostar contra o próprio time, mala branca, aliciar rival), jogadas criminosas do Empresário e consequências por patamar de investigação/risco (inquérito, operação da PF, delação, perda de pontos no STJD, prisão como fim de jogo).

## Ciclo 17 — Crime fora de campo e consequências ✅
- `src/data/president/schemes.ts`: 4 esquemas do Cartola (combinar resultado +14 no jogo; mala branca −12 para o concorrente direto; apostar 25% do patrimônio contra o próprio time, −16 no jogo e paga 2,8×; aliciar o craque do concorrente, −5 de força até o fim da temporada), cada um com custo pessoal escalado, investigação, chance de vazar na hora e recarga. Patamares da justiça (35 inquérito, 60 operação da PF, 80 STJD, 100 prisão), criminalista, nomes de operações e manchetes de delação.
- `presidentStore`: `pendingSchemes`, `schemeCooldowns`, `justiceLevel`, `schemesBlockedUntil`; `runScheme` e `hireCriminalLawyer`; os esquemas entram no cálculo da rodada e da partida ao vivo. A cada rodada a investigação esfria 1,5; com a PF no caso há 12% de delação (+10). Patamares disparam uma vez: inquérito (+pressão), operação (confisca 35% do patrimônio, −12 aprovação, trava esquemas por 3 rodadas), STJD (−6 pontos na tabela, −10 aprovação), prisão (fim de jogo `prisao`, confisca 70%). O patamar volta quando a investigação cai 20 abaixo dele. Desvio de verba agora também sobe a investigação.
- Empresário: 5 jogadas criminosas novas (gato no cartório, cartão encomendado para as bets, mala branca, placar encomendado por "investidores" asiáticos, clube de fachada em Malta). Com risco ≥ 80 a PF pode fazer operação (45%/min, recarga de 4 min): apreende 40% do dinheiro sujo, −12 de risco, −5% de prestígio, e atleta com perfil dedo-duro pode delatar (+8 de risco). Aviso "PF de olho" no topo.
- UI: indicador "PF" no topo do Cartola; seção "Esquemas" na aba Cofre com medidor e patamares, criminalista, adversário da rodada, concorrente direto, esquemas armados e cards com custo/investigação/chance de vazar; tela de fim de gestão "Preso".
- Conquistas: Acordou às 6h, Homem da Mala, Busca e Apreensão, Perdeu no Tapetão, Sol Quadrado.
- Balanceamento (30 carreiras de 4 temporadas por estilo): limpo 0 prisões e 0,23 acesso/carreira; esquema pontual com criminalista 0 prisões e 0,50 acesso/carreira (mais impeachments por escândalo); esquema toda rodada vai preso em ~33 rodadas (com criminalista) ou ~14 (sem).
- Verificação: `npm run build` ok, `tsc` estrito ok, regressão Playwright sem erros, teste de tela dos esquemas e da prisão.

**Próximo passo exato:** decidir entre reforçar a ligação entre os modos (dinheiro sujo da agência pagando os "por fora" do presidente, jogadas do Empresário afetando o clube do usuário, agência seguindo com o atleta vendido ao próprio clube) ou começar os Modos 3 e 4.

## Ciclo 18 — Banco de clubes reais (Séries A–D & Libertadores) ✅ (2026-12-08)
- `src/types/clubs.ts`: `RealClub` (nome, nome completo, sigla, cidade/UF ou país, estádio e capacidade, cores primária/secundária/terciária, padrão de escudo, prestígio 1–100, receita aproximada em R$ mi, divisão, rivais) e `BadgePattern` (lisa, listras verticais/horizontais, faixa, faixa diagonal, diagonal, cruz, tricolor, meio a meio).
- `src/data/realClubs.ts`: 94 clubes — 20 Série A, 20 Série B, 20 Série C, 22 Série D e 12 sul-americanos (River, Boca, Racing, Estudiantes, Peñarol, Nacional, Olimpia, Cerro, Colo-Colo, LDU, Independiente del Valle, Atlético Nacional). Utilitários `getRealClub`, `realClubsOf`, `realClubsOfState`, `isRealDerby` (rival declarado ou mesma cidade), `isGiant`, `gameBudget` (receita real × 0,025 = economia do jogo).
- `src/data/president/clubs.ts`: `RIVALS_BY_DIVISION` e `LIBERTADORES_CLUBS` agora vêm do banco real; `buildRivals(divisão, temporada, clubeReal)` sorteia 9 rivais da divisão, puxa até 3 clássicos do usuário e calcula a força pelo prestígio relativo; `isDerby(rivais, id)` usa a marca `derby` (saves antigos mantêm a regra do primeiro rival).
- `src/lib/realClubSetup.ts`: condições de posse por clube (divisão, cofre, dívida herdada, aprovação, pressão, estádio pela capacidade real, CT, sócio-torcedor, torcida, bônus do elenco e situação: "Gigante em crise", "Elite com o pé no rebaixamento", "Tradicional tentando voltar", "Pequeno com sonho grande").
- Cartola: tela de posse com abas "Clube real" (filtro por série, busca por nome/cidade/UF, escudo, ficha com estádio, prestígio, receita, cofre, dívida, aprovação e clássicos) e "Clube próprio" (fluxo antigo, Série D). `startCareer` aceita `realClubId`; perfil guarda cidade, UF e estádio real (aparece na aba Estádio).
- Copas: Estadual com os clubes do estado do usuário (grandes na final; sendo da Série A, final contra outro grande); Copa do Brasil e propostas de compra com clubes reais, sem cruzar com o próprio clube; Libertadores com os sul-americanos reais. Mercado mostra clubes de origem reais. Torcida de clube real escala com o prestígio a cada temporada.
- `src/components/shared/ClubBadge.tsx`: gerador de escudo SVG (forma de escudo, 9 padrões, sigla com contorno). `ClubCrest`/`RivalBadge` passaram a usá-lo em tabela, próximo jogo e partida ao vivo.
- Regra editorial: esquemas do Cartola reescritos para "consultoria" de fachada, clube-satélite e empresário de fachada; campos ilegais das mesas de negociação com clubes reais viraram "Agrado para o intermediário" e "Retorno via consultoria".
- Conquista "Elite do Futebol" só vale com acesso (assumir um gigante não conta).
- Compatibilidade: saves antigos continuam com os rivais fictícios até a virada de temporada (depois entram os reais); perfil sem `realClubId` segue como clube próprio. Nenhuma migração destrutiva.
- Verificação: `npm run build` sem erros; simulação de 3 temporadas com Flamengo, Vasco, Corinthians, Juventude, Portuguesa, Sport, Náutico e clube próprio sem travas; teste Playwright da posse com o Flamengo e rodada simulada sem erros de console.
- Observação para o balanceamento (Ciclo 25+): a economia da Série A (bilheteria de estádio grande) enche o cofre rápido para quem já começa na elite.

**Próximo passo exato (Ciclo 18B):** elencos reais da Série A (ver diretriz acima). Depois, Ciclo 19: usar os clubes reais no Modo Empresário (propostas de compra/empréstimo de clubes reais da Série A/B e europeus fictícios ou reais só como destino, sondagens da imprensa citando clubes e rivalidades) e evoluir o `ClubBadge` com estrelas de títulos, exibindo-o em propostas, cabeçalhos e tabelas de todos os modos.

### Redesign visual — 2026-12-08
**Construído:** redesign esportivo completo sem mexer em mecânicas, stores, saves ou acesso.
- Base: fundo de estádio noturno (refletores esmeralda e dourado), cards VIP em vidro (`.glass`), fontes Rajdhani + Inter + JetBrains Mono, `overflow-x-hidden` global. `Section`, `Modal` (agora em portal no `<body>` e com `size="lg"`), `ActionButton` (feedback de toque) e `MiniBar` (brilho) atualizados.
- `src/components/ui/`:
  - `PlayerCard.tsx`: carta estilo Ultimate Team com raridade por overall (Bronze < 65, Prata 65–74, Ouro 75–84, Craque 85+ com brilho), overall, posição, silhueta, forma (seta), ícone da personalidade, barras de atributos, moral e selo (% do passe, valor, salário). `rarityOf` exportado.
  - `ClubBadge.tsx`: escudo vetorial com 3 formas, brilho, filete interno, estrelas de títulos e sigla com contraste automático; `badgeForName`/`NamedClubBadge` dão escudo estável a clubes conhecidos só pelo nome (reais do `REAL_CLUBS` ou fictícios). Só geometria genérica, sem logotipos. `components/shared/ClubBadge.tsx` virou reexportação.
  - `LiveMatchHUD.tsx`: placar de TV com escudos, tag AO VIVO, relógio pulsante, autores dos gols, barra de pressão (lances dos últimos 12 min + mentalidade), animação de gol/gol sofrido/cartão/VAR/pênalti e narração lance a lance com ícones. Usado no `MatchLiveModal`.
  - `NewsTicker.tsx`: "Plantão da Bola" com tag vermelha pulsante e manchetes deslizando (notícias das stores + manchetes de enchimento). No Hub, Empresário e Cartola.
  - `StatBar.tsx`: barra segmentada com brilho; `dangerAt`/`dangerBelow` deixam vermelha e pulsando (risco, PF e pressão ≥ 75%, aprovação perto do impeachment). Nos headers dos dois modos.
  - `FloatingNumbers.tsx` + `src/stores/feedbackStore.ts`: números flutuantes ("+R$ 50 mil", "−15 Energia", "+5% Risco") no ponto do toque, só para mudanças de recurso que vêm de uma ação do jogador (ticks do relógio são ignorados). Ligado em `lib/gameEvents.ts`.
  - `NewspaperModal.tsx`: capa de jornal ("Gazeta da Bola") para título, acesso, impeachment, prisão, SAF e suspensão FIFA; plantão urgente de TV (some em 6,5 s) para janela de transferências aberta, operação da PF e proposta de SAF. Disparos em `lib/gameEvents.ts`.
  - `SaveSyncBadge.tsx`: indicador "Save local · agora" na sidebar.
- Navegação: `TabNav` virou sidebar fixa no desktop (lg, com escudo/avatar do perfil, indicador ativo brilhante e save), abas no tablet e bottom-nav estilo app no celular. Contêiner dos modos usa `lg:pl-64`.
- Hub: barra de perfil (save local, som, atalho para saves, sair da área VIP via `lockAccess`), ticker, título novo e cards de modo com ilustração de estádio e status do save.
- Empresário: atletas observados, carteira e propostas com `PlayerCard` e escudos dos clubes. Cartola: elenco em Lista ou Cartas, mercado com cartas, selo de raridade na lista, escudos na tabela, brasão com estrelas na sidebar.
- Testado em 390px e 1366px (Hub, Empresário, Cartola, partida ao vivo) sem erro de console e sem rolagem horizontal.

**Próximo passo:** seguir o roadmap (18B/18C/18D, depois Ciclo 19 só com a parte de mercado/clássicos, pulando o 20).

## Ciclo 18B — Elencos reais da Série A 2026 ✅ (2026-12-08)
**Construído:**
- `src/types/clubs.ts`: `RealPlayerPosition` (GOL, ZAG, LD, LE, VOL, MC, MEI, PD, PE, ATA) e `RealPlayer` (id, nome, nome completo, clube, posição, idade, nacionalidade, valor de mercado em R$, overall, potencial, fim de contrato, salário mensal).
- `src/data/realPlayersSerieA.ts`: 443 jogadores reais dos 20 clubes da Série A 2026 (Flamengo 24, Palmeiras 25, Corinthians 19, São Paulo 27, Cruzeiro 24, Atlético-MG 23, Fluminense 27, Botafogo 21, Vasco 23, Bahia 23, Internacional 20, Santos 25, Bragantino 21, Vitória 20, Athletico-PR 18, Coritiba 20, Chapecoense 23, Remo 17, Mirassol 21, Grêmio 22). Overall vem do valor (64 + 7·log10(valor em R$ mi)), com bônus de veterano (32+) e desconto de jovem (≤ 21); potencial pela idade; contrato e salário derivados do valor/idade (determinísticos pelo id).
- `src/data/realPlayers.ts` (índice): `REAL_PLAYERS`, `getPlayersByClub`, `getRealPlayer`, `hasRealSquad`, `getFreeAgents` (contrato até 2026), `searchRealPlayers` (sem acento/caixa). Os Ciclos 18C/18D só acrescentam listas aqui.
- `src/lib/realSquad.ts`: `GAME_POSITION` (LD/LE → LAT, VOL/MC → VOL, MEI → MEI, PD/PE → PNT), `realToSquadPlayer` (salário na escala do jogo via `salaryFor`, craque com overall ≥ 78, fama pelo valor), `buildRealSquad` (até 24 reais cobrindo o modelo de 18; posição sem nome real é completada com gerado) e `realMarketPlayers` (5 reais de outros clubes da elite no mercado da Série A; na Série B só reais com overall ≤ 70; envelhecem com as temporadas).
- Cartola: assumir clube da Série A começa com o elenco real; mercado inicial e de cada virada de temporada traz jogadores reais de outros clubes (sem repetir quem já está no elenco). `SquadPlayer.realId` (opcional) guarda o vínculo; saves antigos seguem iguais (campo opcional, sem migração).
- Ficha do clube na posse mostra "Elenco real 2026: N jogadores · destaques".
- Atleta gerado nunca recebe nome ou apelido igual ao de um jogador real (`makeName` refaz o sorteio).
- `realClubs.ts` atualizado para a temporada 2026: Mirassol, Coritiba, Chapecoense e Remo na Série A; Fortaleza, Juventude, Criciúma e Atlético-GO na Série B.

**Fontes e limites dos dados:** o Transfermarkt recusa acesso automatizado e Wikipédia, ogol, ESPN e Vavel não resolvem no ambiente de desenvolvimento (rede limitada à Netlify). Os nomes vieram de guias de elenco 2026 da imprensa (Itatiaia "no Brasileirão 2026: ficha, elenco…", Lance!, O Tempo, CNN Brasil, Band, Tupi, Gazeta Esportiva) e listas de inscritos da Conmebol, via busca na web em 08/12/2026. Só entrou nome que apareceu numa dessas fontes; quando duas fontes punham o mesmo atleta em clubes diferentes (ex.: Ferraresi, Allan, Cauly, Matheus Pereira, Zé Ivaldo), ficou um clube só. Idades da temporada 2026 e valores de mercado são **estimativas** (ordem de grandeza em R$, não o número oficial do Transfermarkt). Muitas listas são do começo/meio de 2026; transferências do segundo semestre podem faltar. Nomes completos não estavam nas fontes: `fullName` repete o nome conhecido.
**Clubes parciais (completados com gerados no jogo):** Corinthians (19), Athletico-PR (18), Remo (17). Para melhorar os dados, liberar no ambiente "bastidores-fc" os hosts `pt.wikipedia.org`, `en.wikipedia.org` e `www.ogol.com.br` permitiria conferir idade, nome completo e contrato.

**Verificação:** `npm run build` sem erros de TypeScript; Playwright no preview: posse do Flamengo mostra "Elenco real 2026: 24 jogadores · destaques Lucas Paquetá (80), Samuel Lino (79), Danilo (78)"; aba Futebol com Rossi, Léo Ortiz, Arrascaeta, Pedro, Carrascal etc.; rodada simulada; zero erros de console.

**Observação de balanceamento (Ciclo 25+):** gigantes com elenco real ficam com força ~79 contra rivais de 64–75; rever a força dos rivais reais (média do elenco real em vez do prestígio) quando todos os elencos existirem.

**Próximo passo exato (Ciclo 18C):** elencos reais da Série B 2026 em `src/data/realPlayersSerieB.ts` (mesmo formato `Seed` e `build`; reaproveitar `overallFromValue`/`potentialFrom` exportados), registrar no índice `src/data/realPlayers.ts`, liberar `realMarketPlayers` para puxar reais da Série B nas divisões B e C. Os 20 clubes da Série B 2026 estão em `realClubsOf('serie-b')` (Sport, Ceará, Fortaleza, Juventude, Goiás, América-MG, Ponte Preta, Guarani, Novorizontino, Avaí, CRB, Vila Nova, Paysandu, Criciúma, Atlético-GO etc. — conferir a lista oficial de 2026 e ajustar `realClubs.ts` se necessário). Busca que funcionou: "<Clube> no Brasileirão 2026: ficha, elenco, ambições e análise" (Itatiaia) e "<Clube> elenco 2026 lista completa" em modo extended.

## Ciclo 18C — Elencos reais da Série B 2026 ✅ (2026-12-08)
**Construído:**
- `src/data/realClubs.ts`: Série B corrigida para a temporada 2026 (lista da CBF e classificação final): Náutico, Londrina, São Bernardo e Athletic sobem para a B; Guarani, Paysandu, Amazonas e Ferroviária vão para a C (C continua com 20 clubes).
- `src/data/realPlayerBuild.ts` (novo): `Seed`, `build`, `overallFromValue`, `potentialFrom`, contrato e salário estimados, compartilhados por todos os bancos de elencos (a Série A passou a importar daqui e reexporta `overallFromValue`/`potentialFrom`).
- `src/data/realPlayersSerieB.ts` (novo): 406 jogadores reais dos 20 clubes da Série B 2026 (Sport 20, Ceará 23, Fortaleza 22, Juventude 20, Novorizontino 25, Goiás 18, Atlético-GO 21, Vila Nova 21, América-MG 22, Avaí 19, Criciúma 17, CRB 21, Cuiabá 16, Botafogo-SP 15, Náutico 23, Londrina 22, São Bernardo 21, Athletic 19, Operário-PR 20, Ponte Preta 21).
- `src/data/realPlayers.ts`: índice junta Série A + Série B (`getPlayersByClub`, `getRealPlayer`, `hasRealSquad`, `getFreeAgents`, `searchRealPlayers` já cobrem a B).
- `src/lib/realSquad.ts`: `REAL_MARKET_SOURCES` define de onde vêm os reais no mercado do Cartola: Série A = elite inteira; Série B = Série B inteira + elite com overall ≤ 70; Série C = Série B com overall ≤ 64; Série D sem reais.
- Cartola: assumir clube da Série B começa com o elenco real (ficha da posse mostra "Elenco real 2026: N jogadores · destaques"); mercado da B traz reais de outros clubes da B e reservas da elite.
- Transferências de meio de ano confirmadas nas fontes da B saíram da Série A (um clube só por jogador): Lucas Mugni (Mirassol → Ceará), Renzo López (Vitória → Ceará), Everton Galdino (Mirassol → Vila Nova), Higor Meritão (Chapecoense → Vila Nova). Homônimos de clubes diferentes (ex.: Luiz Otávio do Ceará e do Mirassol, Richard goleiro do Ceará e volante do Inter) são atletas distintos.

**Fontes e limites dos dados:** Transfermarkt, Wikipédia, ogol, ESPN, Vavel e placardefutebol não abrem a partir do ambiente (DNS bloqueado, inclusive pelo agente de fetch). Os nomes vieram de busca na web (modo extended) em listas de elenco e relacionados da imprensa regional (Diário do Nordeste, O Povo, Diário de Pernambuco, NE45, O Tempo, Diário de Goiás, Mais Goiás, O Popular, CBN Campinas, CBN Ribeirão, DGABC, Rádio Eldorado, Gazetaweb, NSC Total), site oficial do Novorizontino, páginas de elenco da CBF e prováveis escalações da Série B 2026. Quando um nome aparecia em dois clubes (Madson, Maguinho, Airton, Marcelo Ajul, Bryan Borges, William Pottker, Luan Polli etc.), ficou no clube da fonte mais recente; nomes duvidosos (Zé Marcos, Fernando Sobral, Neto Pessoa, Gabriel Fuentes, Jean Lucas, Marcinho, Felipinho) ficaram só no clube da Série A. Idades, nacionalidades de estrangeiros pouco conhecidos e valores são **estimativas**; posições de jogadores citados só como "defensor"/"meio" foram atribuídas pela função nas escalações. A temporada 2026 já terminou (campeão Novorizontino, vice Juventude; rebaixados América-MG, Avaí, Londrina e Ponte Preta), mas o jogo usa o elenco de 2026 como foto do início da carreira.
**Clubes parciais (completados com gerados no jogo):** Botafogo-SP (15), Cuiabá (16), Criciúma (17), Goiás (18), Athletic (19), Avaí (19).

**Verificação:** `npm run build` (tsc -b + vite) sem erros; Playwright no preview (senha `notaderepudio`): posse do Sport mostra "Elenco real 2026: 20 jogadores · destaques Carlos de Pena (71), Marcelo Benevenuto (67), Zé Gabriel (67)"; aba Futebol com Halls, Benevenuto, Habraão etc. (23 no elenco, completado com gerados); mercado com reais do Náutico e da Ponte Preta; rodada 1 simulada contra o Botafogo-SP e rodada 2 contra o América-MG; zero erros de console.

**Próximo passo exato (Ciclo 18D):** elencos reais das Séries C e D e dos 12 sul-americanos em `src/data/realPlayersLowerAndSouthAmerica.ts` (14–18 por clube, mesmo formato `Seed`/`build` de `realPlayerBuild.ts`), registrar no índice `src/data/realPlayers.ts` e ampliar `REAL_MARKET_SOURCES` (C com reais da C; D com reais da D; Libertadores pode usar os sul-americanos como rivais com elenco). Conferir a lista oficial da Série C 2026 em `realClubs.ts` (a Série B 2026 já foi corrigida) e começar pelos sul-americanos e pela Série C, que têm mais cobertura na imprensa. Busca que funcionou: "elenco do <Clube> 2026 posição por posição goleiros zagueiros laterais volantes meias atacantes" em modo extended.

## Ciclo 18D (parte 1) — Elencos reais da Série C 2026 e dos sul-americanos ✅ parcial (2026-12-08)

**O que mudou para o jogador:** ao assumir um clube da Série C (Paysandu, Guarani, Santa Cruz, Figueirense, Ituano, Botafogo-PB…) o Cartola começa com o elenco real de 2026; o mercado da Série C passa a oferecer jogadores reais da própria Série C (além dos da Série B com overall até 63) e o da Série D recebe reservas reais da Série C (overall até 56); na Série A o mercado também traz sul-americanos da Libertadores (overall até 80: River, Boca, Racing, Estudiantes, Peñarol, Nacional etc.). A Série C do jogo agora é a lista oficial de 2026.

**Construído:**
- `src/data/realPlayersLowerAndSouthAmerica.ts`: 469 jogadores reais. Sul-americanos (200): River Plate 19, Boca Juniors 20, Racing 17, Estudiantes 19, Peñarol 17, Nacional 17, Olimpia 16, Cerro Porteño 12, Colo-Colo 18, LDU 15, Independiente del Valle 16, Atlético Nacional 14. Série C (269): Paysandu 16, Guarani 9, Santa Cruz 15, Amazonas 4, Ferroviária 3, Volta Redonda 11, Figueirense 16, Ituano 16, Botafogo-PB 15, Caxias 15, Brusque 15, Confiança 16, Floresta 14, Maringá 15, Ypiranga 15, Anápolis 14, Barra-SC 15, Inter de Limeira 16, Itabaiana 17, Maranhão 12.
- Escala da Série C: `build(clubId, seeds, maxOverall, shift)` em `realPlayerBuild.ts` ganhou teto e ajuste opcional; a Série C usa teto 62 e −4 (faixa de força da divisão 51–60), para um veterano barato não virar craque.
- `src/data/realClubs.ts`: Série C 2026 oficial (Amazonas, Anápolis, Barra-SC, Botafogo-PB, Brusque, Caxias, Confiança, Ferroviária, Figueirense, Floresta, Guarani, Inter de Limeira, Itabaiana, Ituano, Maranhão, Maringá, Paysandu, Santa Cruz, Volta Redonda, Ypiranga). Entram Barra-SC, Itabaiana e Maranhão; Anápolis e Inter de Limeira sobem da D; ABC, Tombense, CSA, Sampaio Corrêa e Ferroviário descem para a D (Série D agora com 25 clubes no banco).
- `src/data/realPlayers.ts`: índice inclui a nova lista (`getPlayersByClub`, `getFreeAgents`, `searchRealPlayers` cobrem A, B, C e sul-americanos).
- `src/lib/realSquad.ts`: `REAL_MARKET_SOURCES` aceita qualquer `RealClubDivision` (inclui `sul-americano`) e ganhou as regras da C e da D descritas acima.

**Fontes e regras:** busca na web (WebSearch extended) em listas de plantel/convocados de Infobae, ESPN (listas de buena fe da Libertadores 2026), T13, RedGol, El Observador, Montevideo Portal, Fichajes, site oficial do IDV; na Série C, Placar de Futebol, Goal, Ponto PB, Jornal da Paraíba, Tudo Aqui SC, ND Mais, Rádio Caxias, NE45, Diário de Pernambuco, Futebol Interior, O Povo, Maringá Post, Imirante, NSC Total e CBN Paraíba. Vavel, ogol, ESPN e Transfermarkt não abrem do ambiente (DNS bloqueado até para o agente web-fetch). Só entra nome citado como elenco de 2026; jogador que já está na Série A/B ficou só lá (Kevin Castaño, Adam Bareiro, Ygor Catatau, Igor Maduro, Dalberson, Thayllon, Warley, Jonas Toró, Diego Tavares, Biel Fonseca). Idade, valor e posição detalhada (quando a fonte só dizia "defensor" ou "meio-campista") são estimativas.

**Clubes parciais (completados com gerados no jogo):** Ferroviária (3, só goleiros confirmados), Amazonas (4, só defensores com posição), Guarani (9), Volta Redonda (11), Cerro Porteño (12), Maranhão (12).

**Verificação:** `npm run build` (tsc -b + vite) sem erros; Playwright no preview (senha `notaderepudio`): seleção do Paysandu mostra "Elenco real 2026: 16 jogadores · destaques Gabriel Mesquita (62), Edílson (62), Castro (58)"; posse do Paysandu na Série C com Gabriel Mesquita, Castro, Bonifazi, Taboca, Marcinho etc. (média do XI 57, rivais 50–58); mercado com reais da C e da B (Lucas Bonifácio do Maringá, Bruno Mezenga do Ituano, Luizão do CRB, Léo Aragão do Avaí); rodada 1 simulada e rodada 2 contra o Maringá; zero erros de console.

**Próximo passo exato (Ciclo 18D parte 2):** elencos reais da Série D 2026 no mesmo arquivo (`SERIE_D` em `realPlayersLowerAndSouthAmerica.ts`, 14–18 por clube, com teto/ajuste próprios, sugestão teto 58 e −7, faixa da D 44–54). Antes, conferir a lista oficial da Série D 2026 (a CBF ampliou a D; hoje o banco tem 25 clubes: Portuguesa, Santo André, Paraná, Juventus-SP, XV de Piracicaba, América-RN, Treze, Campinense, Rio Branco-AC, Tuna Luso, Joinville, Brasil de Pelotas, Aparecidense, Gama, Moto Club, River-PI, Sergipe, Manaus, Nova Iguaçu, Marcílio Dias, ABC, Tombense, CSA, Sampaio Corrêa, Ferroviário) e cadastrar pelo menos os clubes do banco que jogaram a D de 2026. Depois, ampliar `REAL_MARKET_SOURCES['serie-d']` com reais da própria D, marcar o 18D como [x] e seguir para o Ciclo 19. Busca que funcionou: "<Clube> elenco 2026 Série C jogadores goleiros zagueiros laterais volantes meias atacantes" em modo extended (Placar de Futebol costuma vir com posições). Se der tempo, completar Ferroviária, Amazonas e Guarani.

## Ciclo 18D (parte 2) — Elencos reais da Série D 2026 ✅ (2026-12-08)

**O que mudou para o jogador:** ao assumir um clube da Série D (ABC, Portuguesa, Ferroviário, Sampaio Corrêa, América-RN, Joinville, Treze, Moto Club, Tombense, Gama…) o Cartola começa com o elenco real de 2026; o mercado da Série D passa a oferecer jogadores reais da própria D (além dos reservas da Série C com overall até 56). Com isso, as quatro divisões e os sul-americanos têm elencos reais.

**Construído:**
- `src/data/realPlayersLowerAndSouthAmerica.ts`: novo bloco `SERIE_D` com 372 jogadores reais em 23 clubes e o export `REAL_PLAYERS_SERIE_D` (entra em `REAL_PLAYERS_LOWER_AND_SOUTH_AMERICA`, logo no índice `realPlayers.ts`). Por clube: Portuguesa 16, ABC 18, CSA 8, Sampaio Corrêa 18, América-RN 18, Joinville 16, Treze 18, Brasil de Pelotas 16, Manaus 18, Sergipe 16, Marcílio Dias 17, Ferroviário 16, Moto Club 18, Tombense 18, Gama 18, Nova Iguaçu 14, Aparecidense 18, Tuna Luso 15, River-PI 16, XV de Piracicaba 17, Juventus-SP 11, Campinense 16, Paraná 16.
- Escala da Série D: `build(clubId, seeds, 58, -9)`: a base fica em torno de 50 e os veteranos rodados (Wallyson, Ciel, Kieza, Hudson, Botteghin) chegam a 56–58; média do XI de um clube da D ≈ 50, dentro da faixa 44–54 da divisão.
- `src/lib/realSquad.ts`: `REAL_MARKET_SOURCES['serie-d']` agora puxa a própria Série D (sem teto) e a Série C (overall até 56).
- `src/data/realPlayers.ts`: comentário do índice atualizado (A, B, C, D e sul-americanos).

**Fontes e regras:** a Série D 2026 teve 96 clubes em 16 grupos (CBF, NSC Total, Band). Busca na web (WebSearch extended) em Netlusa, Tribuna do Norte, Futebol Interior, Tribuna Hoje, Imirante, Placar de Futebol, Agora RN, TerFaro, Ponto Norte, Paraíba Online, Jornal da Paraíba, Portal Esporte Manaus, Portal Raiz Digital, Fix News, Diarinho, Esporte Campeão, Diário do Nordeste, O Povo, site do Ferroviário, Tribuna de Minas, Correio Braziliense, zerozero, Esporte Goiano, ogol, Estado do Pará Online, site do XV de Piracicaba, NE45, Rádio da Mata e Bem Paraná. Só entra nome citado como elenco de 2026; quem apareceu em dois clubes ficou só no mais recente (Ciel no Ferroviário, Buba no Treze, Patrik Dias no Sampaio Corrêa, Emerson Nike no Moto Club, Klenisson e Rickelme Lopes no Campinense, Davi Schneider no Tombense); homônimos de jogadores da Série A (ex.: o Gustavo Henrique citado na Tuna Luso) ficaram de fora. O Paraná Clube jogou a Segunda Divisão paranaense em 2026 (não a D), mas o elenco de 2026 dele está confirmado e entrou. Idade, valor e posição detalhada são estimativas.

**Clubes parciais (completados com gerados no jogo):** CSA (8), Juventus-SP (11), Nova Iguaçu (14). **Sem elenco real** (seguem 100% gerados): Santo André (fontes inconsistentes) e Rio Branco-AC (as buscas só traziam o homônimo capixaba). Continuam parciais da parte 1: Ferroviária (3), Amazonas (4), Guarani (9), Volta Redonda (11), Cerro Porteño (12), Maranhão (12).

**Verificação:** `npm run build` (tsc -b + vite) sem erros; checagem por script: 23 clubes existem em `realClubs.ts`, nenhum id duplicado entre os 1.686 reais do banco. Playwright no preview (senha `notaderepudio`): na escolha da Série D, ABC mostra "Elenco real 2026: 18 jogadores · destaques Wallyson (58), Matheus Alves (51), Cayo Tenório (51)", Ferroviário mostra Ciel (58), Santo André segue com elenco gerado; posse do ABC com Matheus Alves, Marcos Calazans, Bruno Leite, Wallyson etc. (média do XI 50,2); mercado da D com reais da própria D (Wellington Tanque do América-RN, Brayan do Ferroviário); rodada 1 simulada; zero erros de console.

**Próximo passo exato (Ciclo 19):** times reais no mercado do Empresário e clássicos. Trocar os clubes compradores/sondagens do modo Empresário por clubes de `realClubs.ts` (divisão compatível com o nível do atleta), usar atletas reais de `realPlayers.ts` nas sondagens/propostas e oferecer jovens promessas reais (Sub-20/Sub-23, idade ≤ 23 e `potential` alto) para agenciar; marcar clássicos (`rivals` de `realClubs.ts`) com destaque nas partidas do Cartola (bônus de público/pressão) e garantir `ClubBadge` com listras, faixas e estrelas em todas as telas que mostram clube (tabela, copas, mercado, propostas, partida ao vivo). Regra editorial: golpes e propinas continuam só com intermediários e clubes-satélite fictícios. Opcional: completar Ferroviária, Amazonas, Guarani, CSA e Juventus-SP.


## Ciclo 19 — Times e promessas reais no Empresário + clássicos ✅ (2026-12-08)

**O que mudou para o jogador:** no Empresário, as propostas, vendas, multas pagas e subidas de divisão agora vêm de clubes reais da faixa do atleta (Estadual = Séries C e D, Série B, Série A, América do Sul = os 12 da Libertadores); a Várzea segue com times de bairro e a Europa com clubes fictícios. As jogadas de olheiro podem achar **promessas reais Sub-23** (até 23 anos, com margem de evolução) dos elencos de 2026 para agenciar, com selo "Elenco real 2026" na carta. Duas jogadas novas de olheiro: "Mapear o Sub-23 das Séries C e D" (Estadual, patente 1) e "Observar o Sub-20 da elite" (Série A, patente 3). Clube aparece com escudo nas cartas, na lista "Na mira", na carteira, nas propostas e na chave das copas do Cartola. No Cartola, clássicos famosos ganham nome (Fla-Flu, Gre-Nal, Choque-Rei, Ba-Vi, Re-Pa, Atletiba, Superclásico…) no card da rodada, na tag da partida ao vivo e nos destaques da rodada.

**Construído:**
- `src/data/agent/realMarket.ts` (novo): `REGION_REAL_DIVISIONS`, `regionOfRealClub`, `buyerClubsFor`/`pickBuyerClub` (compradores reais por região), `isRealClubName`, `frontClubFor` (clube-satélite **fictício** para dinheiro por fora), `migrateLegacyClubName` (paródias antigas como "Flamenguista FC" e "River Plateado" viram Flamengo e River Plate; as demais viram um clube real da mesma faixa, de forma estável), `realProspectsOf`, `realToAgentPlayer`, `findRealProspect` (chance por região em `REAL_SCOUT_CHANCE`: Estadual 60%, Série B 50%, Série A 80%, América do Sul 55%), `scoutForRegion` e `takenRealIds` (mesmo atleta real nunca aparece duas vezes na carteira/lista).
- Pool de promessas reais: Série A 66, Série B 41, Séries C/D 17, sul-americanos 30 (idade ≤ 23 e potencial ≥ overall + 3). Overall real é mantido dentro da faixa da região (mín. −4, máx. +8); contrato vem do `contractUntil`; personalidade derivada do id.
- `AgentPlayer.realId?` (tipo) e repasse para `SquadPlayer.realId` quando o seu clube compra da sua agência (`crossMode.ts`).
- `agentStore.ts`: ofertas da janela, multa paga, `sellPlayer` e `transferUp` usam `pickBuyerClub`; jogada de olheiro usa `scoutForRegion`; normalização (`sanitizeAgent`) migra nomes de clubes antigos na carteira, na lista e nas propostas (saves antigos seguem válidos, sem apagar nada).
- Regra editorial aplicada no Empresário: dinheiro por fora numa venda é atribuído a um clube-satélite fictício em frase separada (o clube real só aparece no negócio limpo); ficha de atleta real nunca guarda "pagamento por fora"; jogadas de marketing malandro (hype) preferem atletas inventados e, se cair num real, não o citam; manchete de conflito de interesses não cita clube nem atleta reais. Garoto gerado não pode ter nome/apelido de jogador real (sorteio refeito); "Yamal" saiu da lista de sobrenomes europeus.
- `src/data/realClubs.ts`: `derbyName(a, b)` com 28 clássicos nomeados. Usado em `PlayRoundButton`, `MatchLiveModal`/`LiveMatchHUD` (prop `derbyLabel`) e nos destaques de `playRound`.
- UI: `ClubTag` (escudo + nome) em `AthletesTab`; pílula "Elenco real 2026"; escudo do adversário em cada fase da chave das copas (`FootballTab`).
- Estrelas: o `ClubBadge` já desenha estrelas para os títulos do clube do jogador; clubes reais não ganharam estrelas inventadas (não temos contagem oficial de títulos no banco).

**Verificação:** `npm run build` (tsc -b + vite) sem erros. Script de checagem: cada região sorteia comprador real/fictício certo, `migrateLegacyClubName('Flamenguista FC') = Flamengo`, `derbyName('gremio','internacional') = Gre-Nal`. Playwright no dev server (senha `notaderepudio`): carreira nova do Empresário, 12 jogadas de olheiro → promessas reais (Ruan Pablo/Bahia, Andrés Gómez/Vasco, Gabriel Pfeifer/Paraná, Juan Alano/Sport, Rian Santana/Ceará) e garotos gerados em clubes reais; assinatura de 50% do passe do Rian Santana; aba Atletas com escudos e selo "Elenco real 2026"; zero erros de console.

**Próximo passo exato (Ciclo 21):** tipos e dados do Modo 3 — `src/types/playerCareer.ts` (perfil do jogador, atributos, carreira, contrato, partidas, eventos de vestiário e de vida) e `src/data/playerCareer/` (origens/várzea, clubes iniciais por divisão usando `realClubs.ts`, eventos, treinos, escolhas de carreira, convocação). Jogadores e clubes reais só em mecânicas esportivas; o protagonista e os personagens de escândalo são fictícios. Ainda não ligar no Hub (isso é o Ciclo 22). Lembrete de produção: store nova persistida entra em `SEALED_KEYS` e em `progressSealWatch.ts`.


## Ciclo 21 — Tipos e dados do Modo 3 (Da Várzea ao Topo) ✅ (2026-12-08)

**O que mudou para o jogador:** ainda nada visível (o card do Modo 3 segue bloqueado no Hub, como previsto). Este ciclo monta toda a base de regras e conteúdo da carreira de jogador, para o Ciclo 22 ligar a engine e as telas.

**Construído:**
- `src/types/playerCareer.ts`: patamares (`CareerTierId`: várzea, base, Série D, C, B, A, sul-americano, Europa), perfil do protagonista (nome fictício, apelido, posição, pé, origem, personalidade, camisa, comemoração), `CareerStatus` (energia, condição, moral, fama, disciplina, relação com técnico/elenco/torcida), `CareerClubRef` (clube real por id do `REAL_CLUBS` ou fictício), contrato (papel no elenco, salário, multa, luvas, bônus por gol, imagem, empréstimo), estatística por temporada, lesão, relatório de partida, treino, folga, balada, compras, patrocínio, redes sociais, comemoração, decisões de carreira, empresários, peneiras, convocação, eventos com escolhas e risco, marcos, notícias, propostas e o estado salvo completo `PlayerCareerState` (com `version`, para a migração do Ciclo 22).
- `src/data/playerCareer/` (exportado por `index.ts`):
  - `tiers.ts`: 8 patamares com faixa de overall, salário (mesma escala R$ dos elencos reais), partidas e semanas por temporada, fama por boa atuação, teto de fama e overall que chama o olheiro do patamar seguinte; `referenceSalary`, `expectedRole`, `tierAtLeast`, idades de declínio (31) e limite (40).
  - `origins.ts`: 7 origens (Terrão da Zona Leste-SP, Quadra da comunidade-RJ, Futebol de praia-PE, Interior gaúcho-RS, Comunidade ribeirinha-PA, Society do cerrado-GO, Escolinha de condomínio-MG), cada uma com vantagem, desvantagem, bônus de atributos/status, dinheiro inicial, personalidades e 3 times de várzea fictícios (21 no total); `startingAttributes` (overall inicial 38–42 em todas as posições), `startingStatus`, `ORIGIN_POTENTIAL_BONUS`.
  - `clubs.ts`: `realClubRef`, `clubsForCareerTier` (clubes reais das Séries A–D e sul-americanos; Europa com 10 clubes fictícios sem paródia), `academyClubsFor` (peneira em clubes reais do estado da origem e vizinhos), 4 peneiras com `trialChance`, `careerTeammates` (companheiros reais via `getPlayersByClub`), `careerRivalOf`, e `careerOverall` por pesos de posição.
  - `training.ts`: 12 treinos extras (técnico, físico, tático, mental, recuperação) com ganho, energia, risco de lesão e custo; fatores de idade e de distância do potencial; 4 folgas (descanso, família, supletivo, inglês).
  - `lifestyle.ts`: 6 baladas (do churrasco na laje ao clube exclusivo europeu) com risco de escândalo; 13 compras/investimentos (casa da mãe, carro, fisioterapeuta particular, escolinha própria etc.).
  - `marketing.ts`: 8 patrocinadores fictícios (inclui casa de apostas fictícia que derruba a disciplina), 6 ações de redes sociais e 7 comemorações.
  - `career.ts`: 8 decisões de carreira (renovar, forçar saída, empréstimo, aceitar reserva, testar mercado, jurar amor, trocar empresário, pendurar as chuteiras), 5 empresários fictícios (do Tio Nenê ao superagente), convocação Sub-17/Sub-20/Olímpica/principal por critério esportivo, 17 marcos.
  - `events.ts`: 26 eventos de vestiário, vida, família, balada, imprensa, redes, mercado e saúde, com 2–3 escolhas, risco sorteado, condições (patamar, idade, fama, disciplina, seguidores, contrato, bandeiras) e cooldown; `isCareerEventEligible`, `pickCareerEvent`, `careerEventCooldownAfter`.
- Regra editorial: protagonista, técnicos, colegas, empresários, intermediários, influencers e jornalistas dos eventos são inventados; dinheiro por fora, doping, operação policial e camarote suspeito só com personagens fictícios. Clubes e jogadores reais aparecem só em peneira, contrato, elenco, rival e partidas.

**Verificação:** `npm run build` (tsc -b + vite) sem erros. Checagem no dev server via Playwright (`import('/src/data/playerCareer/index.ts')`): nenhum id duplicado (eventos, escolhas, treinos, itens, patrocinadores, times de várzea); clubes por patamar (base 60, D 25, C 20, B 20, A 20, sul-americanos 12, Europa 10, várzea 21); peneiras por origem com clubes reais coerentes (Zona Leste: Palmeiras/Corinthians/São Paulo na Série A; ribeirinho: Paysandu/Tuna Luso/Amazonas na regional); bandeiras de empresário apontam para empresários existentes; 4 eventos elegíveis para um garoto de 15 anos na várzea e 22 para um titular da Série A; companheiros reais carregados (25 no primeiro clube da A) e rival do Flamengo = Vasco; zero erros de console.

**Próximo passo exato (Ciclo 22):** engine e UI do Modo 3. Criar `src/stores/playerCareerStore.ts` (persistido em `bastidores-fc:player`, `sanitizePlayerCareer` com migração por `version`, textos por `sanitizeText`) com: início de carreira (nome, apelido, posição, pé, origem → `startingAttributes`/`startingStatus`, time de várzea), turno semanal (agenda com treinos/folgas/balada/redes gastando energia, partida da semana com nota/gols pelo overall, papel e adversário real do patamar via `clubsForCareerTier`, lesões, evento sorteado por `pickCareerEvent`), peneiras (`academyClubsFor` + `trialChance`), janela de propostas de clubes reais (e Europa fictícia), contrato/renovação/decisões, patrocínios, compras, convocação, virada de temporada (idade, histórico, declínio a partir de 31) e aposentadoria. UI em `src/components/player/` reaproveitando `PlayerCard`, `ClubBadge`, `StatBar`, `NewsTicker` e `.glass`; mudar `player` para `available` em `GAME_MODES`, `case` no `App.tsx`, campo `player` no `SaveFile`/`saveSystem` (3 slots, JSON assinado), chave nova em `SEALED_KEYS` e store em `progressSealWatch.ts`, dinheiro novo em `MONEY_KEYS`, e conquistas do modo a partir de `CAREER_MILESTONES`.



## Ciclo 22 — Engine e UI do Modo 3 (Da Várzea ao Topo) ✅ (2026-12-08)

**O que mudou para o jogador:** o card "Da Várzea ao Topo" no Hub está liberado (Modo 3 · Novo). Você cria um garoto fictício de 15 anos (nome, nome na camisa, posição, pé, camisa, origem entre as 7 e time de várzea) e joga a carreira semana a semana: até 3 compromissos por semana (treinos extras, folgas, uma balada, uma ação nas redes) e depois "Jogar a semana", que simula a partida com nota, gols, assistências, cartões, lesões e clássicos com nome. Na várzea dá para encarar peneiras em clubes reais da região (com chance calculada) ou ser visto por um olheiro; na base, o próprio clube pode subir você para o profissional. Nas semanas de janela (começo e meio da temporada) chegam propostas de clubes reais das Séries A–D e sul-americanos, e da Europa (clubes fictícios) para quem chega a overall 74 na elite. Também tem contrato com papel no elenco, renovação, empréstimo, forçar saída, jurar amor ao clube, empresários fictícios, patrocínios, compras, comemorações, convocação para Sub-17/Sub-20/Olímpica/principal, títulos, histórico por temporada, marcos que viram conquistas e aposentadoria (a partir dos 33 por decisão, obrigatória aos 40).

**Construído:**
- `src/lib/playerCareerEngine.ts` (novo, funções puras): `simulateMatch` (minutagem pelo papel, relação com o técnico e condição; placar por força dos clubes; nota, gols/assistências por posição, jogo sem sofrer gol, cartões, lesão, clássico via `derbyName`), `pickOpponent` (adversário do patamar, rival histórico às vezes), `trainAttributes` (ganho × idade × distância do potencial × disciplina, `TRAINING_SCALE` 0,12), `matchExperience`, `ageDecline` (a partir dos 31), `isWindowWeek`, `offerTiers`/`generateOffers`/`generateLoanOffers`/`promotionOffer`/`europeanOfferClub`/`buildOffer`, `contractFromOffer`/`academyContract`, `eligibleNationalCall`, `reachedMilestones`, `titleChance`, `careerTotals`, `applyEffects`.
- `src/stores/playerCareerStore.ts` (novo, persistido em `bastidores-fc:player`): `startCareer`, `train`, `rest`, `nightOut` (escândalo puxa evento de balada fictício), `social` (polêmica com texto genérico), `doTrial`, `playWeek` (partida ou recuperação, salário/patrocínio/manutenção semanais = mensal ÷ 4, comissão do empresário, recuperação, seguidores, olheiro, janela e propostas, seleção no meio da temporada, evento sorteado por `pickCareerEvent`), virada de temporada (título, histórico, idade, declínio, fim de contrato/empréstimo, dispensa da base aos 21, patrocínios com exigência, aposentadoria aos 40), `resolveEvent` (risco sorteado), `acceptOffer`/`rejectOffer`, `takeDecision` (as 8 decisões de `CAREER_DECISIONS` com cooldown de 6 semanas), `hireAgent`, `signSponsor` (máx. 3), `buyItem`, `setCelebration`, `resetCareer`, `hydratePlayer`. `sanitizePlayerCareer` normaliza tudo (clubes por id do banco, textos por `sanitizeText`, números limitados) e nunca apaga a carreira por campo novo; `version` 1.
- Tipos: `PlayerCareerState` ganhou `totalWeeks`, `weekDone`, `trialCooldownUntil`, `decisionCooldowns`.
- UI em `src/components/player/`: `PlayerCareerMode` (criação, abas, modal da situação pendente e do resultado), `PlayerHeader` (OVR, caixa, fama, seguidores, moral, energia), `shared.tsx` (`CareerClubBadge` com cores reais do banco, várzea redonda e Europa em formato francês), abas `CareerTab` (carta estilo FUT, situação, semana, último jogo, temporada, companheiros reais do elenco 2026, plantão), `TrainingTab`, `MarketTab` (contrato, propostas, peneiras, decisões, empresários), `BrandTab` (patrocínios, redes, comemorações, compras) e `HistoryTab` (totais, temporada a temporada, Seleção, marcos).
- Integração: `GAME_MODES.player` = `available`; `case` no `App.tsx` (pacote separado, lazy); `SaveFile.player` opcional; `saveSystem` grava/carrega/descreve o Modo 3 e o reset apaga tudo; nuvem (`authStore`) considera a carreira de jogador no autosave; `SEALED_KEYS` inclui `bastidores-fc:player` **só quando a chave tem conteúdo** (o selo de quem nunca abriu o modo continua idêntico ao da versão anterior) e `progressSealWatch` escuta a store; conquistas: categoria "Da Várzea ao Topo" com os 17 marcos (`carreira-<id>`) + "Jogo de Despedida", e duas cruzadas ("Dono da Bola Inteira" e "Craque e Patrão"); `gameEvents` toca apito/torcida nos jogos e dá manchete na assinatura, convocação e aposentadoria; Hub mostra o status da carreira e as notícias no ticker.
- Regra editorial: protagonista, empresários, marcas e personagens de evento são fictícios; clubes e jogadores reais só em peneira, partida, contrato, elenco e transferência. Notícia de balada/polêmica não cita clube nem atleta real.

**Verificação:** `npm run build` (tsc -b + vite) sem erros. Simulação automática de 8 carreiras inteiras (uma por posição) via store no dev server: todas terminam sem travar, caminho típico várzea (15) → base (15–16) → Série D/C (16–17) → Série B (17–18) → Série A ou sul-americano (19) → Europa (21–24) para quem treina sempre; goleiro soma jogos sem sofrer gol, atacante 55–140 gols. Teste de save: slot 3 gravado e carregado com a carreira de jogador intacta; `describeSave` mostra "Salvo (Várzea, 15 anos)"; save antigo sem o campo `player` carrega normalmente. Playwright no preview (senha `notaderepudio`), desktop e celular: criação da carreira, 14 semanas jogadas com eventos resolvidos, abas Treino/Mercado/Marca/Histórico, peneiras com chance; zero erros de console.

**Ajustes para o Ciclo 25 (balanceamento):** quem treina sempre chega rápido à Europa e termina com caixa na casa do bilhão (salários da Europa vão a R$ 6 mi/mês); jogos por carreira ficam entre 200 e 330 porque reservas jogam pouco; a fama costuma bater 100. Vale revisar a minutagem de rodízio/reserva, o teto de salário e o ganho de fama.

**Próximo passo exato (Ciclo 23):** tipos e dados do Modo 4 (Rei da Arquibancada). Criar `src/types/ultras.ts` (perfil do líder fictício, torcida organizada com nome fictício, membros/alas, caixa, respeito, relação com diretoria/polícia/imprensa, setores do estádio, caravanas, festas — bandeirão, mosaico, bateria —, materiais, eventos com escolhas e estado salvo com `version`) e `src/data/ultras/` (clubes reais que a torcida apoia via `realClubs.ts`, setores por estádio real, caravanas por distância entre cidades, materiais e festas com custo, eventos de arquibancada, rivalidades pelos clássicos de `derbyName`). Regra editorial: torcidas organizadas com nomes fictícios; violência, briga e crime só como risco evitado/punido e com personagens inventados, nunca envolvendo torcida, clube ou pessoa real. Ainda não ligar no Hub (isso é o Ciclo 24).


## Ciclo 23 — Tipos e dados do Modo 4 (Rei da Arquibancada) ✅ (2026-12-08)

**O que mudou para o jogador:** ainda nada jogável (o card do Modo 4 segue bloqueado no Hub, como previsto); só a prévia do card trocou "a torcida mais temida" por "a mais festeira", alinhada à regra editorial. Este ciclo monta toda a base de regras e conteúdo da torcida organizada para o Ciclo 24 ligar a engine e as telas.

**Construído:**
- `src/types/ultras.ts`: patamares da organizada (`UltrasRankId`: bonde, setor, organizada, estadual, nacional, lenda), estilo do líder e origem da torcida, perfil do líder e identidade da organizada (nome/sigla/lema fictícios, clube real apoiado por id, cores, mascote), 9 medidores `UltrasStatus` (energia, respeito, festa, organização, unidade, relação com diretoria/autoridades, imagem pública e **calor** = fiscalização), alas com nível/humor/coordenador, setores do estádio, transportes e plano de caravana, materiais e estoque, festas, cantos, ações semanais, organizadas rivais, calendário e relatório de jogo, sanções, efeitos, eventos com escolhas e risco, marcos, histórico por temporada e o estado salvo `UltrasState` (com `version`).
- `src/data/ultras/` (exportado por `index.ts`):
  - `ranks.ts`: 6 patamares (membros e respeito mínimos, mensalidade, máximo de alas e de ações por semana), `rankFor`/`rankAtLeast`; 5 estilos de líder (carismático, organizador, político, festeiro, raiz) com vantagem, desvantagem e multiplicadores de arrecadação, recrutamento e calor; 5 origens (turma do bairro, coletivo universitário, arquibancada de família, racha de uma torcida fictícia, embaixada do interior) com membros, caixa, bônus e ala inicial; `startingUltrasStatus`; 8 mascotes; sugestões de nome neutras (`suggestUltrasName`, sem cor nem apelido de clube real), lemas e 15 personagens fictícios; temporada de 44 semanas (38 com jogo), `ULTRAS_STATE_VERSION` = 1.
  - `stadium.ts`: 6 tipos de setor (visitante, cadeiras, lateral, popular, atrás do gol, coração da arquibancada) com fatia da capacidade, preço, visibilidade na TV, festa por jogo e exigências; `stadiumFor(clubId)` divide a **capacidade real** do estádio do clube em setores genéricos Norte/Sul/Leste/Oeste (nomes oficiais de setores não são usados); `startingSectorId`, `sectorRequirements`, `sectorHoldsMembers`.
  - `caravans.ts`: coordenadas aproximadas das 61 cidades do banco de clubes, `distanceBetweenCities`/`distanceBetweenClubs` (linha reta × 1,25; mesma cidade = 15 km), 5 transportes (vans, ônibus fretado, comboio com escolta, voo comercial, avião fretado) com lugares, custo fixo e por km, velocidade, faixa de distância, risco e patamar mínimo; `transportsFor` e `planCaravan` (custo ida e volta, preço por viajante, horas, respeito ganho, chance de imprevisto reduzida por organização e autoridades, clássico com nome via `derbyName`).
  - `festa.ts`: 15 materiais (bandeiras, bandeirão, faixas, instrumentos, kits de mosaico, papel picado, balões, camisas; sinalizador marcado como **proibido**, sobe o calor), 8 festas (recepção ao ônibus, chuva de papel, faixaço, bateria, mosaicos, bandeirão, coreografia 3D) com custo, materiais, membros, autorização e chance de falha; `festaScore`; 8 cantos autorais inventados.
  - `wings.ts`: 9 alas (bateria, bandeiras, mosaico, caravanas, ação social, ala jovem, comunicação, ala feminina, tesouraria) com custo, níveis, bônus semanais, renda, recrutamento e ações liberadas; `wingUpgradeCost`.
  - `actions.ts`: 25 ações de agenda (festa, política, social, finanças, recrutamento, regularização, imprensa e folga) com energia, custo, receita, efeitos, risco, cooldown e ala exigida; `actionsAvailable`.
  - `rivals.ts`: organizadas rivais **fictícias** ligadas aos rivais reais do clube (rivais do banco + mesma cidade), nome estável gerado por hash (`rivalUltrasName`), clássico com nome primeiro; `ULTRAS_CLUB_CHOICES` (85 clubes brasileiros das Séries A–D); `buildUltrasFixtures` (38 rodadas, turno e returno, uma por semana, determinístico por temporada).
  - `progress.ts`: 4 sanções por calor (advertência 40, proibição de material 60, suspensão 80, banimento 100) com semanas, bloqueios e multa; `sanctionForHeat`, `weeklyHeatDecay`; 16 marcos (membros, patamar, respeito, festa, caravanas, km, festas, clássicos, alas, temporadas sem sanção, ações sociais, década no comando).
  - `events.ts`: 28 eventos de arquibancada, diretoria, autoridades, imprensa, vida interna, rival, caravana, finanças, comunidade e time, com 2–3 escolhas, risco sorteado, condições (patamar, membros, calor, unidade, caixa, estilo, ala, semana de clássico, semana fora, bandeiras) e cooldown; `isUltrasEventEligible`, `pickUltrasEvent`, `ultrasEventCooldownAfter`.
- Regra editorial: líder, organizada, rivais, coordenadores, dirigentes, jornalistas e empresários são inventados. Briga e violência só aparecem como escolha a evitar e sempre punida (calor, membros perdidos, sanção); o patrocínio de "consultoria" suspeita é fictício. Clubes reais entram só como clube apoiado, estádio/capacidade, cidade (distância), calendário e clássicos.

**Verificação:** `npm run build` (tsc -b + vite) sem erros. Checagem no dev server via Playwright (`import('/src/data/ultras/index.ts')`): nenhum id duplicado (eventos, escolhas, ações, materiais, festas, alas); toda referência de material e de ação liberada por ala existe; as 85 cidades dos clubes escolhíveis têm coordenada; Maracanã dividido em 6 setores (78.838 lugares); rivais do Flamengo = Botafogo, Fluminense e Vasco com nome do clássico; Grêmio → Gre-Nal; distâncias Porto Alegre–Rio 1.408 km, São Paulo–Santos 69 km; caravana de 200 pessoas em ônibus fretado POA→Rio = R$ 132.720 (R$ 664 por viajante, 20 h); calendário com 38 jogos (19 em casa, 6 clássicos) e nenhum clube com calendário inválido; 9 eventos elegíveis para um bonde recém-criado e 28 para uma potência nacional; zero erros de console.

**Próximo passo exato (Ciclo 24):** engine e UI do Modo 4. Criar `src/stores/ultrasStore.ts` (persistido em `bastidores-fc:ultras`, `sanitizeUltras` com migração por `version`, nomes por `sanitizeText`) com: fundação (líder, apelido, estilo, origem, clube real de `ULTRAS_CLUB_CHOICES`, nome/sigla/lema/mascote, setor inicial por `startingSectorId`, rivais por `rivalsFor`, calendário por `buildUltrasFixtures`), semana (até `actionsPerWeek` ações gastando energia, festa planejada, caravana planejada por `planCaravan`, jogo da semana com resultado simulado pela força dos clubes, presença limitada pelo setor, nota da festa por `festaScore`, uso de materiais, arrecadação = membros × mensalidade ÷ 4 × estilo + alas, recrutamento, bônus semanais das alas, queda de calor por `weeklyHeatDecay`, sanção por `sanctionForHeat`, evento por `pickUltrasEvent`), alas (fundar/subir/humor), loja de materiais, cantos em ensaio, pedido de setor (`sectorRequirements`), virada de temporada (histórico, temporadas limpas, novo calendário) e passar a liderança. UI em `src/components/ultras/` reaproveitando `ClubBadge`, `StatBar`, `NewsTicker` e `.glass`; `GAME_MODES.fans` → `available`, `case` no `App.tsx` (lazy), `SaveFile.ultras` opcional no `saveSystem` (3 slots, JSON assinado), chave nova em `SEALED_KEYS` só quando tiver conteúdo e store em `progressSealWatch.ts`, dinheiro novo em `MONEY_KEYS`, conquistas da categoria "Rei da Arquibancada" a partir de `ULTRAS_MILESTONES`.


## Ciclo 24 — Engine e UI do Modo 4 (Rei da Arquibancada) ✅ (2026-12-08)

**O que mudou para o jogador:** o 4º card do Hub está liberado ("Modo 4 · Novo"). O jogador cria um líder e uma organizada fictícios (estilo de liderança, origem, nome/sigla/lema, mascote), escolhe o clube real que ela apoia (85 clubes das Séries A–D) e comanda 44 semanas por temporada: agenda de ações, festa para os jogos em casa, caravana para os jogos fora, alas, cantos, setor do estádio, loja de materiais, eventos de arquibancada com escolhas e risco, sanções por calor e marcos que viram conquistas.

**Construído:**
- `src/lib/ultrasEngine.ts`: efeitos (`applyUltrasEffects`), economia semanal (`weeklyIncome`, `weeklyExpenses`, `weeklyRecruits`, bônus das alas), simulação do jogo por prestígio (`simulateUltrasMatch`), público, presença limitada pelo setor, marcos (`reachedUltrasMilestones`) e texto de campanha.
- `src/stores/ultrasStore.ts` (persistido em `bastidores-fc:ultras`, `sanitizeUltras` com migração por `version`, textos por `sanitizeText`): `startGroup`, `doAction`, `planFesta`, `planCaravan`/`cancelCaravan`, `buyMaterial`, `foundWing`/`upgradeWing`, `rehearseChant`, `requestSector`, `playWeek`, `resolveEvent`, `passLeadership`, `resetGroup`, `hydrateUltras`. A semana resolve o jogo (festa e caravana, nota da festa, imprevisto na estrada, material proibido gerando calor), arrecadação, recrutamento, humor das alas (ala insatisfeita racha), ensaio de canto, sanções por calor (`sanctionForHeat`), virada de temporada (histórico, temporadas sem sanção, novo calendário, líder envelhece) e sorteio de evento por `pickUltrasEvent`. `UltrasState` ganhou `teamPoints` e `teamGames` (campanha do clube); saves sem eles entram com 0.
- UI em `src/components/ultras/`: `UltrasMode` (setup, modais de evento e resultado, abas), `UltrasHeader`, `shared.tsx` (`GroupBadge`, `RealClubBadge`, `effectChips`), abas `WeekTab` (próximo jogo, festa, caravana com prévia de custo, agenda, último jogo, calendário), `GroupTab` (medidores, sanções, alas, cantos, rivais fictícias), `StadiumTab` (setores com exigências, estoque, loja) e `HistoryTab` (temporadas, marcos, notícias, passar a faixa).
- Integração: `GAME_MODES.fans` disponível; `App.tsx` (lazy); Hub (status do card, ticker e contagem de carreiras); `SaveFile.ultras` opcional nos 3 slots, JSON assinado e nuvem (hash de autosave) e reset; `bastidores-fc:ultras` em `SEALED_KEYS` e a store no `progressSealWatch`; conquistas da categoria "Rei da Arquibancada" (um marco = uma conquista, mais "Passou a Faixa") e a cruzada "Rei, Cartola, Craque e Empresário"; sons, números flutuantes e manchetes em `gameEvents.ts`.
- Regra editorial mantida: líder, organizada, rivais e coordenadores são inventados; briga e violência não existem como mecânica (só irregularidade, calor e sanção); clubes reais entram só como clube apoiado, estádio, cidade, calendário e clássicos.

**Verificação:** `npm run build` sem erros de TypeScript. Playwright no dev server: fundação pelo formulário real, tela da semana (desktop e celular), abas Torcida, Estádio e Histórico sem erros de console; simulação de 3 temporadas pela store (134 jogos, 83 eventos resolvidos, festas, 52 caravanas, marcos, 3 registros de temporada, calendário e virada de ano) sem erro de ação; round-trip `sanitizeUltras` íntegro e save antigo sem o modo carrega como "sem organizada". Correção durante o teste: caixa negativo não trava mais ações/escolhas de custo zero.

**Limitações conhecidas (para o Ciclo 25):** balanceamento ainda generoso para quem joga seguro (em 3 temporadas simuladas o respeito chega a 100 e o caixa passa de R$ 300 mil; falta pressão de despesas e de calor nos patamares altos); a divisão do clube apoiado não muda (sem acesso e rebaixamento na torcida); o celular (Bastidores Phone) ainda não existe nos Modos 3 e 4.

**Próximo passo exato (Ciclo 25+):** polimento: (1) auditoria de tipos e de saves antigos nos 4 modos; (2) balanceamento do Modo 4 (despesas por patamar, calor, rivais) e entre os modos; (3) conquistas cruzadas novas (ex.: torcida de clube que o presidente comanda); (4) melhorias na partida ao vivo e no mercado; (5) levar o Bastidores Phone ao Modo 3 e ao Modo 4 (líder de torcida e diretoria como contatos).


## Extra — Bastidores Phone (smartphone flutuante) ✅ (2026-12-08)

**O que mudou para o jogador:** dentro dos modos Empresário e Cartola (com carreira iniciada) aparece um botão de celular no canto inferior direito (acima da barra inferior no celular, atalho `C` ou `P` no desktop; `Esc` guarda). Quando chega mensagem, proposta ou alerta o ícone vibra, toca um "ping" discreto (respeita o som do jogo) e ganha badge vermelho. Aberto, é uma moldura de smartphone (~360 px, ilha dinâmica, relógio, sinal 5G que cai com o risco/investigação e bateria = energia do modo) com 5 apps:
- **Radar:** resumo dos últimos ~10 min (variação dos saldos), alertas urgentes (PF, suspensão, janela, propostas, crises, dívida, aprovação) e metas ativas.
- **Zap da Bola:** chat com balões, horário, "digitando…" e "visto por último". Mensagens de atletas (aumento, reserva, problema pessoal), setorista, advogado, parceiro, torcida e conselho, cada uma com 2–3 respostas que mexem nas stores (dinheiro, moral, hype/fama, risco, aprovação, pressão, PF, energia). Propostas de clube **de verdade** (`offers` do Empresário e do Cartola) viram conversa: "Fechado, manda o contrato" chama `acceptOffer` e "Só sai pela multa" chama `rejectOffer`.
- **Bank:** saldo (conta limpa/Caixa 2 ou cofre/patrimônio), extrato e atalhos (Empresário: lavar Caixa 2, pagar advogados da suspensão, mimo aos atletas; Cartola: bicho dobrado, bônus ao elenco, aporte do bolso, amortizar dívida).
- **Plantão:** feed de rumores, manchetes do jogo e reações da torcida + **Plantar notícia** (elogiar atleta fictício, elogiar a agência/presidente, criar crise em rival anônimo, com risco de vazar).
- **Contatos:** Advogado, Jornalista, Olheiro, Empresário parceiro (Empresário) / Líder de torcida e Conselheiro (Cartola), com custo, cooldown e efeito (risco/PF, pressão da mídia, talento novo na lista ou no mercado, aprovação, energia política).

**Construído:** `src/types/phone.ts`; `src/stores/phoneStore.ts` (persistido em `bastidores-fc:phone`, `sanitizePhone`, conversas/feed/extrato/cooldowns; campos de efeito `risk/approval/pressure/investigation` são gravados como `*Delta` para passar na validação de 0–100 do `saveSecurity`); `src/data/phone/` (`contacts.ts`, `messages.ts`); `src/lib/phoneEngine.ts` (efeitos nas stores, relógio de mensagens espontâneas a cada ~70–130 s, ligação com eventos reais: propostas de clube, resultado de partida, crises de vestiário, operação da PF, suspensão, janela de transferências, manchetes); `src/components/phone/` (`PhoneHost`, `PhoneLauncher`, `BastidoresPhone`, `apps/*`); som `ping` em `audio.ts`; keyframes em `index.css`.
- **Saves:** `SaveFile.phone` (opcional) entra nos 3 slots, no JSON assinado, na nuvem (hash de autosave) e no reset; `bastidores-fc:phone` entra em `SEALED_KEYS` só quando tem conteúdo e a store está no `progressSealWatch`. Save antigo sem `phone` carrega normalmente. Nova carreira em um modo limpa conversas/feed/extrato daquele modo.
- Regra editorial: personagens do celular são fictícios; atletas reais só em assunto de contrato/esporte (sem problema pessoal, vazamento ou "plantar notícia"); crise plantada atinge sempre "um rival" sem nome.

**Verificação:** `npm run build` sem erros; Playwright no dev server (desktop 1280 e celular 390): abrir/fechar com `C`/`P`/`Esc`, badge e vibração, conversa com resposta e "digitando…", efeitos nas stores, proposta real aceita via Zap, Bank, Plantão (notícia plantada), Contatos, Cartola com resultado de rodada virando conversa; save em slot 1 e reload com `phone` íntegro; zero erros de console.

**Para a execução horária:** Ciclo 24 (Modo 4) deve acrescentar a chave de ultras ao lado de `bastidores-fc:phone` em `SEALED_KEYS`, `progressSealWatch` e `saveSystem`. O celular ainda não existe nos modos Jogador e Torcida (escopo deste pedido era Empresário e Cartola).



## Ciclo 25A — Polimento: balanceamento do Modo 4 e conquista cruzada ✅ (2026-12-08)

**Para o jogador:** a organizada passa a ter despesa semanal proporcional ao número de associados e ao patamar (`weeklyExpenses(rank, wings, members)` em `src/lib/ultrasEngine.ts`), o que reduz o caixa infinito nas fases altas. Nova conquista cruzada "Faixa na Sala da Diretoria": liderar a organizada do mesmo clube real que se preside no Cartola (`src/data/shared/achievements.ts`).

**Verificação:** `npm run build` sem erros de TypeScript. Sem teste de Playwright neste ciclo (mudança só de fórmula e conquista); saves antigos não mudam de formato.

**Próximo passo exato (Ciclo 25B):** (1) simular 3 temporadas do Modo 4 pela store para conferir o novo equilíbrio de caixa e calor; (2) auditoria de saves antigos nos 4 modos; (3) melhorias na partida ao vivo e no mercado; (4) Bastidores Phone nos Modos 3 e 4 (líder de torcida e diretoria como contatos).


## Ciclo 25B — Simulação do Modo 4 e auditoria de saves ✅ (2026-12-08)

**Para o jogador:** a despesa por associado da organizada passou a ser 50% da mensalidade do patamar (`weeklyExpenses` em `src/lib/ultrasEngine.ts`). Simulação passiva de 400 semanas (5 estilos × 2 origens, sem gastar nada): antes o caixa chegava a R$ 5–11 mi; agora fica em R$ 1–5 mi, com raros momentos no vermelho. Saves antigos do Empresário com atleta, proposta ou olheirado de região desconhecida não derrubam mais o carregamento: entradas corrompidas são descartadas em `sanitizeAgent`.

**Verificação:** `npm run build` sem erros; simulação por `jiti` jogando `playWeek`/`resolveEvent` na store do Modo 4; fuzz dos 5 sanitizers (agent, president, player career, ultras, phone) com entradas nulas, vazias, antigas e corrompidas (sem exceções, resultado estável); Playwright abre o jogo sem erros de console.

**Próximo passo exato (Ciclo 25C):** (1) Bastidores Phone nos Modos 3 e 4 (estender `PhoneMode`, `phoneModeFor`, `useModeSnapshot`, contatos e mensagens em `src/data/phone/`; chave nova já está em `SEALED_KEYS`); (2) melhorias na partida ao vivo e no mercado.


## Ciclo 25C — Bastidores Phone nos Modos 3 e 4 ✅ (2026-12-08)

**Para o jogador:** o smartphone flutuante (atalho C) agora existe também em "Da Várzea ao Topo" e "Rei da Arquibancada". No Modo 3: Zap com treinador, empresário, colegas, mãe e torcedores (patrocínio, balada, treino extra, reação à nota da partida e propostas de clube que podem ser aceitas ou recusadas pelo celular); Bank com conta pessoal e salário; Plantão com perfil e vídeo de lances; Contatos (Zé Comissão, Professor Almeida, Dona Lúcia Fisio, Dona Cida). No Modo 4: Zap com diretoria, policiamento, mestre de bateria, repórter e diretor da organizada (reação ao jogo e aviso de decisões pendentes); Bank com caixa da organizada e mensalidades; Plantão com reportagem e campanha social; Contatos (Sr. Vasconcelos, Tenente Rocha, Nana Microfone, Mestre Tamborim). Todos os personagens são fictícios e não há golpes nem crimes nos textos.

**Arquivos:** `src/types/phone.ts` (`PhoneMode` com `player` e `fans`, `PHONE_MODES`, novos campos de `PhoneEffect`), `src/data/phone/messagesLife.ts` (conversas dos Modos 3 e 4), `src/data/phone/contacts.ts` (8 contatos novos, `pays: 'cash'`), `src/lib/phoneEngine.ts` (`phoneModeFor`, saldos, efeitos, Bank, Plantão, assinaturas das stores novas), `src/stores/phoneStore.ts` (sanitização por modo, limites de feed e extrato), `src/components/phone/` (host, snapshot, Resumo, Bank, Plantão, Contatos). Saves antigos carregam normalmente (nenhum campo obrigatório novo).

**Verificação:** `npm run build` sem erros de TypeScript; simulação por `jiti` com as duas stores reais (mensagens espontâneas, ligações, Plantão, Bank, respostas no Zap, extrato, sanitização e save antigo sem os modos novos); Playwright abre o jogo sem erros de console.

**Próximo passo exato (Ciclo 25D):** (1) melhorias na partida ao vivo (eventos e narração) e no mercado (filtros e comparação de atletas); (2) balanceamento final entre os 4 modos (ritmo de dinheiro e de fama); (3) teste de ponta a ponta no navegador abrindo o celular nos Modos 3 e 4.


## Ciclo 25D — Partida ao vivo e mercado do Cartola ✅ (2026-12-08)

**Para o jogador:** a partida ao vivo ganhou pênaltis (convertidos ou defendidos), assistências na narração, escanteios, comentários de virada, empate e abertura do placar, tensão nos minutos finais e um painel de estatísticas (finalizações, escanteios, pênaltis). O mercado da temporada do Cartola ganhou busca por nome ou clube, filtro por posição, ordenação (overall, valor, mais jovens, menor salário), filtros "Até 23 anos" e "Cabe no cofre" e comparação de atletas (dois do mercado entre si, ou um contra o titular da mesma posição no seu elenco).

**Arquivos:** `src/lib/matchEngine.ts` (`MatchStats`, `statsOf`, pênaltis, assistências, contexto de placar; `goals` com `assistId`/`penalty` opcionais), `src/components/president/MatchLiveModal.tsx` (painel de estatísticas), `src/components/president/tabs/MarketControls.tsx` (novo: `MarketToolbar`, `filterMarket`, `ComparePanel`), `src/components/president/tabs/FootballTab.tsx`. Partidas salvas sem `stats` continuam válidas (`statsOf` migra). Só atletas e clubes em mecânicas esportivas; nada de golpes.

**Verificação:** `npm run build` sem erros; simulação de 300 partidas pelo motor (média ~1,3 gol sofrido, 0,46 pênalti por jogo, ~1 assistência por jogo); Playwright abre o jogo sem erros de console. O fluxo interno do Cartola (modal ao vivo e mercado) não foi percorrido no navegador neste ciclo.

**Próximo passo exato (Ciclo 25E):** (1) balanceamento final entre os 4 modos (ritmo de dinheiro e de fama); (2) teste de ponta a ponta no navegador abrindo o celular nos Modos 3 e 4 e percorrendo a partida ao vivo e o mercado do Cartola com Playwright.


## Ciclo 25E — Balanceamento final e teste de ponta a ponta ✅ (2026-12-08)

**Para o jogador:** no Modo 3, o público (seguidores) agora tem um teto suave por patamar (`fameCap² × 600`): jogador de várzea ou Série D que só joga as semanas não vira celebridade com centenas de milhares de seguidores; a taxa de crescimento cai perto do teto, mas nunca para de vez (piso de 3%). Ações sociais e patrocínios não mudam.

**Arquivos:** `src/stores/playerCareerStore.ts` (crescimento semanal de seguidores em `playWeek`). Saves antigos não mudam de formato.

**Verificação:** `npm run build` sem erros; simulação de ~20 temporadas do Modo 3 pela store (aceitando ou recusando propostas) para conferir caixa e seguidores; Playwright ponta a ponta sem erros de console: senha + termos, Hub, Modo 3 (criar atleta, jogar semana, celular com Zap/Bank/Plantão/Contatos), Modo 4 (fundar organizada, celular), Modo 2 (assumir o Flamengo, Ao vivo com pênalti e painel de estatísticas, pular para o fim, filtros e comparação do mercado).

**Próximo passo exato (Ciclo 26):** roadmap 18–25 concluído. Sugestões: (1) 18C/18D parciais, completar clubes com elencos abaixo de 20 nomes quando houver fonte confirmada; (2) conquistas cruzadas extras entre Modos 3 e 4; (3) revisar textos e balanceamento do Modo 1 (Empresário) com a simulação de 3 temporadas.


## Ciclo 26A — Conquistas cruzadas entre os Modos 3 e 4 ✅ (2026-12-08)

**Para o jogador:** quatro conquistas novas ligam "Da Várzea ao Topo" e "Rei da Arquibancada": "Mesma Camisa, Mesma Faixa" (jogar pelo clube real que a sua organizada apoia), "Ídolo da Curva" (100 mil seguidores como jogador e 1.000 associados na organizada), "Gol Pra Torcida" (20 gols numa temporada com organizada ativa) e "Da Chuteira à Faixa" (jogador aposentado e líder de organizada). Entram no painel de conquistas do Hub (a contagem total sobe sozinha). Só dados de jogo e clubes reais em mecânica esportiva.

**Arquivos:** `src/data/shared/achievements.ts` (checks derivados do estado das stores, sem campos novos nem migração; saves antigos desbloqueiam normalmente quando a condição já vale).

**Verificação:** `npm ci` + `npm run build` sem erros de TypeScript. Teste no navegador não foi repetido neste ciclo (mudança só em dados de conquista).

**Próximo passo exato (Ciclo 26B):** (1) revisar textos e balanceamento do Modo 1 (Empresário) com a simulação de 3 temporadas pela store; (2) completar elencos parciais (Ferroviária, Amazonas, Guarani, CSA, Juventus-SP, Santo André, Rio Branco-AC) se houver fonte confirmada.


## Tutorial interativo com Seu Zeca e Manual dos Bastidores ✅ (2026-12-08)

**Para o jogador:** na primeira vez que a carreira abre no Empresário da Bola ou no Cartola, o Seu Zeca (veterano fictício dos bastidores) guia um tour de 6 passos com spotlight sobre os elementos reais da tela (rola sozinho até o alvo, funciona no celular e no desktop; as abas mudam sozinhas; o último passo abre o Bastidores Phone). Botões Próximo, Voltar e Pular Tutorial (com confirmação). Concluir entrega o bônus uma única vez por save: Empresário +R$ 15.000 no Caixa Limpo e +20 de Energia (limitada ao máximo; com a energia cheia só o dinheiro aparece), Cartola +R$ 50.000 no Cofre e +5% de Aprovação. Pular marca como visto e deixa o bônus disponível em "Rever". O botão `?` (Hub, cabeçalhos dos 4 modos e telas de criação) abre o Manual dos Bastidores: regras de prisão/PF/suspensão, janelas de transferência, conflito de interesses entre modos, dicas de economia, saves e atalhos, mais o botão "Rever Tutorial" do modo atual. Modos 3 e 4 só têm o manual (sem tour).

**Arquivos:** `src/stores/tutorialStore.ts` (`hasCompletedAgentTutorial`, `hasCompletedPresidentTutorial`, `activeTour`, `currentStep`, `isHelpModalOpen`, flags de bônus; persiste em `bastidores-fc:tutorial`), `src/data/tutorial/{tours,guide}.ts`, `src/types/tutorial.ts`, `src/lib/tutorialBonus.ts`, `src/components/tutorial/{TutorialOverlay,QuickGuideModal,HelpButton,useTutorialTour}`, atributos `data-tutorial` em TabNav, cabeçalhos, `mode-main`, QG (treino), Futebol (rodada) e celular.

**Persistência:** o progresso vai no campo `tutorial` dos saves (slots, JSON, nuvem), entra no hash de autosave, no selo de progresso e é zerado em "recomeçar tudo". Saves e navegadores antigos sem o campo: quem já tinha carreira no modo nasce com o tour como concluído (não é incomodado), sem quebrar validação nem selo.

**Verificação:** `npm run build` sem erros; Playwright (390 px e 1280 px) percorreu os dois tours inteiros, conferiu pular com confirmação, bônus entregue uma vez, persistência após recarregar e abertura do manual, sem erros de console.

**Próximo passo exato (Ciclo 26B):** (1) revisar textos e balanceamento do Modo 1 com a simulação de 3 temporadas; (2) completar elencos parciais se houver fonte confirmada; (3) opcional: tours curtos para os Modos 3 e 4.


## Ciclo 26B — Ritmo de patentes do Empresário ✅ parcial (2026-12-08)

**Para o jogador:** subir de patente no Modo 1 fica mais rápido. Uma simulação de 60 min com um bot pela `agentStore` (jogadas, empresas, venda de atletas) chegou só a ~1.300 de prestígio, longe dos 2.500 do Empresário Série B. Limites agora: Agente Local 400, Empresário Série B 1.800 (antes 2.500), Tubarão da Série A 8.000 (antes 12.000), Superagente FIFA 35.000 (antes 50.000). Saves antigos só sobem de patente mais cedo, nada é perdido.

**Arquivos:** `src/data/agent/ranks.ts`.

**Verificação:** `npm run build` sem erros. O bot era simples e não representa um jogador ativo; teste no navegador não repetido (mudança só em dados). Elencos parciais (Ferroviária, Amazonas, Guarani, CSA, Juventus-SP, Santo André, Rio Branco-AC) seguem pendentes: nenhuma fonte confirmada pesquisada neste ciclo.

**Próximo passo exato (Ciclo 26C):** (1) revisar textos das jogadas e eventos do Modo 1 e o ritmo de caixa limpo/sujo (empresas de lavagem só pagam depois de ~15 min); (2) completar elencos parciais com fonte confirmada; (3) opcional: tours curtos para os Modos 3 e 4.


## Ciclo 26C — Ritmo de caixa das empresas do Empresário ✅ parcial (2026-12-08)

**Para o jogador:** as duas primeiras empresas (Escolinha de Futebol e Assessoria de Imprensa) passam a render mais renda limpa por minuto (Escolinha 25 → 60, Assessoria 150 → 300 por nível), encurtando o retorno do investimento inicial de ~4 h para ~1,7 h na Escolinha. Taxas de lavagem e demais empresas inalteradas. Saves antigos só ganham mais renda, nada é perdido.

**Arquivos:** `src/data/agent/businesses.ts`.

**Verificação:** `npm run build` sem erros; mudança só em dados, sem teste de navegador. Elencos parciais (Ferroviária, Amazonas, Guarani, CSA, Juventus-SP, Santo André, Rio Branco-AC) seguem pendentes: sem fonte confirmada pesquisada.

**Próximo passo exato (Ciclo 26D):** (1) revisar textos das jogadas e eventos do Modo 1; (2) completar elencos parciais com fonte confirmada; (3) opcional: tours curtos para os Modos 3 e 4.


## Ciclo 26D — Verificação de saúde e pesquisa de elencos parciais ✅ parcial (2026-12-08)

**Para o jogador:** sem mudança de jogo. O roadmap 18–26 não tem mais itens pendentes; este ciclo conferiu que a main continua saudável: `npm run build` sem erros e smoke test no navegador (390 px, preview do Vite) abrindo a tela de termos sem erros de console.

**Elencos parciais:** nova pesquisa por Ferroviária (SP) não trouxe lista de nomes verificável (só resultados misturando Ferroviário-CE e Desportiva-ES, sem nomes confirmados para o clube-alvo). Nada foi inventado; Ferroviária, Amazonas, Guarani, CSA, Juventus-SP, Santo André e Rio Branco-AC seguem completados com atletas fictícios.

**Próximo passo exato (Ciclo 26E):** (1) tours curtos para os Modos 3 e 4 (exige novo `TourId`, flags em `tutorialStore`, `normalizeTutorial`, selo/hash de save); (2) revisar textos das jogadas e eventos do Modo 1; (3) completar elencos parciais só com fonte confirmada (ex.: página de elenco no site oficial do clube).


## Ciclo 26E — Tours curtos dos Modos 3 e 4 ✅ (2026-12-09)

**Para o jogador:** ao abrir pela primeira vez uma carreira no Modo 3 (Da Várzea ao Topo) ou no Modo 4 (Rei da Arquibancada), o Seu Zeca guia um tour de 6 e 5 passos com spotlight (Modo 3: carta e recursos, semana, treino, propostas/peneiras/empresário, marca, histórico; Modo 4: semana, festa/caravana/caixa, alas/cantos/Calor, setores e loja, histórico e passagem da faixa). Sem bônus de recompensa nesses dois tours (só Empresário e Cartola têm). O botão `?` agora também mostra "Rever Tutorial" dentro dos Modos 3 e 4. Quem já tinha carreira nesses modos não é incomodado.

**Arquivos:** `src/types/tutorial.ts` (`TourId` com `player` e `ultras`, flags `hasCompletedPlayerTutorial`/`hasCompletedUltrasTutorial`), `src/stores/tutorialStore.ts` (`COMPLETED_KEY`, `normalizeTutorial(raw, legacy)` com migração: campo ausente vale "visto" se já existe carreira), `src/data/tutorial/tours.ts` (`PLAYER_STEPS`, `ULTRAS_STEPS`, `TOUR_SCREEN` — o Modo 4 usa a tela `fans`, `TOUR_BONUS` agora parcial), `src/lib/tutorialBonus.ts`, `src/lib/saveSystem.ts` (import de save antigo usa carreira existente como legado), `TutorialOverlay`, `QuickGuideModal`, `useTutorialTour`, `PlayerCareerMode`, `UltrasMode` (`data-tutorial="mode-main"` e hook do tour). Campos novos entram no selo/hash porque `tutorial` já era selado.

**Verificação:** `npm run build` sem erros; Playwright (390 px): criação de carreira no Modo 3 abre o tour, 6 passos concluídos, sem reaparecer após recarregar, zero erros de console. O tour do Modo 4 usa o mesmo mecanismo e não foi percorrido no navegador.

**Próximo passo exato (Ciclo 26F):** (1) revisar textos das jogadas e eventos do Modo 1; (2) completar elencos parciais (Ferroviária, Amazonas, Guarani, CSA, Juventus-SP, Santo André, Rio Branco-AC) só com fonte confirmada; (3) percorrer no navegador o tour do Modo 4.


## Ciclo 26F — Verificação do tour do Modo 4 ✅ (2026-12-09)

**Para o jogador:** sem mudança de jogo. O roadmap 18–26 segue sem itens pendentes. Este ciclo percorreu no navegador (Playwright, 390 px, preview do Vite) o fluxo senha → termos → Hub → Modo 4 → criação da organizada → tour de 5 passos até o fim, sem erros de console. `npm run build` sem erros.

**Elencos parciais:** sem fonte confirmada nova; Ferroviária, Amazonas, Guarani, CSA, Juventus-SP, Santo André e Rio Branco-AC continuam completados com atletas fictícios.

**Próximo passo exato (Ciclo 26G):** (1) revisar textos das jogadas e eventos do Modo 1; (2) completar elencos parciais só com fonte confirmada; (3) balanceamento fino entre os 4 modos conforme feedback do jogador.


## Ciclo 26G — Auditoria editorial dos textos do Modo 1 ✅ (2026-12-09)

**Para o jogador:** sem mudança de jogo. Auditoria de `src/data/agent/` (jogadas, notícias, regiões, staff, empresas, itens): nenhum texto de golpe, propina ou escândalo cita clube, atleta ou dirigente real. Os clubes das regiões (`regions.ts`) são paródias fictícias (ex.: "Flamenguista FC", "SE Palestrina"); as únicas menções reais são institucionais e neutras (CBF como planilha de inscritos e "jantar de cartola da confederação", sem acusação).

**Elencos parciais:** sem fonte confirmada nova; Ferroviária, Amazonas, Guarani, CSA, Juventus-SP, Santo André e Rio Branco-AC seguem completados com fictícios.

**Próximo passo exato (Ciclo 26H):** (1) balanceamento fino entre os 4 modos conforme feedback do jogador; (2) completar elencos parciais só com fonte confirmada; (3) novas ideias do dono entram como Ciclo 27+. Roadmap 18–26 sem itens pendentes.
