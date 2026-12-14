---
id: mat-3-05-02
titulo: Soma dos termos da PA
objetivos:
  - Calcular a soma dos n primeiros termos de uma PA com Sₙ = (a₁ + aₙ)·n/2,
    inclusive encontrando antes aₙ ou n, e usar a soma para resolver problemas.
habilidades:
  - mat.seq.pa
minutos: 25
status: publicado
fonte: docs/curriculo/completo-matematica.json (les_mat_065 v2)
revisado_em: 2026-12-14
---

## Objetivo

- Calcular a soma dos n primeiros termos de uma PA com Sₙ = (a₁ + aₙ)·n/2, inclusive encontrando antes aₙ ou n, e usar a soma para resolver problemas.

## Por que isso importa

Conta-se que o jovem Gauss somou de 1 a 100 em segundos, percebendo que 1 + 100, 2 + 99, 3 + 98 sempre dão 101. Essa ideia vale para qualquer PA e resolve problemas de poupança, pilhas de objetos e treinos progressivos.

## Conhecimentos prévios

- Progressão aritmética (les_mat_064)
- Equações do 2º grau

## Explicação

A soma dos n primeiros termos de uma PA é Sₙ = (a₁ + aₙ) · n ÷ 2. Somamos o primeiro com o último, multiplicamos pelo número de termos e dividimos por 2.

Se o último termo não for dado, calcule-o antes com aₙ = a₁ + (n − 1)r.

Se o número de termos não for dado, descubra n pelo termo geral: por exemplo, quantos termos há de 5 a 95 com razão 5? 95 = 5 + (n − 1) · 5, então n = 19.

Quando a pergunta dá a soma e pede n, substituir aₙ na fórmula pode gerar uma equação do 2º grau. Descarte soluções negativas ou não inteiras.

Em problemas, identifique o que é a₁, r e n no contexto: o primeiro depósito, o aumento por mês e a quantidade de meses.

Erros comuns: esquecer de dividir por 2, usar n − 1 no lugar de n na soma e contar errado o número de termos entre dois valores.

## Na prática

- 1 + 2 + ... + 100 = 5.050
- 2 + 4 + ... + 20 = 110

## Comparações

- n (soma) × n − 1 (termo geral).
- Dado aₙ × calcular aₙ.
- Soma dada × termo dado.

## Exemplos resolvidos

### Quanto vale a soma dos 20 primeiros termos da PA 3, 7, 11, ...?

1. a₁ = 3, r = 4, n = 20.
2. a₂₀ = 3 + 19 · 4 = 79.
3. S₂₀ = (3 + 79) · 20 ÷ 2.
4. S₂₀ = 82 · 10.
5. S₂₀ = 820.

## Prática guiada

Some os 10 primeiros números ímpares.

- Pista 1: a₁ = 1, r = 2.
- Pista 2: a₁₀ = 19.
- Pista 3: (1 + 19) · 10 ÷ 2.

**Resposta:** 100

## Onde se usa

- Poupança progressiva
- Pilhas de latas
- Treinos que aumentam

## Erros comuns

- Esquecer ÷ 2.
- n − 1 na soma.
- Contar termos errado.
- Aceitar n negativo.

## Resumo

- Sₙ = (a₁ + aₙ)n/2.
- Calcule aₙ se faltar.
- Ache n pelo termo geral.
- Soma de ímpares: n².

## Referências

- BNCC, EM13MAT507 (soma de PA)
