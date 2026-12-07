# PROGRESS — Bastidores FC

Arquivo de rastreio entre execuções. Leia antes de começar qualquer ciclo e atualize ao terminar.

## Estado atual

- **Último ciclo concluído:** Ciclo 1 — Setup, Arquitetura Multi-Modo & Hub Inicial (2026-12-07)
- **Próximo ciclo:** **Ciclo 2 — Dados Ricos do Modo Empresário**
- **Build:** `npm run build` passando sem erros de TypeScript

## Roadmap

- [x] Ciclo 1 — Setup, Arquitetura Multi-Modo & Hub Inicial
- [ ] Ciclo 2 — Dados Ricos do Modo Empresário
- [ ] Ciclo 3 — Engine do Modo Empresário (`agentStore.ts`)
- [ ] Ciclo 4 — UI Modo Empresário (Parte 1: QG & Bastidores)
- [ ] Ciclo 5 — UI Modo Empresário (Parte 2: Carteira, Empresas & VIP)
- [ ] Ciclo 6 — Dados Ricos do Modo Cartola/Presidente
- [ ] Ciclo 7 — Engine do Modo Cartola (`presidentStore.ts`)
- [ ] Ciclo 8 — UI Modo Cartola (Parte 1: Gabinete & Futebol)
- [ ] Ciclo 9 — UI Modo Cartola (Parte 2: Política, Estádio & Finanças)
- [ ] Ciclo 10 — Saves globais, Conquistas & Áudio
- [ ] Ciclo 11 — Polimento, Balanceamento & Responsividade
- [ ] Ciclos 12+ — Expansão (Modos 3 e 4)

## Stack

Vite 8 + React 19 + TypeScript 7 + Tailwind CSS 4 (`@tailwindcss/vite`, tema via `@theme` em `src/index.css`) + Lucide-React + Zustand 5 (`persist` em LocalStorage).

Cores do tema (classes Tailwind): `bg-bg` #09090b, `bg-card` #121216, `border-line` #27272a, `money` #10b981, `gold` #f59e0b, `vip` #3b82f6, `crisis` #ef4444, `muted` #a1a1aa. Fontes: Bebas Neue (`font-display`) e Inter.

## Estrutura

```
src/
  App.tsx                     roteamento por tela (sharedStore.screen)
  index.css                   tema Tailwind, fundo, animações
  types/                      game.ts, agent.ts, president.ts
  data/shared/modes.ts        definição dos 4 modos (disponível/bloqueado, mecânicas de prévia)
  data/agent/ranks.ts         patentes, recursos e atributos iniciais do Empresário
  data/president/divisions.ts divisões, recursos iniciais, cores e clubes sugeridos
  stores/sharedStore.ts       tela atual, prévia aberta, som/volume, último acesso por modo
  stores/agentStore.ts        perfil, recursos e atributos do Empresário
  stores/presidentStore.ts    perfil do clube, recursos, divisão e temporada
  lib/saveSystem.ts           exportar/importar save JSON, apagar tudo
  lib/format.ts               moeda BRL, porcentagem, clamp
  components/shared/          Modal, StatBar/StatTile, ModeTopBar, ModeIcon, accent.ts
  components/hub/             Hub, ModeCard, LockedPreviewModal, SaveControls
  components/agent/           AgentMode (criação de agência + visão geral)
  components/president/       PresidentMode (posse + visão geral do clube)
```

Chaves de LocalStorage: `bastidores-fc:shared`, `bastidores-fc:agent`, `bastidores-fc:president`. Cada store expõe `hydrateX(data)` usado pelo `saveSystem` na importação. Novos modos (Jogador, Torcida) devem seguir o mesmo padrão: `src/stores/<modo>Store.ts` + entrada em `GAME_MODES` + `case` em `App.tsx` + campo no `SaveFile`.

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
