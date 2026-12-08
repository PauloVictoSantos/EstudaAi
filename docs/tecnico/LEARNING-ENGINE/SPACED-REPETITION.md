# LEARN-005 — Repetição espaçada (FSRS)

## 1. Objetivo
Agendar revisões para reter o que foi aprendido, com fila diária de cartões vencidos.

## 2. Status atual
PROPOSTA DE ARQUITETURA. DS: "revisões não gastam energia"; meta e desafios diários. Sem modelo no DS. ADR-007 escolhe FSRS.

## 3. Técnica
FSRS (biblioteca `ts-fsrs`, parâmetros padrão da versão corrente; fixar versão no lockfile). Retenção desejada `0,90` (configurável 0,80–0,95 em `learning_params`). SM-2 descartado (pior calibração); Leitner descartado (sem personalização).

## 4. Cartões
| Unidade do cartão | Quando nasce | Conteúdo apresentado |
|---|---|---|
| `skill` | habilidade atinge `practicing` pela 1ª vez | item da habilidade escolhido pelo QBK-003 (variando o item a cada revisão) |
| `activity` | atividade errada na 1ª tentativa de uma aula/avaliação | a mesma atividade (ou versão atual) |
| `vocab` (idiomas) | palavra introduzida (LAB-005) | item de vocabulário |

Um aluno tem no máximo 1 cartão por `(unidade, id)`.

## 5. Mapeamento resposta → rating FSRS
| Resultado | Rating |
|---|---|
| errou | `Again` |
| acertou com dica ou score parcial ≥ 0,7 | `Hard` |
| acertou sem dica | `Good` |
| acertou sem dica e `duration_ms` < 50% de `estimated_seconds` | `Easy` |

## 6. Regras
| ID | Regra |
|---|---|
| BR-LEARN-026 | Fila diária: cartões com `due ≤ fim do dia de estudo` (fuso + corte, ADR-019), ordenados por atraso relativo (`dias_atrasado / stability`). |
| BR-LEARN-027 | Limite de revisões/dia: 50 (configurável); excedentes ficam para o dia seguinte sem penalidade. |
| BR-LEARN-028 | Revisão não gasta energia e conta para a sequência e meta diária (GAM-001). |
| BR-LEARN-029 | Só a 1ª resposta do cartão no dia atualiza o FSRS; repetições no mesmo dia não. |
| BR-LEARN-030 | Retenção da habilidade `R(t)` alimenta `mastery_efetiva` (LEARN-001). |
| BR-LEARN-031 | Cartão de habilidade suspenso quando a habilidade é desativada; reativado ao voltar. |

## 7. Dados
`review_cards`, `review_logs` em DB-002 [LEARN].

## 8. Interfaces
```ts
export function schedule(card: FsrsCard, rating: Rating, now: Date, p: FsrsParams): { card: FsrsCard; log: ReviewLog }; // puro (ts-fsrs)
export function retrievability(card: FsrsCard, now: Date): number;
export async function applyAttemptToReviews(tx, attempt, grade): Promise<void>; // passo 4b, após mastery
```
Rotas `GET /me/reviews/summary` e sessão `POST /sessions {mode:'review'}` (API-002 [QBK]/[LEARN]).

## 9. Fluxo
Tentativa em contexto `review` → rating §5 → `schedule` → atualiza cartão + log. Tentativas fora de revisão criam cartões (§4) mas não reagendam cartões existentes, exceto `Again` (erro) que antecipa o `due` para amanhã. Job diário (worker, por fuso) publica `review.due` (EVT-015) para notificação.

## 10. Validações e erros
Sessão de revisão sem cartões vencidos → `ERR-POOL-EMPTY` (UI: estado vazio "Tudo revisado").

## 11. Segurança
Cartões e logs do próprio aluno (DB-003).

## 12. Dependências
ADR-007, LEARN-001, QBK-003, GAM-001, LAB-005.

## 13. Critérios de aceitação
- Cartão novo respondido `Good` volta em ≥ 1 dia; `Again` em < 1 dia.
- Fila respeita fuso e corte do aluno (teste com 3 fusos).
- Repetir o mesmo cartão no dia não altera `stability`.

## 14. Testes
Unit com vetores de referência do ts-fsrs; integração de criação de cartões por erro; property test de monotonicidade (Good ≥ Hard em intervalo).

## 15. Pendências
Otimização de parâmetros FSRS por aluno quando houver ≥ 1.000 logs (DB-004).
