# LEARN-002 — Aprendizagem adaptativa e Próxima Melhor Ação (NBA)

## 1. Objetivo
Decidir o próximo passo do aluno (continuar aula, revisar, praticar habilidade fraca, avaliação, desafio) e alimentar o "Próximo passo" da tela Início e o resumo da Tela de resultado.

## 2. Status atual
PROPOSTA DE ARQUITETURA. DS: passo 9 "Recomendar — próxima atividade adaptativa"; Início mostra próxima aula/trilha recomendada; princípio "Estrutura primeiro: mostrar qual é o próximo passo".

## 3. Responsabilidades
Gerar lista ranqueada de ações com motivo explicável; não escolhe itens dentro da sessão (QBK-003).

## 4. Abordagem
Regras ponderadas (scoring) explicáveis na v1. Recomendação colaborativa e bandits ficam para quando houver ≥ 1.000 alunos ativos/disciplina (ADR-006). Não há ML na v1.

### Tipos de ação
| `action.type` | Quando é candidata | Destino |
|---|---|---|
| `continue_lesson` | aula em andamento | aula |
| `next_lesson` | próxima aula desbloqueada da trilha ativa | aula |
| `review_due` | cartões FSRS vencidos ≥ 1 (LEARN-005) | sessão `review` |
| `practice_weak_skill` | habilidade `practicing`/`needs_review` com pré-requisito dominado | sessão `practice` |
| `module_assessment` | todas as aulas do módulo concluídas e avaliação pendente | sessão `assessment` |
| `daily_quest` | desafio diário incompleto (GAM-001) | sessão `daily_quest` |
| `remediate_prerequisite` | ≥ 3 erros seguidos numa habilidade cujo pré-requisito não está dominado | sessão `practice` no pré-requisito |

### Score
```
score(a) = Σ w_k · f_k(a)
f_urgência   : review_due → min(1, atrasados/20); needs_review → 1
f_progresso  : continue_lesson 1,0; next_lesson 0,8; module_assessment 0,9
f_lacuna     : 1 − mastery_efetiva da habilidade-alvo
f_meta       : 1 se a ação fecha a meta diária de XP hoje (GAM-001)
f_energia    : 0 se a ação custa energia e energia < custo (ação vira "bloqueada" com motivo)
f_fadiga     : −0,5 se mesma ação recusada 2× hoje
w = { urgência: 0,35, progresso: 0,30, lacuna: 0,20, meta: 0,10, fadiga: 0,05 }  (learning_params)
```
Regras duras (antes do score):
| ID | Regra |
|---|---|
| BR-LEARN-010 | Se `remediate_prerequisite` é candidata, ela é a 1ª ação. |
| BR-LEARN-011 | Sem energia, a 1ª ação sugerida é uma que não gasta energia (revisão, prática, desafio) — DS: revisões e desafios não gastam. |
| BR-LEARN-012 | Toda ação tem `reason` legível (ex.: "3 revisões vencidas", "Frações em 62%"). |
| BR-LEARN-013 | Recomendação é recalculada após cada `attempt.graded` (assíncrono) e cacheada por usuário até o próximo evento. |

## 5. Dados
`next_best_actions` (cache por usuário) em DB-002 [LEARN]. Recusas/aceites registrados para DB-004.

## 6. Contratos
```ts
type NextBestAction = {
  type: 'continue_lesson'|'next_lesson'|'review_due'|'practice_weak_skill'|'module_assessment'|'daily_quest'|'remediate_prerequisite';
  target: { lesson_id?: Uuid; module_id?: Uuid; skill_code?: string; quest_id?: Uuid };
  reason: string; energy_cost: number; estimated_minutes: number; xp_estimate: number; blocked?: 'energy'|'locked';
};
```
Rotas `GET /me/next-actions` e `POST /me/next-actions/feedback` em API-002 [LEARN]. `next_best_action` também volta em `POST /me/onboarding` e `POST /sessions/:id/finish`.

## 7. Fluxo
`attempt.graded`/`mastery.updated`/`review.due` → worker recalcula → grava cache → (opcional) push na tela via Realtime.

## 8. Validações e erros
Cache ausente → cálculo síncrono no GET (≤ 150 ms p95, INFRA-001). Aluno sem trilha ativa → ação `next_lesson` da trilha recomendada do onboarding.

## 9. Segurança
Só o próprio usuário lê. Nenhum dado de outros alunos usado na v1.

## 10. Dependências
LEARN-001, LEARN-004, LEARN-005, GAM-001, QBK-003.

## 11. Critérios de aceitação
- Aluno com 5 revisões vencidas e aula em andamento recebe `review_due` ou `continue_lesson` em 1º, nunca `practice_weak_skill`.
- Sem energia: 1ª ação não custa energia.
- Toda ação tem `reason` não vazio.

## 12. Testes
Unit table-driven por cenário (≥ 15 cenários); snapshot do ranking; teste de recálculo por evento.

## 13. Pendências
Pesos `w` a calibrar com taxa de aceite (DB-004).
