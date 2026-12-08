# LEARN-004 — Progressão e desbloqueios

## 1. Objetivo
Calcular progresso de aula, módulo, unidade, curso e trilha, e decidir o que está bloqueado/disponível.

## 2. Status atual
PROPOSTA DE ARQUITETURA. DS: Página de curso/módulo com status (Concluído, 38%, Disponível, Bloqueado, Opcional), avaliação do módulo "Usa 3 raios", Tela de resultado. Regra base BR-LEARN-003/004. Passo 7 de ARCH-004.

## 3. Regras
| ID | Regra |
|---|---|
| BR-LEARN-018 | Aula concluída: todos os passos `activity` respondidos (corretos após retry contam) e passos `explanation/interactive` vistos. |
| BR-LEARN-019 | Progresso do módulo = aulas concluídas / aulas obrigatórias (0–1); avaliação não entra no %, entra no status. |
| BR-LEARN-020 | Módulo concluído = 100% das aulas + avaliação aprovada (score ≥ 0,7) (BR-LEARN-004). |
| BR-LEARN-021 | Desbloqueio: aula N+1 após aula N concluída; módulo M+1 após módulo M concluído ou `skipped_mastered` (LEARN-003); 1º módulo de cada unidade segue a mesma regra entre unidades. Opcionais nunca bloqueiam nem são bloqueados além do próprio módulo anterior. |
| BR-LEARN-022 | Curso concluído = todos os módulos obrigatórios concluídos/pulados. Trilha concluída = todos os cursos. |
| BR-LEARN-023 | Avaliação reprovada pode ser refeita; cada nova tentativa custa energia (BR-GAM-002). Após 2 reprovações, LEARN-003 insere reforço. |
| BR-LEARN-024 | Refazer aula concluída é permitido; não gasta energia (não é aula nova) e dá XP só de atividades nunca acertadas (BR-CORE-003). |
| BR-LEARN-025 | Progresso nunca regride por mudança de conteúdo; aula nova inserida num módulo concluído aparece como "nova" sem reabrir o módulo. |

## 4. Dados
`lesson_progress`, `module_progress`, `course_progress` em DB-002 [LEARN]. Valores derivados, atualizados no passo 7 (mesma transação).

## 5. Interfaces
```ts
type LessonState = 'locked'|'available'|'in_progress'|'completed';
type ModuleProgress = { state: 'locked'|'available'|'in_progress'|'assessment_pending'|'completed'|'skipped_mastered'; lessons_completed: number; lessons_total: number; percent: number; assessment_best_score: number | null };
export function computeUnlocks(tree: CourseTree, progress: ProgressSnapshot): UnlockMap; // puro
export async function applyAttemptToProgress(tx, attempt, grade): Promise<ProgressDelta>; // passo 7
type ProgressDelta = { lesson?: { id: Uuid; state: LessonState }; module?: { id: Uuid; progress: ModuleProgress }; course_completed?: Uuid; unlocked: { kind: 'lesson'|'module'|'course'; id: Uuid }[] };
```
`ModuleProgress` aparece em `GET /courses/:id` (API-002 §6); `ProgressDelta` em `POST /attempts`.

## 6. Fluxo
Tentativa corrigida → atualiza `lesson_progress` → se aula concluída: recalcula módulo → desbloqueios → eventos `lesson.completed`/`module.completed`/`course.completed`/`content.unlocked` (EVT-005/006).

## 7. Validações e erros
Abrir aula bloqueada: `ERR-CONTENT-LOCKED` com `details.requires` (id e título do que falta) — DS: "Bloqueado mostra o requisito".

## 8. Segurança
Bloqueio validado no servidor em `GET /lessons/:id` e `POST /sessions`, não só na UI.

## 9. Dependências
DB-002 §4.3, ARCH-004, LEARN-003, GAM-001 (energia, XP de conclusão), GAM-002 (métricas de conclusão).

## 10. Critérios de aceitação
- Concluir última aula de um módulo muda estado para `assessment_pending`; aprovar avaliação → `completed` e desbloqueia próximo módulo.
- Chamada direta à API de aula bloqueada retorna 409 com `requires`.
- Refazer aula não altera energia.

## 11. Testes
Unit de `computeUnlocks` (árvore com opcionais, pulos, unidades); integração passo 7; e2e curso Álgebra (DS desktop).

## 12. Pendências
Critério de "passo visto" para `explanation` (tempo mínimo?) a definir com produto.
