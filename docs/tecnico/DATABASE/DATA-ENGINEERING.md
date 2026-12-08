# DB-004 — Engenharia de dados e analytics

## 1. Objetivo
Coletar, transformar e servir dados para métricas de produto, calibração dos motores (Elo, FSRS, IRT/BKT), qualidade de itens e retenção/anonimização.

## 2. Status atual
NÃO IMPLEMENTADO. Fontes já especificadas: outbox `domain_events` (ARCH-004), `attempts`, `skill_mastery_history`, `review_logs`, `ai_calls`, `nba_feedback`.

## 3. Arquitetura
```mermaid
flowchart LR
  OB[(domain_events)] -->|worker: copy| AE[(analytics.events)]
  FE[Cliente: eventos de produto] -->|POST /telemetry| AE
  AE --> AG[jobs diários: agregações]
  APP[(tabelas public)] --> AG
  AG --> MV[(analytics.* agregados)]
  MV --> DASH[Dashboard interno / Metabase]
  MV --> CAL[jobs de calibração: Elo β, FSRS, IRT]
  CAL --> APP
```
| Decisão | Escolha | Gatilho para mudar |
|---|---|---|
| Armazenamento analítico | schema `analytics` no mesmo Postgres, tabelas particionadas por mês | > 100 M eventos ou consultas > 30 s → exportar para BigQuery/ClickHouse via CDC |
| Orquestração | jobs BullMQ agendados no worker (cron por fuso para diários) | > 20 jobs/dependências → Dagster |
| BI | Metabase (somente leitura, role `analytics_reader`) | — |

## 4. Eventos analíticos
Envelope igual a ARCH-004 + `session_id`, `platform`, `app_version`. `user_id` substituído por `user_key` (HMAC do id com segredo rotacionável) — pseudonimização.

| Evento | Origem | Uso |
|---|---|---|
| todos os EVT-001..016 | outbox | funil, motores |
| `app.opened`, `screen.viewed` | cliente | engajamento |
| `lesson.started`, `lesson.abandoned` | cliente | abandono por passo |
| `hint.opened`, `tutor.opened` | cliente | uso de ajuda |
| `lab.interaction` (`kind`, `activity_id`, `ms`) | cliente | UX dos labs (LAB-001) |
| `nba.shown` / `nba.clicked` | cliente | LEARN-002 |
| `notification.sent/opened` | worker/cliente | lembretes |
Telemetria do cliente: lote ≤ 50 eventos, `POST /telemetry` (API-002 [DATA]), descartada se o usuário recusar cookies analíticos (ver SEC-002).

## 5. Agregados e métricas
| Tabela | Grão | Métricas |
|---|---|---|
| `analytics.daily_users` | dia | DAU, WAU, MAU, novos, retenção D1/D7/D30 (coortes) |
| `analytics.daily_learning` | dia × subject | tentativas, acerto, minutos, aulas/módulos concluídos |
| `analytics.item_quality` | activity × semana | p (acerto), discriminação (ponto-bisserial), tempo médio, relatos, abandono — alimenta BR-QBK-004 |
| `analytics.skill_funnel` | skill × semana | alunos por nível de mastery, tempo até `mastered` |
| `analytics.engine_eval` | semana | Elo: log-loss e AUC das previsões `predicted_p`; FSRS: calibração de R vs. acerto real; NBA: taxa de aceite |
| `analytics.ai_costs` | dia × task | chamadas, tokens, custo, erro, latência |
| `analytics.gamification` | dia | XP médio, energia zerada (%), sequência média, medalhas por tier |

## 6. Jobs
| Job | Frequência | Ação |
|---|---|---|
| `outbox_to_analytics` | contínuo | copia eventos publicados |
| `daily_aggregates` | diário 04:00 UTC | §5 |
| `elo_recalibration` | semanal | recalcula β com todas as respostas (batch) e corrige deriva do online |
| `irt_calibration` | mensal, quando item tem ≥ 200 respostas (ADR-006) | ajusta 2PL offline; grava em `activity_stats` como sombra, comparado em `engine_eval` antes de virar padrão |
| `fsrs_optimizer` | mensal, usuários com ≥ 1.000 logs | parâmetros personalizados (LEARN-005) |
| `retention_cleanup` | diário | apaga `audio_submissions` vencidos, `ai_calls.request_redacted/response` > 30 d, `domain_events` publicados > 7 d, logs técnicos > 90 d |
| `user_anonymization` | diário | conclui exclusões após carência (SEC-002) |
Todos idempotentes, com `job_runs (job, started_at, status, rows)` para auditoria.

## 7. Qualidade de dados
Checagens diárias (falha gera alerta INFRA-002): contagem de eventos dentro de ±50% da média de 7 dias; nenhuma tentativa `graded` sem `score`; `xp_total` = Σ `xp_events` (amostra de 1%); sem `user_id` real em `analytics.*`.

## 8. Dados
Schema `analytics` em DB-002 [ANALYTICS].

## 9. Segurança
Role `analytics_reader` sem acesso a `public` com PII; dashboards sem `user_key` individual para usuários não admin; k-anonimato ≥ 10 em cortes exibidos.

## 10. Dependências
ARCH-004, LEARN-001/002/005, QBK-003, AI-001, SEC-002, INFRA-002.

## 11. Critérios de aceitação
- Dashboard de retenção e qualidade de itens atualizado diariamente.
- Re-executar `daily_aggregates` do mesmo dia produz o mesmo resultado.
- Nenhuma coluna de `analytics.*` contém e-mail, nome ou `user_id`.

## 12. Testes
Testes de transformação com fixtures; teste de idempotência dos jobs; teste de schema que bloqueia PII em `analytics`.
