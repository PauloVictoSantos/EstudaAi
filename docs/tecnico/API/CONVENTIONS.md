# API-001 — Convenções HTTP

## 1. Objetivo
Regras comuns a todos os endpoints. Contratos concretos em API-002.

## 2. Status atual
PROPOSTA DE ARQUITETURA. A spec DS usa rotas sem prefixo (`/attempts`); aqui ficam sob `/api/v1`.

## 3. Convenções
| Item | Regra |
|---|---|
| Base | `/api/v1` (Next.js Route Handlers). Mudança incompatível → `/api/v2` |
| Formato | JSON UTF-8; campos `snake_case` (igual ao BD e à spec DS) |
| Auth | `Authorization: Bearer <supabase access token>` ou cookie de sessão SSR (SEC-001) |
| Validação | Zod de `packages/contracts` na entrada e na saída (teste de contrato) |
| IDs | uuid; conteúdo aceita `slug` onde indicado |
| Tempo | ISO 8601 UTC |
| Paginação | cursor: `?limit=20&cursor=<opaque>` → `{ data, next_cursor }`; `limit` máx. 100 |
| Idempotência | `POST` que gera efeito exige header `Idempotency-Key` (uuid). Mesma chave + mesmo corpo → mesma resposta; corpo diferente → 409 |
| Rate limit | Redis, por usuário e rota (INFRA-001). Headers `RateLimit-Limit`, `RateLimit-Remaining`, `Retry-After` |
| Tamanho | corpo ≤ 128 KB; código ≤ 64 KB (BR-LAB-002); áudio via upload assinado no Storage, não no corpo |
| Cache | GET de catálogo publicado: `Cache-Control: public, s-maxage=300, stale-while-revalidate=600`; dados de usuário: `private, no-store` |
| Assíncrono | operação longa retorna `202 { job_id }`; acompanhar por `GET` (polling) ou SSE `/api/v1/events/stream` |
| Correlação | `X-Request-Id` aceito/gerado e propagado aos logs (INFRA-002) |

## 4. Envelope de erro (RFC 9457 simplificado)
```json
{ "error": { "code": "ERR-ENERGY-INSUFFICIENT", "message": "Energia insuficiente.", "details": { "required": 3, "current": 1 }, "request_id": "…" } }
```

## 5. Catálogo de erros
| Código | HTTP | Quando |
|---|---|---|
| ERR-VALIDATION | 400 | corpo/query inválido (Zod) |
| ERR-UNAUTHENTICATED | 401 | sem sessão válida |
| ERR-FORBIDDEN | 403 | papel insuficiente / recurso de outro usuário |
| ERR-NOT-FOUND | 404 | recurso inexistente ou não publicado |
| ERR-IDEMPOTENCY-CONFLICT | 409 | mesma chave, corpo diferente |
| ERR-ACTIVITY-VERSION-MISMATCH | 409 | versão enviada ≠ versão atual e fora da janela de tolerância (QBK-001) |
| ERR-CONTENT-LOCKED | 409 | conteúdo bloqueado (LEARN-004) |
| ERR-ENERGY-INSUFFICIENT | 409 | energia < custo (BR-GAM-002) |
| ERR-SUSPECT-ATTEMPT | 422 | tempo impossível/lote suspeito (BR-CORE-006); tentativa gravada como `rejected` |
| ERR-PAYLOAD-TOO-LARGE | 413 | limites §3 |
| ERR-RATE-LIMITED | 429 | rate limit |
| ERR-UPSTREAM-AI | 502 | falha do provedor de IA após retries (AI-001) |
| ERR-RUNNER-UNAVAILABLE | 503 | executor indisponível; UI mostra "PRÉVIA" (BR-LAB-001) |
| ERR-POOL-EMPTY | 409 | nenhuma atividade elegível para a sessão (QBK-003) |
| ERR-ACTIVITY-SCHEMA | 422 | conteúdo/gabarito fora do schema do tipo (QBK-001) |
| ERR-ACTIVITY-NO-SKILL | 422 | publicação sem habilidade (BR-LEARN-001) |
| ERR-ACTIVITY-NO-EXPLANATION | 422 | publicação sem explicação (BR-CORE-007) |
| ERR-ACTIVITY-KEY-INVALID | 422 | gabarito inconsistente |
| ERR-ACTIVITY-MEDIA | 422 | mídia ausente ou sem texto alternativo |
| ERR-ACTIVITY-REFERENCE-FAILS | 422 | solução de referência de código falha nos testes |
| ERR-PLACEMENT-DONE | 409 | nivelamento já feito nos últimos 30 dias (LEARN-003) |
| ERR-AI-QUOTA | 429 | orçamento de IA do usuário ou global esgotado (BR-AI-007) |
| ERR-AI-CONSENT | 403 | falta consentimento para IA (menor de idade, BR-AI-009) |
| ERR-AI-MODERATION | 422 | conteúdo bloqueado pela moderação (BR-AI-010) |
| ERR-ESSAY-TOO-SHORT | 422 | redação abaixo do mínimo (AI-004) |
| ERR-NOT-APPLICABLE | 409 | operação não se aplica ao estado (ex.: explicação de tentativa correta) |
| ERR-AUDIO-INVALID | 422 | áudio com MIME, duração ou conteúdo inválido (LAB-005) |
| ERR-CONSENT-TOKEN-INVALID | 410 | link de consentimento expirado ou usado (SEC-002) |
| ERR-REQUEST-PENDING | 409 | já existe pedido de exportação/exclusão em andamento |
| ERR-INTERNAL | 500 | não esperado |

Novos códigos são acrescentados aqui pelas partes seguintes.

## 6. Critérios de aceitação
- Todo handler usa o wrapper `withApi({ auth, input, output, idempotent, rateLimit })`.
- Nenhuma resposta 5xx expõe stack trace.

## 7. Testes
Teste de contrato por rota (input inválido → 400; saída valida no schema); teste de idempotência genérico do wrapper.

## 8. Dependências
ADR-013, API-002, SEC-001, INFRA-001.
