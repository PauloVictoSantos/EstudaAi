# ARCH-004 — Integração entre módulos e eventos

## 1. Objetivo
Definir como os módulos se comunicam: pipeline da tentativa, catálogo de eventos e garantias de entrega.

## 2. Status atual
PROPOSTA DE ARQUITETURA. Fluxo de 9 passos e evento `attempt.graded` vêm da spec DS etapa 1; demais eventos são propostos.

## 3. Pipeline da tentativa (núcleo do sistema)
Passos 1–8 síncronos numa transação (ADR-004); passo 9 e efeitos de IA assíncronos.

| # | Passo | Módulo | Sinc. |
|---|---|---|---|
| 1 | Registrar tentativa (payload, tempo, idempotency_key) | attempts | ✔ |
| 2 | Resolver atividade + versão + habilidades | question-bank | ✔ |
| 3 | Corrigir (grader do `activity_type`) | grading (QBK-002) | ✔* |
| 4 | Atualizar mastery | learning (LEARN-001) | ✔ |
| 5 | Gravar histórico de resultado e erros | attempts | ✔ |
| 6 | Recompensas: XP, energia, bônus | gamification (GAM-001) | ✔ |
| 7 | Progresso aula/módulo/curso, desbloqueios | learning (LEARN-004) | ✔ |
| 8 | Avaliar conquistas | gamification (GAM-002) | ✔ |
| 9 | Recomendar próxima atividade | learning (LEARN-002) | assíncrono |

\* Corretores lentos (código, redação, fala) são assíncronos: a tentativa nasce `pending`, o job conclui a correção e então executa 4–8 numa transação própria, com a mesma chave de idempotência.

```mermaid
sequenceDiagram
  participant C as Cliente
  participant A as API /attempts
  participant T as Transação PG
  participant O as Outbox
  participant W as Worker
  C->>A: POST /attempts (Idempotency-Key)
  A->>T: BEGIN; checa chave
  alt chave já processada
    T-->>A: resultado gravado
  else nova
    T->>T: passos 1–8
    T->>O: INSERT domain_events (attempt.graded, …)
    T-->>A: COMMIT
  end
  A-->>C: 200 grading + xp + energy + achievements
  O->>W: poll/notify
  W->>W: recomendação, analytics, IA
```

## 4. Catálogo de eventos
Envelope único (Zod em `packages/contracts/src/events`):
```ts
type DomainEvent<T> = {
  id: string;            // uuid v7
  type: string;          // ex. "attempt.graded"
  version: 1;
  occurred_at: string;   // ISO UTC
  user_id: string | null;
  correlation_id: string;// = attempt_id quando aplicável
  payload: T;
};
```

| ID | Evento | Produtor | Consumidores |
|---|---|---|---|
| EVT-001 | `attempt.submitted` | attempts | grading assíncrono (código, redação, fala) |
| EVT-002 | `attempt.graded` | attempts | recommendation, analytics, ai (explicação), srs |
| EVT-003 | `mastery.updated` | learning | recommendation, achievements (domínio), analytics |
| EVT-004 | `skill.mastered` | learning | achievements, trails |
| EVT-005 | `lesson.completed` / `module.completed` / `course.completed` | progression | achievements, analytics, notifications |
| EVT-006 | `content.unlocked` | progression | notifications |
| EVT-007 | `xp.awarded` | gamification | user_level, daily_quest, analytics |
| EVT-008 | `level.up` | gamification | notifications |
| EVT-009 | `energy.changed` | gamification | realtime UI |
| EVT-010 | `streak.updated` / `streak.broken` | gamification | achievements, notifications |
| EVT-011 | `achievement.tier_up` | gamification | notifications, analytics |
| EVT-012 | `code_job.finished` | code-runner (via worker) | attempts |
| EVT-013 | `ai.item_generated` / `ai.item_validated` | ai | question-bank (fila de revisão humana) |
| EVT-014 | `essay.graded` | ai | attempts |
| EVT-015 | `review.due` | srs (job diário) | notifications, home |
| EVT-016 | `user.deleted` | identity | todos (anonimização, SEC-002) |

## 5. Garantias
| Regra | Definição |
|---|---|
| Entrega | at-least-once; consumidor grava `processed_events(consumer, event_id)` antes de efeito |
| Ordem | por `user_id` (fila particionada por usuário); sem ordem global |
| Retry | backoff exponencial, 8 tentativas, depois DLQ `events_dead` |
| Versão | mudança incompatível de payload = novo `version`; consumidores aceitam N e N-1 |
| Retenção | outbox processada apagada após 7 dias; cópia analítica em DB-004 |

## 6. Erros
`ERR-IDEMPOTENCY-CONFLICT` (mesma chave, payload diferente → 409); `ERR-ACTIVITY-VERSION-MISMATCH`; `ERR-ENERGY-INSUFFICIENT`; `ERR-SUSPECT-ATTEMPT` (BR-CORE-006). Lista completa em API-001.

## 7. Critérios de aceitação
- Reenvio da mesma tentativa retorna resposta idêntica e não altera XP/energia/conquistas.
- Falha em qualquer passo 1–8 desfaz todos.
- Evento só é publicado após COMMIT.
- Consumidor processando o mesmo evento 2× produz o mesmo estado.

## 8. Testes obrigatórios
Idempotência (paralelo, 10 requisições com mesma chave); rollback em falha no passo 6; reprocessamento de evento; DLQ após 8 falhas.

## 9. Dependências
ARCH-002, ADR-003/004/018, DB-002 (`attempts`, `domain_events`, `processed_events`), API-002 (`POST /attempts`).
