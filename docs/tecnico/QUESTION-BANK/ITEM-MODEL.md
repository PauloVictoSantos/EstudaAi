# QBK-001 — Modelo de itens e atividades

## 1. Objetivo
Definir os tipos de atividade, o schema de `content`/`answer_key`/`grading` por tipo, versionamento, metadados e o ciclo editorial.

## 2. Status atual
PROPOSTA DE ARQUITETURA. O DS define 8 componentes de aprendizagem (MultipleChoice, TrueFalse, DragAndDrop, FillTheGap, Matching, MathProblem, LogicChallenge, InteractiveExplanation) e o modelo de atividade da spec etapa 1 (`id, disciplina, assunto, habilidade, tipo, dificuldade 1–5, criterios, pontuacao, tempo_estimado_s, versao`). Tabelas base em DB-002 §4.5.

## 3. Responsabilidades
Cadastro e versionamento de atividades; validação estrutural por tipo; separação público × gabarito; ciclo editorial; metadados para seleção (QBK-003) e mastery (LEARN-001).

## 4. Tipos de atividade (enum fechado `activity_type`)
| Tipo | Componente DS | Correção (QBK-002) | Sinc. | Origem |
|---|---|---|---|---|
| `multiple_choice` | MultipleChoice (2–5 opções, teclas A–E) | exata | ✔ | DS |
| `true_false` | TrueFalse | exata | ✔ | DS |
| `drag_and_drop` | DragAndDrop (ordenar passos) | ordem ∈ ordens válidas | ✔ | DS |
| `fill_the_gap` | FillTheGap (banco de peças ou digitação) | por lacuna, normalizada | ✔ | DS |
| `matching` | Matching | pares | ✔ | DS |
| `math_problem` | MathProblem | numérica c/ tolerância ou expressão equivalente | ✔ | DS |
| `logic_challenge` | LogicChallenge | exata | ✔ | DS |
| `interactive_explanation` | InteractiveExplanation | não avaliada (conclusão) | ✔ | DS |
| `short_text` | input de texto | normalização + variações aceitas | ✔ | PA |
| `block_order` | Programação por blocos | ordem ∈ ordens válidas (BR-LAB-005) | ✔ | DS |
| `code_editor` | Editor/Lab de código | testes no executor (LAB-004) | assíncrono | DS |
| `essay` | — | rubrica IA (AI-004) | assíncrono | PA |
| `open_response` | — | rubrica semântica (BR-LAB-008) | assíncrono | PA |
| `speaking` | — | ASR + pronúncia (LAB-005) | assíncrono | PA |
| `listening` | — | escolha/texto sobre áudio | ✔ | PA |
| `diagram_label` | — | região correta (LAB-007) | ✔ | PA |
| `numeric_unit` | — | valor ± tol + unidade (BR-LAB-006) | ✔ | PA |
| `equation_balance` | — | conservação de átomos (BR-LAB-007) | ✔ | PA |
| `module_assessment` | Avaliação do módulo | composta: média ponderada dos itens | ✔ | DS |

Tipos acrescentados na Parte 8 (schemas nos docs de cada lab): `vocab_card`, `conversation` (LAB-005); `reading_passage_item`, `text_highlight`, `spelling_dictation` (LAB-006); `diagram_hotspot`, `categorize`, `punnett_square`, `food_web`, `data_interpretation` (LAB-007); `formula_input`, `multi_step`, `graph_read`, `graph_plot`, `vector_draw`, `simulation` (LAB-008); `periodic_select`, `structure_build`, `formula_from_structure`, `reaction_complete` (LAB-009). Equivalência simbólica resolvida em LAB-008 §4.

Tipos de labs entram nesta tabela; novo tipo exige: schema Zod, corretor, componente, testes (§13).

## 5. Estrutura de uma versão
Colunas em DB-002 §4.5. JSON por tipo (`packages/contracts/src/activities/<tipo>.ts`):

```ts
// comum a todos
type ContentBase = {
  prompt_md: string;               // enunciado (Markdown + KaTeX)
  media?: { kind: 'image'|'audio'|'video'; storage_path: string; alt: string }[];
  hints?: string[];                // dica opcional (DS: "Ver dica"), em ordem
  explanation_md: string;          // BR-CORE-007: explicação do raciocínio
};
type GradingBase = { mode: 'exact'|'normalized'|'numeric'|'order'|'pairs'|'tests'|'rubric'|'speech'|'region'|'chem_balance'|'none'; partial_credit: boolean };

// exemplos
type MultipleChoiceContent = ContentBase & { options: { id: string; text_md: string }[]; shuffle: boolean };
type MultipleChoiceKey = { correct_option_ids: string[]; distractor_feedback?: Record<string, string> };

type FillTheGapContent = ContentBase & { template_md: string /* "3(x + 2) = 3x + {{g1}}" */; bank?: string[] };
type FillTheGapKey = { gaps: Record<string, { accepted: string[]; numeric?: { value: number; tol: number } }> };

type DragAndDropContent = ContentBase & { items: { id: string; text_md: string }[]; fixed?: { position: number; id: string }[] };
type OrderKey = { valid_orders: string[][] };     // usado por drag_and_drop e block_order

type MatchingContent = ContentBase & { left: { id: string; text_md: string }[]; right: { id: string; text_md: string }[] };
type MatchingKey = { pairs: [string, string][] };

type MathProblemKey = { value?: number; tol_abs?: number; tol_rel?: number; expression?: string /* equivalência simbólica */ };
```
`code_editor`: `content.starter_code`, `content.languages`, `content.limits`, `content.visible_tests`; `answer_key.hidden_tests`, `answer_key.reference_solution` (formato DS spec etapa 1; detalhe LAB-003/004).

### Chaves sensíveis
Nunca enviadas ao aluno: todo `answer_key`; em `content`, só `hidden_tests` e `reference_solution` se algum tipo as puser lá (proibido por lint de schema). A view `activity_versions_public` (DB-003) expõe `content` sem `answer_key`.

## 6. Metadados
| Campo | Uso |
|---|---|
| `subject_id` | taxonomia (ADR-015) |
| `activity_skills[]` (peso 0–1) | mastery e seleção (BR-LEARN-001) |
| `difficulty` 1–5 (autor) | semente do Elo (LEARN-001) |
| `estimated_seconds` | plano de sessão; `min_plausible_ms` deriva dele (BR-CORE-006) |
| `tags[]` | assunto, BNCC/ENEM, contexto (§DB [QBK]) |
| `bloom_level` | lembrar…criar (opcional) |
| `origin` | human / ai / imported |
| `language` | pt-BR padrão; idiomas usam o idioma-alvo |

## 7. Versionamento (BR-CORE-004)
- `activity_versions` é imutável. Editar = nova versão; `activities.current_version_id` aponta para a publicada.
- Mudança **de gabarito** em versão publicada exige nova versão + job opcional de regrade auditado (BR-CORE-005).
- Tentativa com versão ≠ atual: aceita se a versão anterior foi substituída há < 24 h (`ERR-ACTIVITY-VERSION-MISMATCH` depois disso).

## 8. Ciclo editorial
```mermaid
stateDiagram-v2
  [*] --> draft
  draft --> in_review: editor envia
  in_review --> draft: reviewer devolve
  in_review --> published: reviewer aprova (validações §10 OK)
  published --> archived: reviewer/admin
  published --> in_review: nova versão
```
Questões de IA (AI-003) entram em `draft` com `origin='ai'` e só publicam com reviewer humano (BR-AI-001). Todo publish grava `audit_log`.

## 9. Fluxos
- **Criar**: editor → `POST /admin/activities` (API-002 [QBK]) → validação Zod do tipo → `draft`.
- **Publicar**: reviewer → `POST /admin/activities/:id/publish` → validações §10 → `published`, `current_version_id` atualizado, evento `activity.published`.
- **Consumir**: aluno recebe `ActivityPublic` (API-002 §6) via aula, sessão de prática ou revisão.

## 10. Validações de publicação
| Regra | Erro |
|---|---|
| schema Zod do tipo válido | ERR-ACTIVITY-SCHEMA |
| ≥ 1 habilidade ativa (BR-LEARN-001) | ERR-ACTIVITY-NO-SKILL |
| `explanation_md` não vazio (BR-CORE-007) | ERR-ACTIVITY-NO-EXPLANATION |
| gabarito consistente (ex.: opção correta existe; ordens válidas usam todos os itens) | ERR-ACTIVITY-KEY-INVALID |
| mídia existe no Storage e tem `alt` | ERR-ACTIVITY-MEDIA |
| `code_editor`: solução de referência passa em todos os testes (LAB-004) | ERR-ACTIVITY-REFERENCE-FAILS |
| quase-duplicata (trigram ≥ 0,9 no `prompt_md` da mesma habilidade) | aviso, não bloqueia |

## 11. Segurança
Gabarito só via service role. Upload de mídia com URL assinada, tipo MIME e tamanho validados. Markdown renderizado com sanitização (sem HTML bruto).

## 12. Dependências
DB-002 §4.5 + [QBK], DB-003, QBK-002, LEARN-001, AI-003.

## 13. Critérios de aceitação
- Cada tipo §4 com Sinc. ✔ tem schema Zod, fixture válida/inválida e componente renderizável.
- Nenhuma resposta da API ao aluno contém `answer_key` (teste de snapshot por tipo).
- Editar atividade publicada cria versão nova e mantém tentativas antigas ligadas à versão antiga.

## 14. Testes
Unit: schemas Zod por tipo; validações §10. Integração: publish com e sem habilidade; RLS de gabarito.

## 15. Pendências
Equivalência simbólica em `math_problem` (biblioteca a escolher: mathjs/nerdamer) — decidir em LAB-008; componentes de UI dos tipos PA (não estão no DS).
