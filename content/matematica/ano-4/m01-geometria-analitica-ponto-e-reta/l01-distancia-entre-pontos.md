---
id: mat-4-01-01
titulo: Distância entre pontos
objetivos:
  - Calcular a distância entre dois pontos do plano com d = √((x₂ − x₁)² + (y₂ −
    y₁)²), o ponto médio de um segmento e aplicar em perímetros e classificação
    de triângulos.
habilidades:
  - mat.ga.reta
minutos: 25
status: publicado
fonte: docs/curriculo/completo-matematica.json (les_mat_083 v2)
revisado_em: 2026-12-14
---

## Objetivo

- Calcular a distância entre dois pontos do plano com d = √((x₂ − x₁)² + (y₂ − y₁)²), o ponto médio de um segmento e aplicar em perímetros e classificação de triângulos.

## Por que isso importa

Aplicativos de mapa calculam a distância em linha reta entre dois lugares usando coordenadas. Na geometria analítica, a mesma ideia permite medir lados de figuras e classificá-las só com números.

## Conhecimentos prévios

- Plano cartesiano (les_mat_052)
- Teorema de Pitágoras (les_mat_045)

## Explicação

A distância entre A(x₁, y₁) e B(x₂, y₂) vem de Pitágoras: os catetos são Δx = x₂ − x₁ e Δy = y₂ − y₁, e a hipotenusa é a distância.

Fórmula: d = √((x₂ − x₁)² + (y₂ − y₁)²). A ordem dos pontos não importa, porque os quadrados eliminam o sinal.

Ponto médio: M = ((x₁ + x₂)/2, (y₁ + y₂)/2), a média das coordenadas.

Com as distâncias dos três lados, classificamos triângulos: três lados iguais (equilátero), dois iguais (isósceles) ou todos diferentes (escaleno). Pela recíproca de Pitágoras, verificamos se é retângulo.

Perímetro de um polígono no plano é a soma das distâncias entre vértices consecutivos.

Erros comuns: esquecer de elevar ao quadrado, somar Δx e Δy diretamente e errar sinais ao subtrair coordenadas negativas.

## Na prática

- (1, 2) a (4, 6): d = 5
- Médio de (2, 4) e (8, 10): (5, 7)

## Comparações

- Distância × ponto médio.
- Δx + Δy × √(Δx² + Δy²).
- Isósceles × escaleno.

## Exemplos resolvidos

### Calcule a distância entre A(−1, 2) e B(5, 10).

1. Δx = 5 − (−1) = 6.
2. Δy = 10 − 2 = 8.
3. d² = 36 + 64 = 100.
4. d = 10.
5. A distância é 10.

## Prática guiada

Distância entre (1, 2) e (4, 6)?

- Pista 1: Δx = 3.
- Pista 2: Δy = 4.
- Pista 3: √(9 + 16).

**Resposta:** 5

## Onde se usa

- Mapas e GPS
- Design e jogos
- Topografia

## Erros comuns

- Esquecer quadrados.
- Somar Δx e Δy.
- Sinal com negativos.
- Médio sem dividir.

## Resumo

- d = √(Δx² + Δy²).
- M = média das coordenadas.
- Classifique pelos lados.
- Perímetro soma distâncias.

## Referências

- BNCC, EM13MAT105 (geometria analítica)
