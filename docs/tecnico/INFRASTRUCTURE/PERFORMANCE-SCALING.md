# INFRA-001 — Performance e escalabilidade

## 1. Objetivo
Metas de desempenho, capacidade, cache, rate limits e plano de escala.

## 2. Status atual
NÃO IMPLEMENTADO. Arquitetura em ARCH-002.

## 3. Metas (SLO)
| Operação | p95 | Disponibilidade |
|---|---|---|
| Páginas (TTFB, RSC) | < 400 ms | 99,9% |
| LCP mobile 4G (telas do DS) | < 2,5 s | — |
| INP | < 200 ms | — |
| `POST /attempts` síncrono | < 300 ms | 99,9% |
| `GET /me/next-actions` (cache) | < 150 ms | 99,5% |
| Primeiro token do tutor | < 2,5 s | 99% |
| Código: fila→resultado (exercício simples) | < 3 s | 99% |
| Correção assíncrona IA (redação) | < 60 s | 99% |
Bundle inicial ≤ 170 KB gzip; CodeMirror, dnd-kit, simulações e KaTeX carregados sob demanda.

## 4. Capacidade inicial (dimensionamento)
| Premissa | Valor |
|---|---|
| Usuários ativos/dia | 10.000 |
| Tentativas/aluno/dia | 50 → 500 k/dia, pico 30/s |
| Execuções de código | 20 k/dia, pico 5/s |
| Chamadas IA | 30 k/dia |
Postgres: instância com 4 vCPU/16 GB e pooler (Supavisor, modo transação) suporta com folga; `attempts` particiona ao passar 50 M linhas (DB-002 §6).

## 5. Técnicas
| Área | Técnica |
|---|---|
| Catálogo | RSC + cache de CDN (API-001 §3); revalidação por tag ao publicar (`revalidateTag('course:<id>')`) |
| Dados do aluno | sem cache compartilhado; consultas por PK/índice; `user_game_state` como linha única quente |
| NBA | cache em tabela + Redis (TTL até o próximo evento) |
| Contadores do topo | `GET /me/game` lê uma linha; energia calculada em memória (BR-GAM-021) |
| Transação de tentativa | ≤ 15 consultas; locks só em linhas do próprio usuário; `select … for update` em `user_game_state` e `skill_mastery` |
| Filas | BullMQ: `code-submit` > `code-run`; `ai-*` com concorrência limitada por cota do provedor; `analytics` baixa prioridade |
| Rate limit | Redis sliding window: global 300 req/min/usuário; `/attempts` 60/min; `/code/run` 10/min; tutor 20/min; login 5/min/IP |
| Mídia | Storage + CDN; imagens em AVIF/WebP com tamanhos responsivos; áudios Opus |
| Offline leve | PWA com cache de assets e da aula atual; envio de tentativas offline fora da v1 |

## 6. Escala
| Gargalo | Sinal | Ação |
|---|---|---|
| Postgres CPU > 70% | métricas | réplica de leitura para catálogo/analytics; aumentar instância |
| `attempts` grande | > 50 M linhas | particionamento mensal |
| Runner | fila > 200 ou p95 > 5 s | autoscaling de VMs do runner |
| IA | 429 do provedor | fila com backoff; aumentar cota; cache |
| pgvector | > 10 M chunks ou p95 > 200 ms | ajustar HNSW (`ef_search`); serviço vetorial dedicado (ADR-012) |

## 7. Dependências
ARCH-002, ARCH-004, LAB-004, AI-001, INFRA-002.

## 8. Critérios de aceitação
- Teste de carga (k6) com 30 tentativas/s por 15 min: p95 < 300 ms, 0 erros 5xx.
- Lighthouse mobile ≥ 90 em Início, Aula e Exercício.

## 9. Testes
k6 em staging antes de cada release maior; Lighthouse CI em PR; teste de rate limit.
