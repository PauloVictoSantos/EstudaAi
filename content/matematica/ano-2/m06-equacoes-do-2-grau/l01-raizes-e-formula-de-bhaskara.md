---
id: mat-2-06-01
titulo: Raízes e fórmula de Bhaskara
objetivos:
  - Resolver equações do 2º grau (completas e incompletas) usando fatoração e a
    fórmula de Bhaskara, interpretar o discriminante e usar soma e produto das
    raízes.
habilidades:
  - mat.alg.segundo-grau
minutos: 25
status: publicado
fonte: docs/curriculo/completo-matematica.json (les_mat_057 v2)
revisado_em: 2026-12-14
---

## Objetivo

- Resolver equações do 2º grau (completas e incompletas) usando fatoração e a fórmula de Bhaskara, interpretar o discriminante e usar soma e produto das raízes.

## Por que isso importa

Em que momento uma bola lançada volta ao chão? Que medida um terreno deve ter para atingir certa área? Essas perguntas viram equações do 2º grau, e as raízes são os pontos onde a parábola cruza o eixo x.

## Conhecimentos prévios

- Função quadrática: gráfico e vértice (les_mat_056)
- Raiz quadrada

## Explicação

Uma equação do 2º grau tem a forma ax² + bx + c = 0, com a ≠ 0. Suas soluções são as raízes.

Incompletas são mais rápidas: se b = 0, isole x² (x² = 9 dá x = ±3); se c = 0, fatore x (x² − 5x = 0 dá x(x − 5) = 0, raízes 0 e 5).

Para as completas, calcule o discriminante Δ = b² − 4ac e use a fórmula de Bhaskara: x = (−b ± √Δ) ÷ (2a).

Se Δ > 0, há duas raízes reais diferentes; se Δ = 0, uma raiz dupla; se Δ < 0, nenhuma raiz real (a parábola não toca o eixo x).

Soma e produto: x₁ + x₂ = −b/a e x₁ · x₂ = c/a. Com a = 1, procure dois números que somem −b e multipliquem c.

Erros comuns: esquecer o ± e perder uma raiz, errar o sinal de b ao calcular −b ou b², e esquecer que x² = 9 tem duas respostas.

## Na prática

- x² − 5x + 6 = 0: raízes 2 e 3
- x² + 1 = 0: sem raiz real

## Comparações

- Completa × incompleta.
- Δ > 0, Δ = 0 e Δ < 0.
- Bhaskara × soma e produto.

## Exemplos resolvidos

### Resolva x² − 2x − 15 = 0.

1. a = 1, b = −2, c = −15.
2. Δ = 4 + 60 = 64.
3. √Δ = 8.
4. x = (2 ± 8) ÷ 2.
5. Raízes: 5 e −3.

## Prática guiada

Resolva x² − 5x + 6 = 0 por soma e produto.

- Pista 1: soma = 5.
- Pista 2: produto = 6.
- Pista 3: que números somam 5 e multiplicam 6?

**Resposta:** 2 e 3

## Onde se usa

- Tempo de queda
- Dimensões de terrenos
- Ponto de equilíbrio com custo variável

## Erros comuns

- Esquecer o ±.
- Erro de sinal em b.
- x² = 9 só com 3.
- Δ negativo com raiz real.

## Resumo

- Δ = b² − 4ac.
- x = (−b ± √Δ)/(2a).
- Δ define quantas raízes.
- Soma −b/a; produto c/a.

## Referências

- BNCC, EF09MA09 (equações do 2º grau)
