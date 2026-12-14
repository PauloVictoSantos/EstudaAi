---
id: mat-3-06-02
titulo: Soma dos termos da PG
objetivos:
  - Calcular a soma finita de uma PG e a soma infinita quando |q| < 1, usando S∞
    = a₁/(1 − q).
habilidades:
  - mat.seq.pg
minutos: 25
status: publicado
fonte: docs/curriculo/completo-matematica.json (les_mat_067 v2)
revisado_em: 2026-12-14
---

## Objetivo

- Calcular a soma finita de uma PG e a soma infinita quando |q| < 1, usando S∞ = a₁/(1 − q).

## Por que isso importa

Se você anda metade do caminho até a porta, depois metade do que falta, e assim para sempre, chega à porta? A soma infinita 1/2 + 1/4 + 1/8 + ... dá exatamente 1. Somas de PG explicam esse paradoxo e também dízimas e juros.

## Conhecimentos prévios

- Progressão geométrica (les_mat_066)
- Frações

## Explicação

Soma finita dos n primeiros termos (q ≠ 1): Sₙ = a₁ · (qⁿ − 1) ÷ (q − 1). Se q = 1, todos os termos são iguais e Sₙ = n · a₁.

Quando |q| < 1, os termos ficam cada vez menores e se aproximam de zero. A soma infinita converge para um número finito.

Soma infinita: S∞ = a₁ ÷ (1 − q), válida só se −1 < q < 1.

Exemplo: 1/2 + 1/4 + 1/8 + ... tem a₁ = 1/2 e q = 1/2, então S∞ = (1/2) ÷ (1/2) = 1.

Dízimas periódicas são somas infinitas: 0,333... = 3/10 + 3/100 + ... = (3/10) ÷ (9/10) = 1/3.

Erros comuns: usar a fórmula infinita com |q| ≥ 1, trocar 1 − q por q − 1 e esquecer que a soma finita usa qⁿ, não qⁿ⁻¹.

## Na prática

- 1 + 2 + 4 + ... + 64 = 127
- 9 + 3 + 1 + ... = 13,5

## Comparações

- Soma finita × infinita.
- |q| < 1 (converge) × |q| ≥ 1 (não).
- q − 1 × 1 − q.

## Exemplos resolvidos

### Calcule a soma infinita 9 + 3 + 1 + 1/3 + ...

1. a₁ = 9, q = 1/3.
2. |q| < 1: converge.
3. S∞ = 9 ÷ (1 − 1/3).
4. 9 ÷ (2/3) = 13,5.
5. A soma é 13,5.

## Prática guiada

Calcule 1/2 + 1/4 + 1/8 + ...

- Pista 1: a₁ = 1/2, q = 1/2.
- Pista 2: 1 − q = 1/2.
- Pista 3: divida.

**Resposta:** 1

## Onde se usa

- Dízimas periódicas
- Paradoxos de movimento
- Bola que quica

## Erros comuns

- Infinita com |q| ≥ 1.
- 1 − q invertido.
- qⁿ⁻¹ na soma.
- q = 1 na fórmula.

## Resumo

- Sₙ = a₁(qⁿ − 1)/(q − 1).
- S∞ = a₁/(1 − q).
- Só se |q| < 1.
- Dízimas viram frações.

## Referências

- BNCC, EM13MAT508 (soma de PG)
