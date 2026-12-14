---
id: mat-3-06-01
titulo: Progressão geométrica
objetivos:
  - Identificar uma PG, calcular a razão q, o termo geral aₙ = a₁ · qⁿ⁻¹ e a
    soma finita Sₙ = a₁(qⁿ − 1)/(q − 1).
habilidades:
  - mat.seq.pg
minutos: 25
status: publicado
fonte: docs/curriculo/completo-matematica.json (les_mat_066 v2)
revisado_em: 2026-12-14
---

## Objetivo

- Identificar uma PG, calcular a razão q, o termo geral aₙ = a₁ · qⁿ⁻¹ e a soma finita Sₙ = a₁(qⁿ − 1)/(q − 1).

## Por que isso importa

Uma corrente de mensagens em que cada pessoa envia para 3 outras, uma dívida que cresce 10% ao mês, um vírus que dobra a cada dia: sequências em que se multiplica sempre pelo mesmo número são progressões geométricas.

## Conhecimentos prévios

- Soma dos termos da PA (les_mat_065)
- Função exponencial (les_mat_059)

## Explicação

Uma progressão geométrica (PG) é uma sequência em que cada termo é o anterior multiplicado por uma constante q, a razão. Exemplo: 2, 6, 18, 54 tem q = 3.

A razão é q = a₂ ÷ a₁. Se q > 1 (com termos positivos), a PG cresce; se 0 < q < 1, decresce; se q < 0, os sinais alternam.

Termo geral: aₙ = a₁ · qⁿ⁻¹. Para chegar ao 6º termo, multiplicamos o primeiro pela razão 5 vezes.

Soma dos n primeiros termos (q ≠ 1): Sₙ = a₁ · (qⁿ − 1) ÷ (q − 1).

A PG é uma função exponencial restrita aos naturais. Por isso cresce muito mais rápido que a PA.

Erros comuns: calcular a razão subtraindo em vez de dividir, usar qⁿ em vez de qⁿ⁻¹ e confundir PG com PA.

## Na prática

- 3, 6, 12, 24: q = 2
- 81, 27, 9, 3: q = 1/3

## Comparações

- PA (soma r) × PG (multiplica q).
- qⁿ⁻¹ × qⁿ.
- q > 1 × 0 < q < 1.

## Exemplos resolvidos

### Qual o 6º termo da PG 2, 6, 18, ...?

1. a₁ = 2, q = 3.
2. a₆ = 2 · 3⁵.
3. 3⁵ = 243.
4. a₆ = 486.
5. Confira: 2, 6, 18, 54, 162, 486.

## Prática guiada

Qual a razão da PG 81, 27, 9, 3?

- Pista 1: divida termos vizinhos.
- Pista 2: 27 ÷ 81.
- Pista 3: simplifique.

**Resposta:** 1/3

## Onde se usa

- Juros compostos
- Crescimento populacional
- Correntes e redes

## Erros comuns

- Razão por subtração.
- qⁿ em vez de qⁿ⁻¹.
- PG × PA.
- Fórmula da soma com q = 1.

## Resumo

- Multiplica-se por q.
- aₙ = a₁ · qⁿ⁻¹.
- Sₙ = a₁(qⁿ − 1)/(q − 1).
- PG é exponencial.

## Referências

- BNCC, EM13MAT508 (progressão geométrica)
