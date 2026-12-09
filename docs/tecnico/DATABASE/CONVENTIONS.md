> **Nota de alinhamento (2026-12-08):** o projeto usa MongoDB + autenticação JWT própria, não Supabase/Postgres. Leia este arquivo como modelo lógico (entidades, campos, regras de acesso); a implementação segue `src/lib/db.ts` e `src/lib/auth.ts`. Ver `../ALINHAMENTO-CODIGO.md`.

# DB-001 — Convenções de banco e migrations

## 1. Objetivo
Padronizar nomes, tipos, chaves, auditoria e o processo de migration.

## 2. Status atual
PROPOSTA DE ARQUITETURA. Sem banco existente.

## 3. Convenções
| Item | Regra |
|---|---|
| Schema | `public` para app; `analytics` para DB-004; `private` para funções `security definer` |
| Nomes | `snake_case`; tabelas no plural; FKs `<entidade>_id` |
| PK | `uuid` gerado por `gen_random_uuid()`; entidades de conteúdo com `slug text unique` legível (ex. `act_prog_002_dobro`) |
| Tempo | `timestamptz` UTC; `created_at default now()`, `updated_at` via trigger `set_updated_at()` |
| Exclusão | soft delete só em conteúdo (`archived_at`); dados de usuário seguem SEC-002 (anonimização) |
| Enum | `text` + `check` (evolui sem `ALTER TYPE`); listas em DB-002 |
| JSON | `jsonb` só para payload variável por tipo (conteúdo de atividade, resposta); validado por Zod antes de gravar |
| Dinheiro/pontos | `integer`; nunca `float` |
| Probabilidade/mastery | `real` 0–1 com `check` |
| Índices | toda FK indexada; índices parciais para filas (`where status='pending'`) |
| Comentários | `comment on table` com o ID do doc dono |

## 4. Migrations
| Regra | Detalhe |
|---|---|
| Ferramenta | drizzle-kit gera SQL; SQL revisado e versionado em `packages/db/migrations/NNNN_nome.sql` |
| Aditiva por padrão | permitido: `create`, `add column` nullable ou com default, `create index concurrently` |
| Destrutiva | `drop`, `rename`, `alter type` com perda, `delete`/`update` em massa → **exige autorização explícita** + arquivo marcado `-- DESTRUCTIVE: aprovado por <nome> em <data>` |
| Padrão | expand → backfill (job) → switch de leitura → contract (migração separada, autorizada) |
| CI | job `migration-guard` falha se encontrar `DROP|RENAME|ALTER COLUMN .* TYPE|TRUNCATE` sem o marcador |
| Reversão | toda migration tem `down` ou nota explícita de irreversibilidade |
| Seeds | `packages/db/seed/` só dados sintéticos; nunca dados reais |

## 5. Critérios de aceitação
- `pnpm db:migrate` em banco vazio cria schema completo e passa `pnpm db:check`.
- `migration-guard` bloqueia migration destrutiva sem marcador (teste com fixture).

## 6. Dependências
ADR-002, ADR-014, SEC-002.
