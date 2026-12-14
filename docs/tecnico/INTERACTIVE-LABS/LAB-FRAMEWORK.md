# LAB-001 — Framework comum de laboratórios

## 1. Objetivo
Contrato único que todo laboratório (programação, idiomas, português, biologia, física, química) implementa: tipos de atividade, componente de UI, corretor, telemetria e estados.

## 2. Status atual
PROPOSTA DE ARQUITETURA. DS só especifica labs de programação (Blocos, Editor mobile, Lab desktop) e a regra de correção por disciplina (spec etapa 1). Os labs reutilizam o pipeline de tentativas (ARCH-004) e o modelo de atividade (QBK-001).

## 3. Princípio
Um lab **não** cria pipeline próprio: é um conjunto de `activity_type` + componente + corretor registrado em `GRADERS` (QBK-002). Execução pesada (código, áudio, IA) é assíncrona via job.

## 4. Contrato de um laboratório
| Peça | Onde | Obrigatório |
|---|---|---|
| Tipos (`activity_type`) e schemas `content`/`answer_key`/`response` | `packages/contracts/src/activities/<tipo>.ts` + QBK-001 §4 | ✔ |
| Corretor | `packages/domain/src/grading/<tipo>.ts` (QBK-002) | ✔ |
| Componente de resposta | `apps/web/components/labs/<lab>/<Tipo>.tsx` com props `LabComponentProps` | ✔ |
| Feedback visual | usa barra de feedback do DS (verde "Isso aí!", vermelho "Quase", explicação) | ✔ |
| Acessibilidade | teclado completo, alternativa a drag and drop, `aria-live` no resultado | ✔ |
| Telemetria | eventos `lab.interaction` (DB-004) | ✔ |
| Serviço assíncrono | executor (LAB-004), ASR (LAB-005), IA (AI-004) | se aplicável |
| Métricas de conquista | contadores em `user_counters` (GAM-002 §8) | se aplicável |

```ts
type LabComponentProps<C, R> = {
  activity: ActivityPublic & { content: C };
  state: 'idle'|'answering'|'checking'|'correct'|'incorrect'|'pending'|'error';
  onChange(r: R): void;            // resposta parcial (habilita "Verificar")
  onSubmit(r: R): void;            // chama POST /attempts
  feedback?: GradeResult['feedback'];
  reveal?: unknown;
  hintsUsed: number; onHint(): void;
  reducedMotion: boolean;
};
```

## 5. Estados de UI (todos os labs)
| Estado | UI |
|---|---|
| idle | enunciado + área de resposta; "Verificar" desabilitado até haver resposta (DS) |
| answering | resposta parcial |
| checking | botão em carregamento; corretor síncrono |
| pending | corretor assíncrono: progresso ("Executando testes…", "Analisando áudio…") |
| correct / incorrect | faixa inferior do DS com explicação; "Continuar" / "Tentar de novo" |
| error | falha do serviço: mensagem amigável, sem custo (BR-GAM-022), "Tentar de novo" |
Ações comuns do DS: Dica, Não entendi (abre tutor, AI-002), Pular (não conta como erro; item vai ao fim, BR-QBK-002).

## 6. Regras
| ID | Regra |
|---|---|
| BR-LAB-010 | Todo lab corrige no servidor; o cliente só pode fazer pré-validação (sintaxe, formato) sem efeito em XP. |
| BR-LAB-011 | Interações de arrastar têm alternativa por teclado/toque (selecionar e escolher posição) — DS. |
| BR-LAB-012 | Mídia de labs (áudio, imagens, diagramas) no Storage com URL assinada de 1 h e texto alternativo. |
| BR-LAB-013 | Lab assíncrono responde 202 e o cliente acompanha por SSE (`/api/v1/events/stream`) com fallback de polling a cada 1 s. |

## 7. Matriz de labs
| Lab | Doc | Tipos | Serviço |
|---|---|---|---|
| Programação por blocos | LAB-002 | block_order, drag_and_drop | — |
| Editor e terminal | LAB-003 | code_editor | executor (LAB-004) |
| Idiomas | LAB-005 | listening, speaking, short_text, fill_the_gap, matching, conversation | ASR, TTS, IA |
| Português | LAB-006 | fill_the_gap, short_text, drag_and_drop, open_response, essay | IA |
| Biologia | LAB-007 | diagram_label, matching, multiple_choice | — |
| Física | LAB-008 | numeric_unit, math_problem, simulação | — |
| Química | LAB-009 | equation_balance, numeric_unit, estrutura | — |

## 8. Dados e contratos
Sem tabelas próprias além de LAB-004 e LAB-005; usa `activities`, `attempts`. Rotas específicas em API-002 [LAB].

## 9. Dependências
QBK-001, QBK-002, ARCH-004, GAM-002, DS (componentes de aprendizagem).

## 10. Critérios de aceitação
- Novo tipo só entra com as 6 peças obrigatórias §4 (checklist de PR).
- axe sem violações nos componentes; navegação completa por teclado.

## 11. Testes
Testes de componente (Testing Library) por estado §5; e2e por lab com corretor fake.
