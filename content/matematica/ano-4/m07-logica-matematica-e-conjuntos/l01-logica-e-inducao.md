---
id: mat-4-07-01
titulo: Lógica e indução
objetivos:
  - Usar conectivos, tabelas-verdade, negação de proposições com quantificadores
    e demonstrar fórmulas por indução matemática (base + passo indutivo).
habilidades:
  - mat.log.proposicoes
minutos: 25
status: publicado
fonte: docs/curriculo/completo-matematica.json (les_mat_099 v2)
revisado_em: 2026-12-14
---

## Objetivo

- Usar conectivos, tabelas-verdade, negação de proposições com quantificadores e demonstrar fórmulas por indução matemática (base + passo indutivo).

## Por que isso importa

Programadores escrevem condições como 'se logado E pagante'. Matemáticos provam que uma fórmula vale para infinitos números. As duas tarefas usam lógica: conectivos para combinar frases e indução para provar padrões.

## Conhecimentos prévios

- Vetores e transformações lineares (les_mat_098)
- Sequências e somas

## Explicação

Proposição é uma frase que é verdadeira (V) ou falsa (F). Conectivos: negação (¬p), conjunção (p ∧ q, 'e'), disjunção (p ∨ q, 'ou'), condicional (p → q) e bicondicional (p ↔ q).

p ∧ q só é V se ambas forem V. p ∨ q só é F se ambas forem F. p → q só é F quando p é V e q é F.

Negações: ¬(p ∧ q) = ¬p ∨ ¬q e ¬(p ∨ q) = ¬p ∧ ¬q (leis de De Morgan). ¬(p → q) = p ∧ ¬q.

Quantificadores: a negação de 'todo x tem P' é 'existe x sem P'; a negação de 'existe x com P' é 'nenhum x tem P'.

Indução: para provar P(n) para todo n ≥ 1, mostre a base P(1) e o passo: se P(k) vale, então P(k + 1) vale. Como dominós, a primeira peça cai e cada uma derruba a seguinte.

Erros comuns: negar 'todos' com 'nenhum', achar que p → q falso quando p é falso e esquecer a base da indução. Sem a base, o passo sozinho não prova nada.

## Na prática

- ¬(chove ∧ faz frio) = não chove ∨ não faz frio
- 1 + 2 + ... + n = n(n + 1)/2

## Comparações

- ∧ × ∨.
- Todo × existe.
- Base × passo indutivo.

## Exemplos resolvidos

### Prove por indução que 1 + 3 + ... + (2n − 1) = n².

1. Base: n = 1 dá 1 = 1².
2. Hipótese: vale para k: soma = k².
3. Some o próximo ímpar: k² + (2k + 1).
4. k² + 2k + 1 = (k + 1)².
5. Vale para k + 1; logo, para todo n.

## Prática guiada

Negue: 'Todo aluno passou'.

- Pista 1: 'todo' vira 'existe'.
- Pista 2: 'passou' vira 'não passou'.
- Pista 3: junte.

**Resposta:** Existe aluno que não passou

## Onde se usa

- Programação
- Circuitos digitais
- Provas matemáticas

## Erros comuns

- Negar todo com nenhum.
- p → q com p falso.
- Esquecer a base.
- Confundir ∧ e ∨.

## Resumo

- ∧: ambas V.
- ∨: ao menos uma V.
- De Morgan troca ∧ e ∨.
- Indução: base + passo.

## Referências

- BNCC, EM13MAT315 (lógica)
