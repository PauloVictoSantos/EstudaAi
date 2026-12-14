---
id: mat-3-08-02
titulo: Probabilidade condicional
objetivos:
  - Calcular P(A | B) em tabelas, árvores e problemas de teste diagnóstico,
    reconhecendo quando a informação dada reduz o espaço amostral.
habilidades:
  - mat.prob.condicional
minutos: 25
status: publicado
fonte: docs/curriculo/completo-matematica.json (les_mat_077 v2)
revisado_em: 2026-12-14
---

## Objetivo

- Calcular P(A | B) em tabelas, árvores e problemas de teste diagnóstico, reconhecendo quando a informação dada reduz o espaço amostral.

## Por que isso importa

Um exame dá positivo. Qual a chance de a pessoa estar doente? A resposta surpreende: depende muito de quão rara é a doença. A probabilidade condicional ensina a atualizar chances quando chega uma informação nova.

## Conhecimentos prévios

- Probabilidade com eventos (les_mat_076)
- Frações e porcentagem

## Explicação

P(A | B) lê-se 'probabilidade de A dado B': a chance de A sabendo que B aconteceu. A informação reduz o espaço amostral para os casos de B.

Fórmula: P(A | B) = P(A ∩ B) ÷ P(B). Em tabelas, basta dividir a célula de A e B pelo total da linha ou coluna de B.

Em árvores, multiplique ao longo dos ramos para obter interseções e some os ramos que levam a B para obter P(B).

Testes diagnósticos: mesmo com exame bom, se a doença é rara, muitos positivos são falsos. Calcule positivos verdadeiros ÷ todos os positivos.

P(A | B) geralmente é diferente de P(B | A). Confundir as duas é um erro comum até em tribunais e na mídia.

Erros comuns: dividir pelo total geral em vez do total de B, trocar P(A | B) por P(B | A) e ignorar a raridade do evento.

## Na prática

- Dado par: P(4 | par) = 1/3
- Tabela: célula ÷ total da linha

## Comparações

- P(A|B) × P(B|A).
- Total geral × total de B.
- Tabela × árvore.

## Exemplos resolvidos

### Em 1.000 pessoas, 10 têm uma doença. O exame acusa positivo em 9 doentes e em 99 saudáveis. Dado positivo, qual a chance de estar doente?

1. Positivos: 9 + 99 = 108.
2. Doentes entre os positivos: 9.
3. P = 9 ÷ 108.
4. P ≈ 0,083.
5. Cerca de 8%.

## Prática guiada

Num dado, sabendo que saiu par, qual a chance de 4?

- Pista 1: pares {2, 4, 6}.
- Pista 2: favorável: 4.
- Pista 3: 1 em 3.

**Resposta:** 1/3

## Onde se usa

- Exames médicos
- Filtros de spam
- Decisões jurídicas

## Erros comuns

- Total geral.
- Trocar a condição.
- Ignorar raridade.
- Árvore sem multiplicar.

## Resumo

- P(A|B) = P(A ∩ B)/P(B).
- Reduza o espaço a B.
- P(A|B) ≠ P(B|A).
- Doenças raras: muitos falsos positivos.

## Referências

- BNCC, EM13MAT312 (probabilidade condicional)
