# LAB-003 — Editor de código e terminal

## 1. Objetivo
Exercícios `code_editor`: editar, executar testes visíveis, enviar para testes ocultos, ver saída/erros num terminal, em mobile e desktop.

## 2. Status atual
PROPOSTA DE ARQUITETURA com telas no DS: "Editor de código · mobile" (abas Enunciado, Código, Testes, Terminal; teclado auxiliar `( ) : " = + * _`; seletor de linguagem; Executar/Enviar) e "Laboratório de código" desktop (enunciado, testes visíveis, critérios, editor redimensionável, Formatar, Restaurar, tema claro/escuro, Ctrl/⌘+Enter executa, terminal com status). Ambos mostram "PRÉVIA · executor não conectado" (BR-LAB-001). Starters do DS em Python, JavaScript, TypeScript, C, C++, Java. Spec etapa 1: `POST /code/run`, `POST /code/submit`, `GET /code/jobs/:id`; status `compiled`, `executed`, `passed`, `submitted`.

## 3. Responsabilidades
UI do editor e terminal, rascunho local, chamadas de execução; correção e execução ficam em LAB-004.

## 4. Modelo da atividade (QBK-001)
```ts
type CodeLanguage = 'python'|'javascript'|'typescript'|'c'|'cpp'|'java';
type CodeEditorContent = ContentBase & {
  languages: CodeLanguage[];                       // permitidas
  starter_code: Partial<Record<CodeLanguage, string>>;
  io_spec_md: string;                              // "Entrada: um inteiro… Saída: 2 × n"
  limits: { time_ms: number; memory_mb: number; output_kb: number };   // padrão 1000 / 128 / 64 (DS)
  visible_tests: { id: string; input: string; expected: string }[];
  hidden_tests_count: number;                      // só o número aparece (DS: "+ 2 testes ocultos")
  criteria_md: string[];                           // DS: "Saída exata (espaço final ignorado)"…
  comparison: 'exact'|'exact_ignore_trailing_ws'|'tokens'|'float_tol';
  float_tol?: number;
};
type CodeEditorKey = { hidden_tests: { id: string; input: string; expected: string; note?: string }[]; reference_solution: { language: CodeLanguage; code: string } };
type CodeEditorResponse = { language: CodeLanguage; code: string };   // ≤ 64 KB (BR-LAB-002)
```

## 5. Editor
| Item | Definição |
|---|---|
| Biblioteca | CodeMirror 6 (ADR-010): `@codemirror/lang-{python,javascript,cpp,java}`; TypeScript via lang-javascript (`typescript: true`) |
| Recursos | destaque de sintaxe, numeração com linha de erro em destaque (DS), autocompletar básico por linguagem, indentação automática após `:`/`{`, Tab = 4 espaços, Formatar (trim + tabs → espaços), Restaurar starter, tema claro/escuro, redimensionar (desktop) |
| Lint local | análise leve no cliente (parênteses/aspas, DS "falta fechar n parêntese(s)"); só aviso, sem efeito em correção |
| Mobile | abas Enunciado/Código/Testes/Terminal; teclado auxiliar com símbolos; área de toque ≥ 44 px |
| Atalhos | Ctrl/⌘+Enter = Executar; Ctrl/⌘+Shift+Enter = Enviar |
| Rascunho | autosave local (IndexedDB) por atividade+linguagem a cada 2 s; restaurado ao reabrir |
| Acessibilidade | CodeMirror com leitor de tela; anúncio do resultado via `aria-live` |

## 6. Terminal
Somente leitura (não é shell interativo na v1). Mostra por teste: entrada, saída obtida, esperado (só visíveis), ✓/✗, tempo, memória; faixa de status `COMPILADO · EXECUTADO · TESTES VISÍVEIS n/m · ENVIADO/NÃO ENVIADO` (DS). Erros: compilação (com linha), execução (exceção e linha), `Tempo excedido (1 s)`, memória, saída truncada.

| Status (DS) | Significado |
|---|---|
| compiled | compilou/passou na análise sintática; não diz nada sobre estar certo |
| executed | rodou sem erro nem estouro de limite |
| passed | todos os testes **visíveis** passaram |
| submitted | enviado e avaliado com ocultos; só aqui conta como concluída (BR-LAB-003) |

Entrada interativa (`input()` com digitação ao vivo): fora da v1; a entrada vem dos testes ou de um campo "Entrada personalizada" (executa só com essa entrada, sem avaliação).

## 7. Fluxos
- **Executar** → `POST /code/run` (visíveis ou entrada personalizada) → 202 `job_id` → SSE/polling → terminal. Não cria tentativa, não dá XP, não gasta energia.
- **Enviar** → `POST /code/submit` → cria tentativa `pending` (ARCH-004) → executor roda visíveis + ocultos → passos 4–8 → resultado com `RewardsDelta`/`AchievementDelta`.
- **Sem executor** (flag `code_runner_enabled=false` ou 503): faixa "PRÉVIA", Enviar desativado (BR-LAB-001).

## 8. Regras
| ID | Regra |
|---|---|
| BR-LAB-001..004 | Prévia sem executor; código ≤ 64 KB; conclusão só em `submitted`; ocultos só passou/falhou. |
| BR-LAB-017 | `run`: máx. 10/min e 200/dia por aluno; `submit`: máx. 20/dia por atividade. |
| BR-LAB-018 | Conclusão vale em qualquer linguagem permitida; métricas de conquista contam a atividade uma vez. |
| BR-LAB-019 | Após 3 envios reprovados, "Não entendi" abre o tutor com o último resultado (sem testes ocultos). |

## 9. Dependências
LAB-001, LAB-004, QBK-001/002, AI-002, GAM-002 (Programador, Algoritmista).

## 10. Critérios de aceitação
- Exercício DS "Dobro de um número" roda nas 6 linguagens com os starters do DS e passa 3/3 visíveis + 2 ocultos com a solução correta.
- Executar não altera XP/energia; Enviar com 5/5 conclui e concede XP 1×.
- Rascunho sobrevive a recarregar a página.

## 11. Testes
Componente do editor (atalhos, teclado auxiliar); e2e com executor fake (sucesso, erro de compilação, timeout, ocultos falhando); a11y.

## 12. Pendências
Terminal interativo (stdin ao vivo); projetos multiarquivo; depurador.
