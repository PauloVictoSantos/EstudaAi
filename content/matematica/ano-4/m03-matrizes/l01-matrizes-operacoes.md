---
id: mat-4-03-01
titulo: "Matrizes: operações"
objetivos:
  - Identificar ordem e elementos de uma matriz, somar, multiplicar por escalar,
    multiplicar matrizes compatíveis e calcular a transposta.
habilidades:
  - mat.lin.matrizes
minutos: 25
status: publicado
fonte: docs/curriculo/completo-matematica.json (les_mat_087 v2)
revisado_em: 2026-12-14
---

## Objetivo

- Identificar ordem e elementos de uma matriz, somar, multiplicar por escalar, multiplicar matrizes compatíveis e calcular a transposta.

## Por que isso importa

Planilhas, imagens digitais e tabelas de notas são organizadas em linhas e colunas. Matrizes são essas tabelas de números, e suas operações permitem, por exemplo, somar vendas de duas lojas ou girar uma imagem no computador.

## Conhecimentos prévios

- Circunferência (les_mat_086)
- Operações com inteiros

## Explicação

Uma matriz m × n tem m linhas e n colunas. O elemento aᵢⱼ fica na linha i e na coluna j.

Soma e subtração: só entre matrizes de mesma ordem, somando elemento a elemento.

Multiplicação por escalar: multiplica cada elemento pelo número.

Produto A · B só existe se o número de colunas de A for igual ao de linhas de B. O resultado tem as linhas de A e as colunas de B. Cada elemento é a soma dos produtos da linha de A pela coluna de B.

A transposta Aᵗ troca linhas por colunas. O produto de matrizes não é comutativo: em geral, A · B ≠ B · A.

Erros comuns: multiplicar elemento a elemento achando que é o produto de matrizes, trocar linha e coluna no índice e tentar multiplicar matrizes incompatíveis.

## Na prática

- Ordem 2 × 3: 2 linhas, 3 colunas
- Transposta de 2 × 3 é 3 × 2

## Comparações

- Soma (mesma ordem) × produto (colunas = linhas).
- Elemento a elemento × linha por coluna.
- A × Aᵗ.

## Exemplos resolvidos

### Calcule o elemento c₁₁ de A · B, com A = [[1, 2], [3, 4]] e B = [[5, 6], [7, 8]].

1. Linha 1 de A: (1, 2).
2. Coluna 1 de B: (5, 7).
3. 1 · 5 + 2 · 7.
4. 5 + 14.
5. c₁₁ = 19.

## Prática guiada

Qual a ordem do produto de uma matriz 2 × 3 por uma 3 × 4?

- Pista 1: 3 colunas = 3 linhas: existe.
- Pista 2: linhas de A: 2.
- Pista 3: colunas de B: 4.

**Resposta:** 2 × 4

## Onde se usa

- Planilhas
- Computação gráfica
- Criptografia

## Erros comuns

- Produto elemento a elemento.
- Trocar i e j.
- Multiplicar incompatíveis.
- Achar A · B = B · A.

## Resumo

- m × n: linhas × colunas.
- Soma: mesma ordem.
- Produto: colunas de A = linhas de B.
- Aᵗ troca linhas e colunas.

## Referências

- BNCC, EM13MAT315 (matrizes)
