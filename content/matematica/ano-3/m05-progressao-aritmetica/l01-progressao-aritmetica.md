---
id: mat-3-05-01
titulo: Progressão aritmética
objetivos:
  - Identificar uma PA, calcular a razão, o termo geral aₙ = a₁ + (n − 1)r e a
    soma Sₙ = (a₁ + aₙ)n/2.
habilidades:
  - mat.seq.pa
minutos: 25
status: publicado
fonte: docs/curriculo/completo-matematica.json (les_mat_064 v2)
revisado_em: 2026-12-14
---

## Objetivo

- Identificar uma PA, calcular a razão, o termo geral aₙ = a₁ + (n − 1)r e a soma Sₙ = (a₁ + aₙ)n/2.

## Por que isso importa

Poupar R\$ 50 a mais a cada mês, os assentos que aumentam fileira a fileira num teatro, os andares de um prédio: sequências em que se soma sempre o mesmo valor são progressões aritméticas.

## Conhecimentos prévios

- Função afim (les_mat_055)
- Equações do 1º grau

## Explicação

Uma progressão aritmética (PA) é uma sequência em que cada termo é o anterior somado a uma constante r, a razão. Exemplo: 3, 7, 11, 15 tem r = 4.

A razão é r = a₂ − a₁ (ou qualquer termo menos o anterior). Se r > 0, a PA é crescente; se r < 0, decrescente; se r = 0, constante.

Termo geral: aₙ = a₁ + (n − 1) · r. Para chegar ao 10º termo, somamos a razão 9 vezes ao primeiro.

Soma dos n primeiros termos: Sₙ = (a₁ + aₙ) · n ÷ 2. A ideia de Gauss: somar o primeiro com o último, o segundo com o penúltimo, e assim por diante, dá sempre o mesmo valor.

A PA é uma função afim restrita aos naturais: aₙ = r · n + (a₁ − r).

Erros comuns: usar n em vez de n − 1 no termo geral, calcular a razão como a₁ − a₂ e esquecer de dividir por 2 na soma.

## Na prática

- 2, 5, 8, 11...: r = 3
- 1 + 2 + ... + 100 = 5.050

## Comparações

- n × n − 1 no termo geral.
- Crescente × decrescente.
- PA × função afim.

## Exemplos resolvidos

### Na PA 3, 7, 11, ..., qual é o 20º termo?

1. a₁ = 3, r = 4.
2. a₂₀ = a₁ + 19r.
3. a₂₀ = 3 + 19 · 4.
4. a₂₀ = 3 + 76.
5. a₂₀ = 79.

## Prática guiada

Qual a razão da PA 10, 7, 4, 1?

- Pista 1: subtraia termos vizinhos.
- Pista 2: 7 − 10.
- Pista 3: o sinal importa.

**Resposta:** −3

## Onde se usa

- Poupança com aumento fixo
- Fileiras de teatro
- Calendários e escalas

## Erros comuns

- n em vez de n − 1.
- Razão com sinal trocado.
- Esquecer ÷ 2 na soma.
- Confundir PA e PG.

## Resumo

- Soma-se r a cada termo.
- aₙ = a₁ + (n − 1)r.
- Sₙ = (a₁ + aₙ)n/2.
- PA é afim nos naturais.

## Referências

- BNCC, EM13MAT507 (progressão aritmética)
