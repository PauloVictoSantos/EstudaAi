# AI-001 — Gateway de IA

## 1. Objetivo
Ponto único de acesso a modelos (Gemini) para todos os recursos de IA: prompts versionados, saída estruturada validada, cache, orçamento, segurança, auditoria e fallback.

## 2. Status atual
NÃO IMPLEMENTADO. O DS não tem telas de IA. Decisão ADR-009 (gateway único) e ADR-012 (pgvector).

## 3. Responsabilidades
| Faz | Não faz |
|---|---|
| chamar o provedor, validar JSON (Zod), retry, cache, rate limit, custo, log, moderação | regra de negócio do recurso (fica no módulo dono) |

## 4. Arquitetura
```
packages/domain/src/ai/
  gateway.ts          # generate<T>(task, input, schema) / embed(texts)
  providers/gemini.ts # @google/genai
  prompts/<task>/vN.md + schema.ts
  policies.ts         # orçamento, moderação, PII
```
Chamadas de IA rodam **no worker** (jobs BullMQ), exceto o tutor (streaming via Route Handler com o mesmo gateway).

### Tarefas (`ai_task`)
| Task | Doc | Modelo (tier) | Saída | Sinc. |
|---|---|---|---|---|
| `tutor.answer` | AI-002 | fast | texto em streaming + citações | stream |
| `explain.attempt` | AI-005 | fast | JSON `PersonalExplanation` | job |
| `question.generate` | AI-003 | strong | JSON `ActivityDraft[]` | job |
| `question.validate` | AI-003 | strong (modelo diferente do gerador quando possível) | JSON `ValidationReport` | job |
| `essay.grade` | AI-004 | strong | JSON `EssayGrade` | job |
| `open_response.grade` | QBK-002 | fast | JSON `GradeResult` | job |
| `performance.insights` | AI-005 | fast | JSON `Insights` | job (semanal) |
| `language.conversation` | LAB-005 | fast | texto/áudio | stream |
| `embed` | AI-002 | embedding | vetores 768 | job |

Tiers mapeados por env: `AI_MODEL_FAST`, `AI_MODEL_STRONG`, `AI_MODEL_EMBEDDING`. Nomes de modelo **não** ficam no código; conferir a lista vigente em https://ai.google.dev/gemini-api/docs/models a cada deploy. Embeddings: família `gemini-embedding-*` com `output_dimensionality = 768` (fixo para o índice; mudar exige reindexação).

## 5. Regras
| ID | Regra |
|---|---|
| BR-AI-005 | Toda saída estruturada é validada por Zod; inválida → 1 retry com mensagem de erro; falhou de novo → `ERR-UPSTREAM-AI` e nada é gravado como resultado. |
| BR-AI-006 | Prompt versionado (`task@vN`); toda chamada registra `task`, `prompt_version`, `model`, tokens, custo, latência, status. |
| BR-AI-007 | Orçamento: por usuário/dia (padrão 60 chamadas e US$ 0,10) e global/dia (alerta em 80%, corte em 100%, exceto `essay.grade` pago já iniciado). Excedeu → `ERR-AI-QUOTA` (429). |
| BR-AI-008 | Sem PII no prompt: nome, e-mail, idade e ids reais são substituídos; usa `user_ref` aleatório por sessão (BR-AI-004). |
| BR-AI-009 | Menor de idade (SEC-002) só usa IA com consentimento `ai_processing` do responsável. |
| BR-AI-010 | Moderação: entrada do aluno e saída do modelo passam por filtro de segurança do provedor + lista própria (autoagressão → mensagem de apoio e bloqueio do recurso na sessão; conteúdo sexual/violento → recusa). |
| BR-AI-011 | Cache determinístico por hash(task, prompt_version, input normalizado) para tarefas sem dado pessoal (`question.validate`, explicação genérica de item): TTL 30 dias. |
| BR-AI-012 | Temperatura: 0–0,3 em correção/validação; 0,7 em geração e conversa. |
| BR-AI-013 | Falha do provedor: retry exponencial (3×, 1–8 s), depois fallback para o outro tier quando a task permitir; tutor mostra estado de erro amigável. |

## 6. Dados
`ai_calls`, `ai_prompts`, `ai_budgets`, `ai_cache` em DB-002 [AI].

## 7. Interface
```ts
export async function generate<T>(task: AiTask, input: AiInput, opts: { userId?: Uuid; schema?: ZodType<T>; stream?: boolean }): Promise<AiResult<T>>;
export async function embed(texts: string[], kind: 'document'|'query'): Promise<number[][]>;
type AiResult<T> = { data: T; model: string; prompt_version: string; usage: { input_tokens: number; output_tokens: number; cost_usd: number }; cached: boolean };
```

## 8. Fluxo
Módulo → `generate` → política (consentimento, orçamento, PII) → cache? → provedor → validação → log `ai_calls` → retorno. Jobs: produtor enfileira, worker executa, resultado volta por evento.

## 9. Erros
`ERR-UPSTREAM-AI` (502), `ERR-AI-QUOTA` (429), `ERR-AI-CONSENT` (403), `ERR-AI-MODERATION` (422).

## 10. Segurança
`GEMINI_API_KEY` só no worker e no servidor web (SEC-001). Defesa contra prompt injection: conteúdo do aluno e trechos RAG vão em blocos delimitados marcados como dados; instruções do sistema nunca são concatenadas com texto do aluno; saída nunca é executada nem usada como SQL. Logs guardam prompt e resposta por 30 dias (SEC-002), depois só métricas.

## 11. Dependências
ADR-009, SEC-001, SEC-002, INFRA-002, DB-002 [AI].

## 12. Critérios de aceitação
- Nenhum import de `@google/genai` fora de `ai/providers` (lint).
- Saída inválida não persiste resultado.
- Orçamento estourado bloqueia novas chamadas do usuário no mesmo dia.

## 13. Testes
Provedor fake determinístico (fixtures por task); testes de política (consentimento, orçamento, PII); teste de injection com conjunto de 30 ataques conhecidos (saída não segue instrução injetada).

## 14. Pendências
Valores de orçamento por plano (não há monetização na v1); escolha do modelo de moderação adicional.
