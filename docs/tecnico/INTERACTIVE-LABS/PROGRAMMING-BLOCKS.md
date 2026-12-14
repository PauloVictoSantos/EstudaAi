# LAB-002 — Programação por blocos

## 1. Objetivo
Exercícios de organizar pseudocódigo/algoritmos em blocos (drag and drop), base dos níveis 1–4 da trilha de programação.

## 2. Status atual
PROPOSTA DE ARQUITETURA com tela no DS: "Programação · Nível 1 de 8 · Entrada e saída — Ordene o pseudocódigo para mostrar um título e a soma de 8 e 5", banco de blocos, área de montagem, Dica, Não entendi, Pular, Verificar; feedback "Isso aí! O programa mostra: Soma / 13" e "Os blocos marcados em vermelho estão na posição errada. Errar não custa energia." Regra BR-LAB-005; níveis BR-LEARN-005. Imagem de referência do prompt não anexada (PEND-003).

## 3. Modalidades
| Modalidade | `activity_type` | Descrição |
|---|---|---|
| Ordenar algoritmo | `block_order` | blocos dados; aluno ordena |
| Completar algoritmo | `block_order` + `distractors` | banco tem blocos a mais que não devem ser usados |
| Indentação/aninhamento | `block_order` com `indent` | blocos com nível (dentro de `se`, `enquanto`) |
| Ordenar passos de resolução | `drag_and_drop` | genérico (DS DragAndDrop) |
| Prever saída | `multiple_choice`/`short_text` com bloco de pseudocódigo fixo | |

## 4. Modelo
```ts
type Block = { id: string; text: string; kind: 'keyword'|'io'|'assign'|'control'|'expr'; indentable?: boolean };
type BlockOrderContent = ContentBase & {
  language: 'pseudocode-pt'|'python'|'javascript';   // texto exibido nos blocos
  blocks: Block[];                                  // inclui distratores
  fixed?: { position: number; block_id: string }[]; // ex.: "início" travado
  show_output_on_success: boolean;                  // DS mostra a saída
};
type BlockOrderKey = {
  valid_orders: { order: string[]; indents?: number[] }[];  // ≥ 1 (ex.: duas atribuições independentes)
  output?: string;                                           // saída mostrada no acerto
};
type BlockOrderResponse = { order: string[]; indents?: number[] };
```
Pseudocódigo pt-BR: palavras-chave `início`, `fim`, `escreva`, `leia`, `se … então … senão … fim-se`, `enquanto … faça … fim-enquanto`, `para … de … até … faça`. Destaque de palavras-chave (DS: `kw`).

## 5. Correção (QBK-002)
1. `order` sem distratores e com todos os blocos obrigatórios; senão erro `MISSING_BLOCK`/`EXTRA_BLOCK`.
2. Igual a alguma `valid_orders` (e `indents`, se houver) → correto.
3. Senão, compara com a ordem válida de menor distância; blocos fora de posição vão em `feedback.errors[].path = block_id` (UI pinta de vermelho).
4. Nível ≥ 3: opcional `semantic_check` — traduz para Python e roda no executor com a entrada do enunciado; mesma saída → correto mesmo que a ordem não esteja listada (evita falso negativo). Assíncrono.

## 6. Regras
| ID | Regra |
|---|---|
| BR-LAB-005 | Ordem comparada com uma ou mais ordens válidas. |
| BR-LAB-014 | Mínimo 3, máximo 12 blocos; distratores ≤ 3. |
| BR-LAB-015 | Verificar habilitado só com todos os espaços preenchidos (DS). |
| BR-LAB-016 | Ao acertar, mostra a saída do programa (DS "O programa mostra"). |

## 7. UI
Componente `BlockOrder`: banco (embaralhado com seed) + trilho de montagem; arrastar (dnd-kit), tocar para adicionar, setas ↑/↓ para mover (DS: `up`/`down`), remover tocando. Bloco errado: borda vermelha + tremor (DS microinteração); `prefers-reduced-motion` sem tremor. Botão "Ajustar" volta ao estado editável mantendo a ordem.

## 8. Dependências
LAB-001, QBK-001/002, LAB-004 (semantic_check), LEARN-001.

## 9. Critérios de aceitação
- Exercício do DS (início / escreva "Soma" / escreva 8 + 5 / fim) correto só na ordem a-b-c-d; ordem c-d-a-b marca 4 blocos em vermelho.
- Duas ordens válidas cadastradas → ambas aceitas.
- Operável só com teclado.

## 10. Testes
Unit do corretor (ordens, distratores, indentação); componente (drag, teclado, toque); e2e do exercício DS.
