# QBK-002 — Corretores (grading)

## 1. Objetivo
Registro único de corretores por `activity_type`: entrada, algoritmo, saída, crédito parcial e feedback.

## 2. Status atual
PROPOSTA DE ARQUITETURA. Regras de origem DS: "Correção por disciplina" (spec etapa 1) → BR-LAB-005..009; feedback com explicação (BR-CORE-007).

## 3. Responsabilidades
Funções puras em `packages/domain/src/grading/` (sem I/O), exceto corretores assíncronos, que delegam a executor (LAB-004), IA (AI-004) ou ASR (LAB-005) e retornam o mesmo `GradeResult`.

## 4. Interface
```ts
type GradeInput<C, K, R> = { content: C; key: K; grading: GradingBase & Record<string, unknown>; response: R; locale: string };
type GradeResult = {
  score: number;              // 0..1
  is_correct: boolean;        // score >= pass_threshold (padrão 1.0; parcial: 0.7)
  feedback: { explanation_md: string; errors?: { code: string; message: string; path?: string }[]; per_part?: Record<string, boolean> };
  reveal?: unknown;           // resposta correta mostrada após erro, se o tipo permitir
  confidence?: number;        // corretores IA/ASR
};
interface Grader<C, K, R> { type: ActivityType; sync: boolean; responseSchema: ZodType<R>; grade(i: GradeInput<C, K, R>): GradeResult | Promise<GradeResult> }
export const GRADERS: Record<ActivityType, Grader<any, any, any>>;
```

## 5. Regras por tipo
| Tipo | Resposta (`response`) | Algoritmo | Parcial |
|---|---|---|---|
| multiple_choice | `{ option_ids: string[] }` | conjunto igual ao gabarito | não |
| true_false | `{ value: boolean }` | igualdade | não |
| logic_challenge | `{ option_id }` ou `{ value }` | igualdade | não |
| drag_and_drop, block_order | `{ order: string[] }` | `order` ∈ `valid_orders`; erro aponta posições divergentes da ordem válida mais próxima (Levenshtein por posição) — DS: "blocos em vermelho" | opcional: 1 − dist/n |
| fill_the_gap | `{ gaps: Record<id, string> }` | normalização §6 por lacuna; numérica se `numeric` | sim: lacunas certas / total |
| matching | `{ pairs: [l, r][] }` | conjunto de pares igual | sim: pares certos / total |
| math_problem, numeric_unit | `{ value: string, unit?: string }` | parse pt-BR (`3,5`, `7/2`) → \|v − g\| ≤ max(tol_abs, tol_rel·\|g\|); unidade convertida (LAB-008) | não; unidade errada → erro `UNIT` |
| short_text | `{ text }` | normalizado ∈ `accepted` | não |
| interactive_explanation | `{ completed: true }` | score 1, não conta para mastery | — |
| equation_balance | `{ coefficients: number[] }` | conservação de átomos e carga + coeficientes mínimos inteiros (LAB-009) | não |
| diagram_label | `{ labels: Record<region_id, string> }` | igualdade por região | sim |
| code_editor | `{ language, code }` | assíncrono: testes visíveis + ocultos no executor; `score = passados/total`, `is_correct` só com 100% (BR-LAB-003) | score sim, conclusão não |
| essay, open_response | `{ text }` | assíncrono: rubrica IA (AI-004), `confidence` < 0,6 → revisão humana | sim |
| speaking | `{ audio_path }` | assíncrono: ASR → similaridade com alvo; pronúncia separada (BR-LAB-009) | sim |
| listening | como multiple_choice/short_text | | |
| module_assessment | respostas dos itens | média ponderada; aprovado se score ≥ 0,7 (BR-LEARN-004) | sim |

## 6. Normalização de texto
| Idioma | Regra |
|---|---|
| pt-BR | trim, espaços colapsados, minúsculas; **acentos contam** em ortografia (`grading.accent_sensitive=true` padrão em Português), não contam nas demais disciplinas |
| idiomas | minúsculas, apóstrofos unificados (`’` → `'`), pontuação interna ignorada em ditado, contrações listadas em `accepted` |
| números | `.`/`,` decimal, milhar pt-BR, frações `a/b`, sinal `−` |

## 7. Feedback
Todo resultado incorreto inclui `explanation_md` da versão + feedback específico quando existir (`distractor_feedback`, erro de unidade, posições de blocos). DS: "Quase" + explicação do primeiro passo; nunca culpa o aluno.

## 8. Fluxo
Chamado no passo 3 de ARCH-004. Síncrono: retorna `GradeResult` na transação. Assíncrono: grava tentativa `pending`, publica `attempt.submitted` (EVT-001); worker chama o corretor e conclui os passos 4–8.

## 9. Validações e erros
`response` inválida para o tipo → `ERR-VALIDATION`. Executor/IA indisponível → tentativa fica `pending` com retry; após 3 falhas, `status='error'`, sem penalidade e sem gasto de energia (estorno, GAM-001).

## 10. Segurança
Corretor nunca recebe dados do usuário além da resposta. Regex do gabarito com limite de tempo (sem ReDoS): proibido regex em `accepted` na v1.

## 11. Dependências
QBK-001, ARCH-004, LAB-004, AI-004, LAB-005..009.

## 12. Critérios de aceitação
- 100% dos tipos síncronos com testes de tabela (≥ 5 casos certos, ≥ 5 errados, casos de borda de normalização).
- Corretores são determinísticos: mesma entrada → mesmo resultado (property test).

## 13. Testes
Vitest table-driven por tipo; fast-check para numéricos e ordens; contrato do `GradeResult`.

## 14. Pendências
Equivalência simbólica; limiar de parcial por disciplina (padrão 0,7) a confirmar com produto.
