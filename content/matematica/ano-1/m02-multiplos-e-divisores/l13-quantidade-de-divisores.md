---
id: mat-1-02-13
titulo: Quantidade de divisores
objetivos:
  - Contar divisores a partir da fatoração em primos
  - Reconhecer números com poucos ou muitos divisores
habilidades: [mat.div.primos]
bncc: [EF06MA04, EF06MA05, EF06MA06]
minutos: 15
status: publicado
fonte: conteúdo próprio
licenca: CC BY 4.0
revisado_em: 2026-12-06
---

## Por que isso importa

Listar todos os divisores de 360 dá trabalho e é fácil esquecer algum. Com a fatoração em primos, há uma conta curta que diz **quantos** divisores o número tem, sem precisar listá-los.

## Explicação

### A regra

1. Fatore o número em primos com expoentes: $72 = 2^3 \times 3^2$.
2. Some 1 a cada expoente: $(3 + 1)$ e $(2 + 1)$.
3. Multiplique: $4 \times 3 = 12$ divisores.

### Por que funciona?

Um divisor de $2^3 \times 3^2$ usa o 2 de 0 a 3 vezes (4 escolhas) e o 3 de 0 a 2 vezes (3 escolhas): $4 \times 3 = 12$ combinações.

### Casos especiais

- Primo: $p^1$ → $1 + 1 = 2$ divisores.
- Quadrado de primo: $p^2$ → 3 divisores (ex.: 49: 1, 7, 49).
- Quadrados perfeitos têm quantidade **ímpar** de divisores.

## Exemplos resolvidos

### Quantos divisores tem 360?

$360 = 2^3 \times 3^2 \times 5$. Divisores: $(3+1)(2+1)(1+1) = 4 \times 3 \times 2 = 24$.

### Quantos divisores tem 100?

$100 = 2^2 \times 5^2$: $(2+1)(2+1) = 9$ divisores (1, 2, 4, 5, 10, 20, 25, 50, 100).

## Erros comuns

- Multiplicar os expoentes sem somar 1.
- Esquecer fatores com expoente 1 (eles valem 2 na conta).
- Somar em vez de multiplicar.

## Dicas

- Escreva sempre os expoentes 1 para não esquecê-los.
- Confira com uma lista curta quando o número for pequeno.

## Glossário

- **Fatoração em primos**: escrita de um número como produto de primos.

## Resumo

- Divisores de $p^a \times q^b$: $(a+1)(b+1)$.
- Primos têm 2 divisores.
- Quadrados perfeitos têm número ímpar de divisores.
