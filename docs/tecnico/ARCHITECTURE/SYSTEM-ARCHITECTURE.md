# ARCH-002 — Arquitetura do sistema e stack

## 1. Objetivo
Definir camadas, serviços, stack, estrutura de repositório e fronteiras de módulo.

## 2. Status atual
PROPOSTA DE ARQUITETURA. Nenhum repositório existe. Decisões justificadas em ARCH-003.

## 3. Responsabilidades por camada
| Camada | Responsável por | Não faz |
|---|---|---|
| `apps/web` (Next.js) | UI, SSR/RSC, Route Handlers `/api/v1/*`, validação de entrada, auth de sessão | lógica de domínio inline; chamadas diretas à IA |
| `packages/domain` | regras de negócio puras (corretores, mastery, XP, conquistas, FSRS) | I/O |
| `packages/db` | schema Drizzle, migrations, repositórios | regras de negócio |
| `packages/contracts` | schemas Zod de request/response/eventos (espelho de API-002) | — |
| `apps/worker` | consumo de eventos (outbox), jobs de IA, recomputações, notificações | servir HTTP público |
| `services/code-runner` | compilar/executar código em sandbox | acessar BD ou rede |
| Supabase | Postgres, Auth, Storage, Realtime | lógica de domínio em triggers (só auditoria/updated_at) |
| Redis | filas (BullMQ), rate limit, cache, locks | fonte de verdade |

## 4. Arquitetura
```mermaid
flowchart LR
  U[Navegador/PWA] --> W[apps/web Next.js]
  W -->|SQL via Drizzle, RLS| PG[(Postgres + pgvector)]
  W -->|Auth/Storage| SB[Supabase]
  W -->|enfileira| RQ[(Redis/BullMQ)]
  PG -->|outbox poll| WK[apps/worker]
  WK --> RQ
  WK -->|AI-001 gateway| GM[Gemini API]
  RQ --> CR[services/code-runner<br/>gVisor, sem rede]
  CR -->|resultado| RQ --> WK --> PG
  W -.SSE/Realtime.-> U
```

Monólito modular: um deploy web + um worker + um runner. Módulos de domínio comunicam-se por interfaces de `packages/domain` (síncrono, mesma transação) ou eventos (assíncrono, ARCH-004). Proibido import cruzado entre pastas de módulo exceto via `index.ts` público.

## 5. Stack (versões verificadas em 2026-12-08; fixar exatas no lockfile)
| Item | Escolha | Versão alvo | Observação |
|---|---|---|---|
| Runtime | Node.js | LTS ativo (≥ 24) | mesmo em web, worker |
| Framework | Next.js App Router | 16.x (última: 16.5) | aplicar releases de segurança |
| UI | React | 19.x (par do Next) | RSC por padrão; client só onde há interação |
| Linguagem | TypeScript | 5.x `strict` | `noUncheckedIndexedAccess` |
| Estilo | CSS variables dos tokens do DS + Tailwind v4 mapeado aos tokens | 4.x | tokens = fonte; sem cores literais |
| Validação | Zod | 4.x | contratos compartilhados |
| ORM/migrations | Drizzle ORM + drizzle-kit | última estável | SQL explícito, migrations revisáveis |
| BD | Supabase Postgres | versão gerenciada (≥ 17) | extensões: `pgvector ≥ 0.8.2`, `pgcrypto`, `citext`, `pg_trgm` |
| Auth | Supabase Auth | — | e-mail/senha, Google, Apple (telas DS) |
| Storage | Supabase Storage | — | áudio (idiomas), imagens (biologia/química) |
| Fila/cache | Redis + BullMQ | Redis 7+ | Upstash ou gerenciado |
| IA | Gemini API (`@google/genai`) | modelo por env | geração, tutor; embeddings `gemini-embedding-*` (AI-001) |
| Editor | CodeMirror 6 | 6.x | Monaco opcional desktop (ADR-010) |
| Drag and drop | dnd-kit | última | teclado acessível (DS exige) |
| Sandbox | gVisor (runsc) em contêiner, imagem por linguagem | — | ou Firecracker; LAB-004 |
| Testes | Vitest, Playwright, Testcontainers | — | TEST-001 |
| Observabilidade | OpenTelemetry + Sentry | — | INFRA-002 |
| Monorepo | pnpm workspaces + Turborepo | — | — |
| CI | GitHub Actions | — | lint, typecheck, test, migration check |

## 6. Estrutura do repositório (arquivos novos)
```
apps/
  web/            app/(auth|app|api)/..., components/, lib/
  worker/         src/consumers/*, src/jobs/*
services/
  code-runner/    src/, images/{python,node,c,cpp,java}/Dockerfile
packages/
  contracts/      src/{api,events}/*.ts       ← API-002, ARCH-004
  domain/         src/{catalog,attempts,grading,learning,gamification,ai,labs}/
  db/             src/schema/*.ts, migrations/ ← DB-002
  ui/             tokens/{tokens.css,tokens.json}, components/ ← DS
  config/         eslint, tsconfig
docs/
```
Módulos de domínio (pastas em `packages/domain/src`): `catalog`, `question-bank`, `attempts`, `grading`, `learning` (mastery, adaptive, trails, progression, srs), `gamification` (xp, energy, streak, achievements), `ai`, `labs`, `identity`. Detalhe em ARCH-005.

## 7. Ambientes
| Ambiente | Uso | Dados |
|---|---|---|
| local | Supabase CLI + Redis docker + runner local | seed sintético |
| preview | por PR | BD efêmero, seed |
| staging | pré-produção | cópia anonimizada (SEC-002) |
| production | — | real |

## 8. Segurança (resumo; detalhe SEC-001/002, LAB-004)
Service role key só em worker/servidor. RLS em todas as tabelas de usuário. Runner sem rede e sem credenciais. Chave Gemini só no worker/servidor.

## 9. Dependências
ARCH-003, ARCH-004, ARCH-005, DB-002, API-002, SEC-001.

## 10. Critérios de aceitação
- Monorepo compila com `pnpm build`; `pnpm typecheck` e `pnpm lint` sem erros.
- `packages/ui/tokens` gerado a partir do JSON do DS, sem divergência de valores.
- Lint de fronteira (eslint-plugin-boundaries ou equivalente) bloqueia import cruzado entre módulos.

## 11. Testes obrigatórios
Teste de fronteira de módulos; smoke de build dos 3 apps; teste de que nenhuma variável `*_SERVICE_ROLE*`/`GEMINI_*` aparece no bundle cliente.

## 12. Ordem de implementação
1 monorepo + config → 2 tokens/ui → 3 db + migrations núcleo → 4 contracts → 5 web auth → 6 worker/outbox → 7 runner.

## 13. Pendências
Escolha de hospedagem (Vercel vs. contêiner) para web/worker/runner; provedor Redis.
