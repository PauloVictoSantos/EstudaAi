# AI-004 — Correção de redação

## 1. Objetivo
Corrigir redações (tipo `essay`) por rubrica, com nota estimada por competência, justificativas e sugestões; base para Português (LAB-006).

## 2. Status atual
NÃO IMPLEMENTADO. DS: Português usa "avaliação semântica por rubrica quando há várias respostas válidas" (BR-LAB-008). Rubrica ENEM é a referência pública mais usada no Brasil.

## 3. Rubricas
Rubrica = dados (`essay_rubrics`), não código. Inicial:

| Rubrica | Competências | Escala |
|---|---|---|
| `enem_v1` | C1 norma padrão · C2 tema e tipo textual · C3 seleção e organização de argumentos · C4 coesão · C5 proposta de intervenção | 0–200 por competência, passos de 40; total 0–1000 |
| `paragrafo_v1` | tese · argumento · coesão · norma | 0–4 cada |

## 4. Pipeline
| # | Etapa |
|---|---|
| 1 | Pré-checagem local (sem IA): tamanho (ENEM 7–30 linhas ≈ 80–450 palavras), texto em branco, cópia do tema, idioma |
| 2 | Detecção de zeramento (fuga ao tema, texto insuficiente, desrespeito aos direitos humanos) → `essay.grade` com prompt específico; sinaliza, não zera sozinho |
| 3 | `essay.grade` (tier strong, temp 0,2): por competência → nota, nível, 2–4 evidências citando trechos (offsets), sugestão de melhoria |
| 4 | Consistência: 2 execuções independentes; diferença > 80 pontos numa competência → 3ª execução e mediana; `confidence` = 1 − dispersão normalizada |
| 5 | `confidence < 0,6` ou suspeita de zeramento → fila de revisão humana (reviewer) antes de liberar nota |
| 6 | Resultado: `GradeResult` (QBK-002) com `score = total/1000` |

## 5. Regras
| ID | Regra |
|---|---|
| BR-AI-003 | Nota de IA é exibida como **estimativa**, com justificativa por competência. |
| BR-AI-024 | Evidências citam trechos reais do texto (offset validado); citação inexistente invalida a saída (retry). |
| BR-AI-025 | Texto do aluno é armazenado por 2 anos ou até exclusão da conta (SEC-002); não é usado para treinar modelos. |
| BR-AI-026 | Limite: 3 redações corrigidas/dia por aluno. |
| BR-AI-027 | Reescrita: nova versão da redação gera nova correção e mostra evolução por competência. |

## 6. Dados
`essays`, `essay_versions`, `essay_grades`, `essay_rubrics` em DB-002 [AI]. Tentativa (`attempts`) aponta para `essay_versions` via `response`.

## 7. Contratos
`GET /essay/prompts`, `POST /essays`, `POST /essays/:id/versions`, `GET /essays/:id` em API-002 [AI]. Envio para correção usa `POST /attempts` (tipo `essay`, assíncrono, 202).

```ts
type EssayGrade = {
  rubric: string; total: number; confidence: number; status: 'graded'|'needs_human_review';
  competencies: { id: string; score: number; level: number; justification_md: string;
    evidences: { start: number; end: number; quote: string; issue: string }[]; suggestion_md: string }[];
  flags: ('off_topic'|'too_short'|'human_rights'|'copied_prompt')[];
};
```

## 8. Erros
`ERR-ESSAY-TOO-SHORT` (422), `ERR-AI-QUOTA`, `ERR-UPSTREAM-AI`.

## 9. Segurança
Sem PII no prompt (BR-AI-008). Moderação de conteúdo (BR-AI-010) com tratamento acolhedor para temas sensíveis.

## 10. Dependências
AI-001, QBK-002, LAB-006, SEC-002.

## 11. Critérios de aceitação
- Em conjunto de 100 redações com nota humana (corpus a licenciar), erro absoluto médio ≤ 80 no total e ≤ 40 por competência.
- 0 evidências com trecho inexistente.

## 12. Testes
Golden set; testes de consistência (mesmo texto 5× → desvio ≤ 40); provedor fake para fluxo assíncrono.

## 13. Pendências
Corpus de redações corrigidas com licença; tela de redação (não existe no DS).
