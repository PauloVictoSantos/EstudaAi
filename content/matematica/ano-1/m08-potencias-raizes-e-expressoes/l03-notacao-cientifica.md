---
id: mat-1-08-03
titulo: Notação científica
objetivos:
  - Escrever e ler números muito grandes ou muito pequenos na forma a × 10ⁿ, com
    1 ≤ a < 10, e comparar números nessa notação.
habilidades:
  - mat.pot.potencias-raizes
minutos: 25
status: publicado
fonte: docs/curriculo/completo-matematica.json (les_mat_027 v2)
revisado_em: 2026-12-14
---

## Objetivo

- Escrever e ler números muito grandes ou muito pequenos na forma a × 10ⁿ, com 1 ≤ a < 10, e comparar números nessa notação.

## Por que isso importa

A distância da Terra ao Sol é cerca de 150.000.000 km; um vírus mede cerca de 0,0000001 m. Escrever tantos zeros é cansativo e causa erros. A notação científica resume esses números usando potências de 10.

## Conhecimentos prévios

- Potências e potências de 10 (les_mat_025)
- Números decimais (les_mat_018)

## Explicação

Um número em notação científica tem a forma a × 10ⁿ, em que a é maior ou igual a 1 e menor que 10, e n é um inteiro.

Números grandes: desloque a vírgula para a esquerda até sobrar um algarismo antes dela; o número de casas deslocadas é o expoente positivo. 150.000.000 = 1,5 × 10⁸.

Números pequenos: desloque a vírgula para a direita até o primeiro algarismo não nulo; o expoente é negativo. 0,00032 = 3,2 × 10⁻⁴.

Potências de 10 com expoente negativo representam divisões: 10⁻¹ = 0,1; 10⁻² = 0,01; 10⁻³ = 0,001.

Para comparar, olhe primeiro o expoente: maior expoente significa número maior (com a positivo). Se os expoentes forem iguais, compare o a.

Erros comuns: deixar a fora do intervalo (25 × 10³), errar o sinal do expoente e contar zeros em vez de casas deslocadas.

## Na prática

- 150.000.000 = 1,5 × 10⁸
- 0,00032 = 3,2 × 10⁻⁴

## Comparações

- Expoente positivo × negativo: grande × pequeno.
- 2,5 × 10³ × 25 × 10²: só o primeiro está na notação padrão.
- Comparar expoentes × comparar a.

## Exemplos resolvidos

### Escreva 0,0000075 em notação científica.

1. Ache o primeiro algarismo não nulo: 7.
2. Coloque a vírgula depois dele: 7,5.
3. Conte as casas deslocadas para a direita: 6.
4. Para a direita, o expoente é negativo.
5. Resultado: 7,5 × 10⁻⁶.

## Prática guiada

Escreva 4.700.000 em notação científica.

- Pista 1: a = 4,7.
- Pista 2: conte as casas da vírgula: 6.
- Pista 3: número grande, expoente positivo.

**Resposta:** 4,7 × 10⁶

## Onde se usa

- Distâncias astronômicas
- Tamanho de células e vírus
- Capacidade de memória e dados

## Erros comuns

- a fora de [1, 10).
- Sinal do expoente trocado.
- Contar só os zeros.
- Comparar só o a.

## Resumo

- a × 10ⁿ com 1 ≤ a < 10.
- Grande: expoente positivo.
- Pequeno: expoente negativo.
- Compare primeiro os expoentes.

## Referências

- BNCC, EF09MA04 (notação científica)
