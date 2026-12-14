---
id: mat-4-04-01
titulo: Determinantes e sistemas lineares
objetivos:
  - Calcular determinantes 2×2 e 3×3 (Sarrus), aplicar a regra de Cramer e
    classificar sistemas lineares (SPD, SPI, SI).
habilidades:
  - mat.lin.sistemas
minutos: 25
status: publicado
fonte: docs/curriculo/completo-matematica.json (les_mat_088 v2)
revisado_em: 2026-12-14
---

## Objetivo

- Calcular determinantes 2×2 e 3×3 (Sarrus), aplicar a regra de Cramer e classificar sistemas lineares (SPD, SPI, SI).

## Por que isso importa

Uma loja quer saber o preço de dois produtos a partir de duas compras diferentes. Sistemas lineares descrevem essas situações, e o determinante diz logo se há uma única solução, infinitas ou nenhuma.

## Conhecimentos prévios

- Matrizes: operações (les_mat_087)
- Sistemas de equações do 1º grau

## Explicação

Determinante 2 × 2: det [[a, b], [c, d]] = a · d − b · c.

Determinante 3 × 3 pela regra de Sarrus: repita as duas primeiras colunas, some os produtos das três diagonais descendentes e subtraia os das três ascendentes.

Regra de Cramer: num sistema com determinante principal D ≠ 0, x = Dₓ ÷ D e y = Dᵧ ÷ D, em que Dₓ troca a coluna de x pelos termos independentes.

Classificação: SPD (possível e determinado) tem uma única solução, D ≠ 0. Se D = 0, o sistema é SPI (infinitas soluções) ou SI (impossível, nenhuma).

Geometricamente, em 2 variáveis: SPD são retas concorrentes; SPI, retas coincidentes; SI, retas paralelas distintas.

Erros comuns: fazer a · d + b · c, trocar a coluna errada em Cramer e achar que D = 0 sempre significa sem solução.

## Na prática

- det [[3, 1], [2, 4]] = 10
- x + y = 5 e x − y = 1: (3, 2)

## Comparações

- SPD × SPI × SI.
- D ≠ 0 × D = 0.
- Diagonal principal × secundária.

## Exemplos resolvidos

### Resolva por Cramer: 2x + y = 7 e x − y = 2.

1. D = 2 · (−1) − 1 · 1 = −3.
2. Dₓ = 7 · (−1) − 1 · 2 = −9.
3. Dᵧ = 2 · 2 − 7 · 1 = −3.
4. x = −9 ÷ −3 = 3.
5. y = −3 ÷ −3 = 1.

## Prática guiada

Calcule det [[3, 1], [2, 4]].

- Pista 1: 3 · 4 = 12.
- Pista 2: 1 · 2 = 2.
- Pista 3: 12 − 2.

**Resposta:** 10

## Onde se usa

- Preços e misturas
- Circuitos elétricos
- Economia

## Erros comuns

- Somar diagonais.
- Coluna errada em Cramer.
- D = 0 como SI sempre.
- Sinal em Sarrus.

## Resumo

- det 2×2 = ad − bc.
- Sarrus para 3×3.
- Cramer: x = Dₓ/D.
- D ≠ 0: SPD.

## Referências

- BNCC, EM13MAT301 (sistemas lineares)
