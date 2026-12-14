# AI-003 — Geração e validação de questões

## 1. Objetivo
Gerar rascunhos de atividades por habilidade/dificuldade e validá-los automaticamente antes da revisão humana.

## 2. Status atual
NÃO IMPLEMENTADO. Ciclo editorial e validações de publicação em QBK-001 §8/§10. Regra BR-AI-001.

## 3. Responsabilidades
Produzir `ActivityDraft` válidos (QBK-001), anotar confiança e problemas; nunca publicar.

## 4. Pipeline
| # | Etapa | Como |
|---|---|---|
| 1 | Pedido | editor escolhe habilidade(s), tipo, dificuldade, quantidade (≤ 20), estilo (contexto ENEM, cotidiano…) |
| 2 | Contexto | RAG (AI-002) da aula da habilidade + 5 itens publicados da mesma habilidade como exemplos de estilo |
| 3 | Geração | `question.generate` (tier strong, temp 0,7), saída `ActivityDraft[]` com `explanation_md` e `hints` |
| 4 | Validação estrutural | Zod do tipo + validações QBK-001 §10 |
| 5 | Verificação de resposta | **independente**: `question.validate` resolve o item sem ver o gabarito; diverge → `key_mismatch` |
| 6 | Verificação computável | matemática/física/química: avaliador numérico/simbólico; código: solução de referência roda no executor (LAB-004) |
| 7 | Qualidade | checagens: distratores plausíveis e distintos; uma só resposta correta; enunciado ≤ 120 palavras (salvo leitura); linguagem adequada à faixa; sem viés/estereótipo; não duplica (trigram ≥ 0,9) |
| 8 | Triagem | score 0–1; < 0,6 descartado automaticamente; restante → `draft` com `origin='ai'` e `ValidationReport` anexado |
| 9 | Revisão humana | reviewer aprova/edita/descarta (BR-AI-001) |
| 10 | Calibração | após publicar, `activity_stats` ajusta β (LEARN-001); itens fora de [5%, 98%] voltam à revisão (BR-QBK-004) |

```ts
type ValidationReport = {
  score: number;
  checks: { id: 'schema'|'key_independent'|'computable'|'distractors'|'single_answer'|'length'|'language'|'bias'|'duplicate'; ok: boolean; note?: string }[];
  solver_answer?: unknown; model_generator: string; model_validator: string; prompt_versions: Record<string, string>;
};
```

## 5. Regras
| ID | Regra |
|---|---|
| BR-AI-001 | Questão de IA só é publicada após validação automática + revisão humana. |
| BR-AI-020 | Validador usa modelo ou prompt diferente do gerador e não vê o gabarito. |
| BR-AI-021 | Item gerado guarda `origin='ai'` e o `ValidationReport` para auditoria permanente. |
| BR-AI-022 | Geração limitada a 200 itens/dia por editor. |
| BR-AI-023 | Conteúdo protegido (questões reais de vestibular/ENEM) não é copiado; o prompt proíbe reprodução literal e o checador de duplicata compara com corpus de referência quando existir. |

## 6. Dados
`ai_generation_jobs`, `ai_generation_items` em DB-002 [AI].

## 7. Contratos
`POST /admin/ai/generate`, `GET /admin/ai/generate/:job_id`, `POST /admin/ai/generate/:job_id/items/:item_id/accept|discard` em API-002 [AI].

## 8. Erros
`ERR-AI-QUOTA`, `ERR-UPSTREAM-AI`, `ERR-VALIDATION` (pedido inválido), `ERR-FORBIDDEN` (não editor).

## 9. Segurança
Somente `editor`/`reviewer`. Nenhum dado de aluno entra no prompt de geração.

## 10. Dependências
AI-001, AI-002, QBK-001, QBK-002, LAB-004, LEARN-001.

## 11. Critérios de aceitação
- Em lote de 100 itens gerados para habilidades de matemática, ≥ 95% dos aprovados pelo pipeline têm gabarito correto na revisão humana.
- Item com gabarito propositalmente errado (fixture) é marcado `key_mismatch`.

## 12. Testes
Fixtures de itens com defeitos conhecidos (1 por check); provedor fake; teste de que item de IA nunca chega a `published` sem `published_by` humano.

## 13. Pendências
Corpus de referência para BR-AI-023; avaliador simbólico (LAB-008).
