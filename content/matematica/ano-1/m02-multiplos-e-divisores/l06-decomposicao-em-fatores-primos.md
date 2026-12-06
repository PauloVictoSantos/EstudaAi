---
id: mat-1-02-06
titulo: Decomposição em fatores primos
objetivos:
  - Decompor um número em fatores primos pela árvore ou pelo método das divisões sucessivas
  - Escrever a fatoração com potências
habilidades: [mat.div.primos]
bncc: [EF06MA05]
minutos: 14
status: publicado
fonte: conteúdo próprio
licenca: CC BY 4.0
revisado_em: 2026-12-06
---

## Por que isso importa

Todo número composto pode ser escrito, de um único jeito, como produto de primos. Essa "impressão digital" do número é a chave para calcular MMC e MDC e para simplificar frações rapidamente.

## Explicação

### A ideia

Fatorar é escrever o número como **multiplicação de primos**:

$60 = 2 \times 2 \times 3 \times 5$

Não importa o caminho: o resultado é sempre o mesmo conjunto de primos.

### Árvore de fatores

Quebre o número em dois fatores e continue até sobrar só primos:

60 → 6 × 10 → (2 × 3) × (2 × 5) → $2 \times 2 \times 3 \times 5$

### Divisões sucessivas

Divida pelo menor primo possível, repetidamente:

| Número | Primo |
| --- | --- |
| 60 | 2 |
| 30 | 2 |
| 15 | 3 |
| 5 | 5 |
| 1 | |

$60 = 2 \times 2 \times 3 \times 5$

### Com potências

Fatores repetidos viram potência: $2 \times 2 = 2^2$.

$60 = 2^2 \times 3 \times 5$ · $72 = 2^3 \times 3^2$

## Exemplos resolvidos

### Fatorar 84

1. 84 ÷ 2 = 42; 42 ÷ 2 = 21; 21 ÷ 3 = 7; 7 ÷ 7 = 1.
2. **84 = 2² × 3 × 7.**

### Que número é $2^3 \times 5$?

1. $2^3 = 8$.
2. **8 × 5 = 40.**

## Erros comuns

- Deixar um fator composto no fim (ex.: $60 = 4 \times 15$ não está fatorado).
- Confundir $2^3$ com $2 \times 3$: na verdade $2^3 = 2 \times 2 \times 2 = 8$.
- Começar a dividir por um número que não é primo (4, 6, 9…).

## Dicas

- Sempre divida pelo **menor primo** que funciona.
- Confira multiplicando os fatores no final.

## Glossário

- **Fator primo**: primo que aparece na multiplicação.
- **Potência**: multiplicação de fatores iguais ($2^3 = 2 \times 2 \times 2$).

## Resumo

- Todo composto = produto único de primos.
- Árvore ou divisões sucessivas pelo menor primo.
- Fatores repetidos viram potência: $72 = 2^3 \times 3^2$.
