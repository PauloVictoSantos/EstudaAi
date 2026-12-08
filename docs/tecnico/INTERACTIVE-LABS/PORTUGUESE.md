# LAB-006 — Laboratório de português

## 1. Objetivo
Exercícios de lacunas, resposta digitada, interpretação textual, gramática, ortografia, organização de frases, produção textual e redação.

## 2. Status atual
PROPOSTA DE ARQUITETURA. DS: regra "objetiva quando há uma resposta; avaliação semântica por rubrica quando há várias respostas válidas, nunca comparação literal" (BR-LAB-008). Sem trilha nem telas de Português (PEND-002).

## 3. Tipos
| Competência | Tipo | Correção |
|---|---|---|
| Preencher lacunas | `fill_the_gap` (banco ou digitação) | normalizada, **acento conta** (QBK-002 §6) |
| Digitar respostas | `short_text` | lista `accepted`; ou `open_response` se aberta |
| Interpretação textual | `reading_passage` (texto-base) + itens `multiple_choice`/`open_response` vinculados | objetiva / rubrica |
| Gramática | `multiple_choice`, `fill_the_gap`, `text_highlight` (marcar no texto a classe/função pedida) | por intervalo de caracteres |
| Ortografia | `fill_the_gap`, `spelling_dictation` (áudio + digitação) | exata com acento |
| Organização de frases | `drag_and_drop` de palavras/orações (várias ordens válidas) | `valid_orders` |
| Produção textual | `open_response` (frase/parágrafo com objetivo) | rubrica IA (AI-004 `paragrafo_v1`) |
| Redação | `essay` | AI-004 (`enem_v1`) |
Novos tipos (`reading_passage`, `text_highlight`, `spelling_dictation`) entram em QBK-001 §4.

## 4. Modelos novos
```ts
type ReadingPassage = { id: Uuid; title: string; text_md: string; source: { author?: string; work?: string; license: string }; word_count: number };
// atividades vinculadas referenciam passage_id em content; UI mostra texto e itens lado a lado (desktop) ou em abas (mobile)

type TextHighlightContent = ContentBase & { text: string; instruction_md: string; max_selections: number };
type TextHighlightKey = { spans: { start: number; end: number }[]; tolerance_chars: number /* padrão 1 */ };
type TextHighlightResponse = { spans: { start: number; end: number }[] };
// correção: F1 entre spans do aluno e gabarito (sobreposição ≥ 80% conta); is_correct se F1 = 1
```

## 5. Rubrica semântica (`open_response`)
Gabarito = `{ expected_ideas: string[]; must_include?: string[]; must_avoid?: string[]; max_words: number }`. IA (AI-001, tier fast, temp 0) devolve por ideia `{ present: boolean; evidence }`; score = ideias presentes / total; `must_avoid` presente → zera o critério. `confidence < 0,6` → aceita como correta com marcação para revisão editorial (não penaliza o aluno por incerteza da IA).

## 6. Regras
| ID | Regra |
|---|---|
| BR-LAB-008 | Várias respostas válidas → rubrica semântica, nunca comparação literal. |
| BR-LAB-030 | Em ortografia e acentuação, acento e hífen contam; em outras competências, erro de acento não reprova mas gera aviso. |
| BR-LAB-031 | Textos-base com fonte e licença; obras protegidas só em trechos curtos com citação (direito de citação). |
| BR-LAB-032 | Variante: português brasileiro; variantes de outros países aceitas quando cadastradas. |

## 7. Dados
`reading_passages` em DB-002 [LAB-SUBJ]; resto em `activities`.

## 8. Dependências
LAB-001, QBK-001/002, AI-001, AI-004, LAB-002 (drag and drop).

## 9. Critérios de aceitação
- `fill_the_gap` "exceção" ≠ "excessão" e ≠ "excecao" (ortografia); = "Exceção" (maiúscula ignorada).
- `text_highlight` com seleção sobrando 1 caractere aceita.
- `open_response` com todas as ideias e palavra proibida → critério zerado.

## 10. Testes
Tabela de normalização pt-BR (≥ 50 casos); golden set de rubrica semântica (100 respostas anotadas, concordância ≥ 85%).

## 11. Pendências
Corpus de textos-base licenciados; telas.
