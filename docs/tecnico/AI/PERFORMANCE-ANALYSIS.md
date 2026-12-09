# AI-005 — Análise de desempenho e explicações personalizadas

## 1. Objetivo
(a) Explicação personalizada após erro; (b) insights de desempenho para Dashboard/Estatísticas; (c) sinais para recomendações (LEARN-002).

## 2. Status atual
NÃO IMPLEMENTADO. DS: telas Dashboard de aprendizagem e Estatísticas (dados ilustrativos); feedback "Quase" com explicação do primeiro passo.

## 3. Explicação personalizada
| Item | Definição |
|---|---|
| Gatilho | resposta incorreta em atividade síncrona, quando o aluno toca "Por que errei?" (não automático, para controlar custo) |
| Entrada | enunciado, resposta do aluno, resposta correta, `explanation_md`, `distractor_feedback`, nível de domínio da habilidade (sem PII) |
| Saída | `PersonalExplanation { diagnosis_md; step_md; misconception_code?: string }` ≤ 100 palavras |
| Cache | por (activity_version, resposta normalizada): mesma resposta errada → mesma explicação (BR-AI-011) |
| Fallback | sem IA → mostra `distractor_feedback` + `explanation_md` |
`misconception_code` (ex. `frac.soma-denominadores`) alimenta estatísticas de erros comuns por item.

## 4. Insights de desempenho
Calculados **sem IA** (determinísticos), com IA só para redigir o resumo:

| Métrica | Fonte | Tela DS |
|---|---|---|
| XP por dia/semana, minutos estudados | GAM-001, attempts | Dashboard |
| precisão por disciplina e habilidade | attempts, skill_mastery | Estatísticas |
| habilidades dominadas / em risco | skill_mastery, review_cards | Dashboard |
| retenção média | LEARN-005 | Estatísticas |
| erros comuns | misconception_code | Estatísticas |
| previsão de conclusão do curso | ritmo × aulas restantes | Curso |

`performance.insights` (semanal, job): recebe as métricas agregadas e devolve 3 frases (1 conquista, 1 ponto de atenção, 1 sugestão acionável ligada a uma `NextBestAction`).

| ID | Regra |
|---|---|
| BR-AI-028 | Números exibidos nunca vêm da IA; a IA só redige texto sobre métricas já calculadas. |
| BR-AI-029 | Insight nunca compara o aluno com outros alunos nomeados. |
| BR-AI-030 | Explicação personalizada conta no orçamento do aluno; com orçamento esgotado, fallback §3. |

## 5. Dados
`attempt_explanations`, `user_insights`, agregados diários `user_daily_stats` em DB-002 [AI].

## 6. Contratos
`POST /attempts/:id/explanation`, `GET /me/stats?range=7d|30d|all`, `GET /me/insights` em API-002 [AI].

## 7. Erros
Tentativa correta → 409 `ERR-NOT-APPLICABLE`; demais de AI-001.

## 8. Dependências
AI-001, LEARN-001/002/005, GAM-001, DB-004.

## 9. Critérios de aceitação
- `GET /me/stats` p95 < 300 ms com 1 ano de dados (agregados diários).
- 100% dos números do insight batem com `/me/stats`.

## 10. Testes
Unit das métricas; teste de que o texto do insight não contém números diferentes dos fornecidos (regex de números); fallback sem IA.

## 11. Pendências
Catálogo de `misconception_code` por disciplina (curadoria).
