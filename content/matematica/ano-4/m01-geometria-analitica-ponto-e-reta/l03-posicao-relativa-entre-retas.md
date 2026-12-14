---
id: mat-4-01-03
titulo: Posição relativa entre retas
objetivos:
  - Classificar duas retas como paralelas, coincidentes, concorrentes ou
    perpendiculares, encontrar o ponto de interseção e calcular a distância de
    ponto a reta.
habilidades:
  - mat.ga.reta
minutos: 25
status: publicado
fonte: docs/curriculo/completo-matematica.json (les_mat_085 v2)
revisado_em: 2026-12-14
---

## Objetivo

- Classificar duas retas como paralelas, coincidentes, concorrentes ou perpendiculares, encontrar o ponto de interseção e calcular a distância de ponto a reta.

## Por que isso importa

Duas linhas de trem nunca se cruzam; duas avenidas se encontram num cruzamento; uma rua corta outra em ângulo reto. Comparando as equações das retas, descobrimos essas relações e onde elas se encontram.

## Conhecimentos prévios

- Equação da reta (les_mat_084)
- Sistemas de equações

## Explicação

Compare os coeficientes de y = m₁x + n₁ e y = m₂x + n₂.

Paralelas distintas: m₁ = m₂ e n₁ ≠ n₂ (nunca se encontram). Coincidentes: m₁ = m₂ e n₁ = n₂ (são a mesma reta).

Concorrentes: m₁ ≠ m₂ (cruzam-se em um ponto). Perpendiculares são concorrentes especiais com m₁ · m₂ = −1.

O ponto de interseção é a solução do sistema formado pelas duas equações.

Distância do ponto P(x₀, y₀) à reta ax + by + c = 0: d = |ax₀ + by₀ + c| ÷ √(a² + b²). Para usá-la, escreva a reta na forma geral.

Erros comuns: classificar como coincidentes retas que só têm m igual, esquecer o módulo na fórmula da distância e não passar a reta para a forma geral antes de aplicar a fórmula.

## Na prática

- y = 2x + 1 e y = 2x − 3: paralelas
- y = x e y = −x: perpendiculares

## Comparações

- Paralelas × coincidentes.
- Concorrentes × perpendiculares.
- Forma reduzida × geral.

## Exemplos resolvidos

### Calcule a distância do ponto (1, 2) à reta 3x + 4y − 1 = 0.

1. a = 3, b = 4, c = −1.
2. Numerador: |3 + 8 − 1| = 10.
3. Denominador: √(9 + 16) = 5.
4. d = 10 ÷ 5.
5. d = 2.

## Prática guiada

Onde se cruzam y = x + 2 e y = 3x − 4?

- Pista 1: iguale.
- Pista 2: 2x = 6.
- Pista 3: ache y.

**Resposta:** (3, 5)

## Onde se usa

- Traçado de ruas
- Robótica e navegação
- Design gráfico

## Erros comuns

- Paralela como coincidente.
- Esquecer módulo.
- Sem forma geral.
- Perpendicular só pelo sinal.

## Resumo

- m iguais: paralelas ou coincidentes.
- m diferentes: concorrentes.
- m₁m₂ = −1: perpendiculares.
- d = |ax₀ + by₀ + c|/√(a² + b²).

## Referências

- BNCC, EM13MAT105 (posições de retas)
