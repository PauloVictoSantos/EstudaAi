# ARCH-005 — Backend e módulos de negócio

## 1. Objetivo
Definir os módulos de domínio do backend, suas responsabilidades, tabelas próprias, interfaces públicas e regras de acoplamento.

## 2. Status atual
PROPOSTA DE ARQUITETURA. Nenhum módulo existe. A spec DS etapa 1 sugere `attempts`, `medals`, `code` como agrupamentos; aqui são refinados.

## 3. Módulos
| Módulo | Pasta (`packages/domain/src/`) | Responsabilidade | Tabelas donas (DB-002) | Doc |
|---|---|---|---|---|
| identity | `identity/` | perfil, preferências, consentimentos, papéis | `profiles`, `user_settings`, `user_roles`, `consents` | SEC-001, SEC-002 |
| catalog | `catalog/` | disciplinas, trilhas, cursos, unidades, módulos, aulas, publicação | `subjects`, `trails`, `trail_courses`, `courses`, `units`, `modules`, `lessons`, `lesson_steps` | LEARN-003/004 |
| skills | `skills/` | árvore de habilidades e pré-requisitos | `skills`, `skill_prerequisites` | LEARN-001 |
| question-bank | `question-bank/` | atividades, versões, vínculo com habilidades, revisão editorial | `activities`, `activity_versions`, `activity_skills` | QBK-001 |
| attempts | `attempts/` | registrar tentativa, idempotência, orquestrar pipeline | `attempts`, `idempotency_keys` | ARCH-004 |
| grading | `grading/` | corretores por `activity_type` (puros) | — | QBK-002 |
| learning | `learning/` | mastery, progresso, desbloqueio, SRS, recomendação | Parte 4 | LEARN-* |
| gamification | `gamification/` | XP, nível, energia, sequência, metas, conquistas | Parte 6 | GAM-* |
| labs | `labs/` | sessões de lab, jobs de código, mídia | Parte 7–8 | LAB-* |
| ai | `ai/` | gateway, prompts, RAG, jobs de IA | Parte 5 | AI-* |
| platform | `platform/` | outbox, feature flags, auditoria | `domain_events`, `processed_events`, `feature_flags`, `audit_log` | ARCH-004 |

## 4. Regras de acoplamento
| Regra | Detalhe |
|---|---|
| Interface pública | cada módulo exporta só `index.ts` (serviços + tipos). |
| Escrita | só o módulo dono escreve nas suas tabelas. Leitura cruzada via serviço, nunca SQL direto em tabela alheia. |
| Transação | `attempts` abre a transação (`tx`) e passa para `grading`, `learning`, `gamification` (passos 3–8). Serviços aceitam `tx` opcional. |
| Assíncrono | efeitos fora da transação só via evento (ARCH-004). |
| Puro vs. I/O | cálculo em funções puras (`*.rules.ts`), I/O em `*.repo.ts`; testes unitários cobrem só puras. |

## 5. Estrutura padrão de módulo
```
<modulo>/
  index.ts            # API pública
  <modulo>.service.ts # orquestra, recebe tx
  <modulo>.repo.ts    # Drizzle
  <modulo>.rules.ts   # funções puras
  <modulo>.events.ts  # produtores/consumidores
  __tests__/
```

## 6. Interface do orquestrador (exemplo normativo)
```ts
// attempts/index.ts
export async function submitAttempt(input: SubmitAttemptInput, ctx: AuthCtx): Promise<AttemptResult>;
// SubmitAttemptInput, AttemptResult: packages/contracts (API-002 §Attempts)
```

## 7. Dependências
ARCH-002, ARCH-004, DB-002, API-002.

## 8. Critérios de aceitação
- Lint de fronteira falha em import de `*/repo` de outro módulo.
- Nenhuma tabela escrita por módulo diferente do dono (verificado por teste de arquitetura sobre os repositórios).

## 9. Testes
Teste de arquitetura (dependency-cruiser); unitários das funções `*.rules.ts`; integração do pipeline em `attempts` com BD real (Testcontainers).

## 10. Pendências
Tabelas de `learning`, `gamification`, `labs`, `ai` serão acrescentadas em DB-002 nas Partes 4–8.
