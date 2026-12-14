---
id: mat-5-06-01
titulo: Vetores e transformações lineares
objetivos:
  - Operar vetores (soma, escalar, módulo, produto escalar), reconhecer
    ortogonalidade e aplicar transformações lineares por matrizes (rotação,
    escala, reflexão).
habilidades:
  - mat.lin.vetores
minutos: 25
status: publicado
fonte: docs/curriculo/completo-matematica.json (les_mat_098 v2)
revisado_em: 2026-12-14
---

## Objetivo

- Operar vetores (soma, escalar, módulo, produto escalar), reconhecer ortogonalidade e aplicar transformações lineares por matrizes (rotação, escala, reflexão).

## Por que isso importa

Em jogos e animações, personagens se movem, giram e mudam de tamanho. Tudo isso é feito com vetores e matrizes: cada ponto é um vetor e cada movimento é uma transformação linear.

## Conhecimentos prévios

- Matrizes: operações (les_mat_087)
- Teorema de Pitágoras

## Explicação

Um vetor no plano é v = (a, b), com direção, sentido e módulo. Soma: (a, b) + (c, d) = (a + c, b + d). Escalar: k(a, b) = (ka, kb).

Módulo: |v| = √(a² + b²), o comprimento da seta.

Produto escalar: u · v = ac + bd. Se u · v = 0, os vetores são ortogonais (perpendiculares).

Uma transformação linear é feita multiplicando a matriz pelo vetor coluna. Escala por k: [[k, 0], [0, k]]. Reflexão no eixo x: [[1, 0], [0, −1]].

Rotação de 90° no sentido anti-horário: [[0, −1], [1, 0]], que leva (x, y) em (−y, x).

Erros comuns: somar módulos em vez de vetores, esquecer a raiz no módulo e multiplicar matriz por vetor elemento a elemento. Na transformação, cada coordenada nova é linha da matriz vezes o vetor.

## Na prática

- (1, 2) + (3, 1) = (4, 3)
- |(3, 4)| = 5

## Comparações

- Soma de vetores × soma de módulos.
- Produto escalar × produto por escalar.
- Rotação × reflexão.

## Exemplos resolvidos

### Gire o vetor (2, 1) em 90° no sentido anti-horário.

1. Matriz: [[0, −1], [1, 0]].
2. 1ª linha: 0 · 2 + (−1) · 1 = −1.
3. 2ª linha: 1 · 2 + 0 · 1 = 2.
4. Vetor novo: (−1, 2).
5. Confira: (x, y) vira (−y, x).

## Prática guiada

Calcule (1, 2) · (3, 4).

- Pista 1: 1 · 3 = 3.
- Pista 2: 2 · 4 = 8.
- Pista 3: some.

**Resposta:** 11

## Onde se usa

- Computação gráfica
- Física (forças)
- Robótica

## Erros comuns

- Somar módulos.
- Módulo sem raiz.
- Matriz × vetor elemento a elemento.
- Rotação no sentido errado.

## Resumo

- Soma por coordenadas.
- |v| = √(a² + b²).
- u · v = 0: ortogonais.
- Transformação = matriz × vetor.

## Referências

- BNCC, EM13MAT105 (transformações no plano)
