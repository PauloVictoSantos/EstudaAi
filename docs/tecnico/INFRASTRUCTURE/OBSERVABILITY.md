# INFRA-002 — Observabilidade

## 1. Objetivo
Logs, métricas, traces, alertas e painéis para operar o EstudaAI.

## 2. Status atual
NÃO IMPLEMENTADO. Stack proposta em ARCH-002 (OpenTelemetry + Sentry).

## 3. Sinais
| Sinal | Ferramenta | Conteúdo |
|---|---|---|
| Erros | Sentry (web, worker, runner) | exceções com `request_id`, release, usuário pseudonimizado |
| Traces | OpenTelemetry → backend OTLP (Grafana Tempo/Honeycomb) | spans: handler, transação da tentativa (passos 1–8 como spans), filas, IA, runner |
| Métricas | OTel metrics → Prometheus/Grafana | RED por rota; filas (tamanho, idade); IA (custo, erro, latência por task); runner (vereditos, error de infra) |
| Logs | JSON estruturado (pino) → agregador | `level, time, request_id, trace_id, user_key, route, msg`; **sem PII** (lista de campos proibidos com redaction) |
| RUM | Web Vitals → endpoint de telemetria | LCP, INP, CLS por tela |

## 4. Painéis
Saúde da API; pipeline de tentativas (latência por passo, taxa de rejeição BR-CORE-006); filas; IA (custo diário vs. orçamento); runner; banco (conexões, locks, consultas lentas); negócio (tentativas/min, XP concedido, sessões concluídas).

## 5. Alertas
| Alerta | Condição | Severidade |
|---|---|---|
| API indisponível | erro 5xx > 2% por 5 min | crítica |
| Latência de tentativa | p95 > 600 ms por 10 min | alta |
| Fila de código | > 200 jobs ou idade > 30 s | alta |
| Runner infra error | > 2% em 15 min | alta |
| Orçamento IA global | ≥ 80% do dia | média; 100% crítica |
| Outbox atrasada | evento não publicado > 2 min | alta |
| DLQ | qualquer evento em `events_dead` | média |
| Qualidade de dados | checagens DB-004 §7 falham | média |
| Backup | sem backup em 26 h | crítica |
Plantão com runbook por alerta em `docs/INFRASTRUCTURE/runbooks/` (a criar na implementação).

## 6. Regras
| ID | Regra |
|---|---|
| BR-OPS-001 | Todo request tem `request_id` propagado a filas, worker, runner e logs. |
| BR-OPS-002 | Logs nunca contêm e-mail, nome, texto de redação, código do aluno ou áudio. |
| BR-OPS-003 | Retenção: logs 30 dias, traces 14 dias, métricas 13 meses. |

## 7. Dependências
ARCH-002, ARCH-004, AI-001, LAB-004, DB-004, SEC-002.

## 8. Critérios de aceitação
- Uma tentativa pode ser seguida ponta a ponta por `request_id` (web → transação → outbox → worker).
- Teste de redação de logs: payload com e-mail não aparece no log.

## 9. Testes
Teste de instrumentação (span por passo); teste de redaction; alerta sintético em staging.
