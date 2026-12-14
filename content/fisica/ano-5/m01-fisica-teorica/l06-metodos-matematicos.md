---
id: fis-5-01-06
titulo: Métodos matemáticos
objetivos:
  - Calcular produtos escalar e vetorial, derivadas parciais e gradientes de
    funções simples, usar séries de Taylor para aproximações de primeira ordem,
    operar com números complexos na forma e^(iθ) e resolver equações
    diferenciais lineares de primeira e segunda ordem com coeficientes
    constantes.
habilidades:
  - fis.teo.classica
minutos: 25
status: rejeitado
fonte: docs/curriculo/completo-fis.json (les_fis_098 v2)
revisado_em: null
---

## Objetivo

- Calcular produtos escalar e vetorial, derivadas parciais e gradientes de funções simples, usar séries de Taylor para aproximações de primeira ordem, operar com números complexos na forma e^(iθ) e resolver equações diferenciais lineares de primeira e segunda ordem com coeficientes constantes.

## Por que isso importa

Toda a física avançada usa a mesma caixa de ferramentas: vetores, derivadas parciais, séries e equações diferenciais. Dominá-las torna cada assunto novo bem mais fácil.

## Conhecimentos prévios

- Cálculo aplicado à mecânica (les_fis_085)
- Vetores (les_fis_009)

## Explicação

Produto escalar: A·B = AB·cos θ = AₓBₓ + A_yB_y + A_zB_z; dá um número, usado em trabalho W = F·d.

Produto vetorial: |A×B| = AB·sen θ, perpendicular a ambos; usado em torque e força magnética.

Derivada parcial: deriva em relação a uma variável mantendo as outras constantes.

Gradiente: ∇f aponta na direção de maior crescimento de f; força conservativa F = −∇V.

Série de Taylor: f(x) ≈ f(a) + f′(a)(x − a) + f″(a)(x − a)²/2 + ...

Aproximações úteis: sen x ≈ x, cos x ≈ 1 − x²/2, (1 + x)ⁿ ≈ 1 + nx para x pequeno.

Fórmula de Euler: e^(iθ) = cos θ + i·sen θ; simplifica ondas e circuitos CA.

EDO de primeira ordem: dy/dt = −y/τ tem solução y = y₀e^(−t/τ), como no decaimento radioativo.

EDO de segunda ordem: ẍ = −ω²x tem solução x = A·cos(ωt + φ), o MHS.

Análise dimensional confere se uma equação faz sentido antes de calcular.

## Na prática

- trabalho
- torque
- pêndulo
- descarga de capacitor

## Comparações

- Escalar × vetorial.
- Derivada total × parcial.
- 1ª × 2ª ordem.

## Exemplos resolvidos

### A = (1, 2, 3), B = (4, 0, −1). Ache A·B.

1. Aₓ·Bₓ = 4.
2. A_y·B_y = 0.
3. A_z·B_z = −3.
4. Somar.
5. A·B = 1.

## Prática guiada

f(x, y) = x²y. ∂f/∂x?

- Pista 1: y constante.
- Pista 2: derivar x².
- Pista 3: 2x·y.

**Resposta:** 2xy

## Onde se usa

- Mecânica
- Eletromagnetismo
- Quântica

## Erros comuns

- Achar que produto vetorial é comutativo.
- Esquecer de fixar as outras variáveis na parcial.
- Usar sen x ≈ x com x em graus.
- Trocar o sinal em F = −∇V.

## Resumo

- A·B = AB cos θ.
- |A×B| = AB sen θ.
- Taylor: 1ª ordem.
- e^(iθ) = cos θ + i sen θ.

## Referências

- Boas, M. L. Mathematical Methods in the Physical Sciences
- Arfken, G. Física Matemática
