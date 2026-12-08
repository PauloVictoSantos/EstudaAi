# QBK-003 — Motor de seleção de questões

## 1. Objetivo
Escolher quais atividades compõem uma sessão (aula, prática, revisão, avaliação, desafio diário) dado o aluno, a habilidade-alvo e restrições.

## 2. Status atual
PROPOSTA DE ARQUITETURA. DS: passo 9 "Recomendar próxima atividade adaptativa" e "Pratique" na tela de exercício; sem algoritmo.

## 3. Responsabilidades
| Faz | Não faz |
|---|---|
| montar a lista ordenada de itens de uma sessão | decidir **qual** habilidade/aula vem a seguir (LEARN-002 NBA) |
| aplicar exclusões, dificuldade-alvo, variedade | agendar revisão (LEARN-005 fornece os itens vencidos) |
| registrar a sessão para auditoria | corrigir (QBK-002) |

## 4. Modos
| Modo | Fonte de itens | Ordem | Tamanho |
|---|---|---|---|
| `lesson` | atividades fixas dos `lesson_steps` | posição do autor | fixo |
| `assessment` | pool do módulo (`module_assessment`) | dificuldade crescente | definido na avaliação (DS: 8 questões) |
| `practice` | pool das habilidades-alvo (NBA) | por dificuldade-alvo §5 | 10 (configurável 5–20) |
| `review` | cartões vencidos (LEARN-005) | mais atrasados primeiro | até 20 |
| `daily_quest` | conforme missão | aleatório estável | missão |

## 5. Algoritmo `practice` (v1)
Entradas: `user_id`, `skill_ids[]`, `n`. Usa rating Elo do aluno por habilidade `θ_s` e do item `β_i` (LEARN-001, ADR-005).

```
1. candidatos ← atividades publicadas com ≥1 skill em skill_ids, tipo síncrono ou code_editor (lab)
2. remover: respondidas corretamente nas últimas 24 h; em revisão pendente; marcadas como reportadas (flag)
3. p_i ← 1 / (1 + exp(−(θ_s − β_i)))           # prob. de acerto prevista
4. alvo ← 0,75 (zona de desafio); score_i ← −|p_i − alvo| + 0,1·novidade_i + 0,05·ruído
5. escolher top-n com variedade: ≤ 40% do mesmo tipo; ≤ 2 itens consecutivos da mesma habilidade
6. ordenar: 1º item p≥0,85 (aquecimento), depois por p decrescente com 1 item p≈0,6 no fim
```
Sem rating (aluno novo): `θ_s = 0`; `β_i` inicial = mapeamento da dificuldade do autor `{1:-1,5; 2:-0,75; 3:0; 4:0,75; 5:1,5}`.
Pool insuficiente (< n): completar com habilidades pré-requisito (`skill_prerequisites`) e, se ainda faltar, reduzir `n` — nunca repetir item na mesma sessão.

Técnicas descartadas na v1: IRT/CAT completo (requer calibração, ADR-006); bandits (sem volume para explorar).

## 6. Regras de negócio
| ID | Regra |
|---|---|
| BR-QBK-001 | Item não se repete na mesma sessão. |
| BR-QBK-002 | Errou na sessão: item volta ao fim da sessão uma vez, para fixar (DS: "Tentar de novo"); a 2ª tentativa não altera mastery nem XP de primeira tentativa. |
| BR-QBK-003 | Seleção determinística por `session_seed` (reprodutível para auditoria e testes). |
| BR-QBK-004 | Item reportado por ≥ 3 alunos ou com taxa de acerto fora de [5%, 98%] após 50 respostas sai da seleção e vai para revisão editorial. |
| BR-QBK-005 | Revisão e prática não gastam energia (BR-GAM-002); aula nova e avaliação gastam no início da sessão, não por item. |

## 7. Modelo de dados
Tabelas `practice_sessions` e `practice_session_items` + `activity_stats`, `activity_reports` em DB-002 [QBK].

## 8. Contratos
`POST /sessions` e `GET /sessions/:id` em API-002 [QBK].

## 9. Fluxo
```mermaid
sequenceDiagram
  participant C as Cliente
  participant S as /sessions
  participant L as learning (NBA, θ)
  participant Q as question-bank
  C->>S: POST {mode, target?}
  S->>L: habilidades-alvo + θ (se mode=practice sem target)
  S->>Q: candidatos + β
  S->>S: §5, grava sessão (seed, itens)
  S-->>C: {session_id, items[ActivityPublic]}
  loop cada item
    C->>S: POST /attempts (context_ref_id = session_id)
  end
```

## 10. Validações e erros
`ERR-CONTENT-LOCKED` (aula bloqueada); `ERR-ENERGY-INSUFFICIENT` (lesson/assessment); `ERR-POOL-EMPTY` (nenhum item elegível, 409).

## 11. Segurança
Itens retornados como `ActivityPublic`. Sessão pertence ao usuário; tentativa com `context_ref_id` de sessão alheia → 404.

## 12. Dependências
QBK-001, LEARN-001 (θ, β), LEARN-002 (habilidades-alvo), LEARN-005 (vencidos), GAM-001 (energia).

## 13. Critérios de aceitação
- Mesma seed + mesmo estado → mesma sessão.
- Em simulação com 1.000 alunos sintéticos, taxa média de acerto na prática entre 65% e 85%.
- Nenhuma sessão com item duplicado.

## 14. Testes
Unit do score e da variedade; simulação Monte Carlo (alunos com θ conhecido) em CI noturno; integração do endpoint.

## 15. Pendências
Alvo 0,75 a calibrar com dados reais (DB-004).
