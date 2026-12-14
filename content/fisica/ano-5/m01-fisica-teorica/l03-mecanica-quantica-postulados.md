---
id: fis-5-01-03
titulo: "Mecânica quântica: postulados"
objetivos:
  - Enunciar os postulados da mecânica quântica, usar a regra de Born |ψ|² para
    calcular probabilidades, normalizar funções de onda simples, relacionar
    observáveis a operadores e autovalores, aplicar superposição e colapso na
    medida e estimar incertezas com Δx·Δp ≥ ħ/2.
habilidades:
  - fis.teo.quantica
minutos: 25
status: rejeitado
fonte: docs/curriculo/completo-fis.json (les_fis_095 v2)
revisado_em: null
---

## Objetivo

- Enunciar os postulados da mecânica quântica, usar a regra de Born |ψ|² para calcular probabilidades, normalizar funções de onda simples, relacionar observáveis a operadores e autovalores, aplicar superposição e colapso na medida e estimar incertezas com Δx·Δp ≥ ħ/2.

## Por que isso importa

Transistores, lasers e ressonância magnética funcionam porque a natureza obedece à mecânica quântica. Suas regras são estranhas, mas poucas, e preveem resultados com precisão impressionante.

## Conhecimentos prévios

- Dualidade (les_fis_075)
- Física moderna (les_fis_093)

## Explicação

1º postulado: o estado de um sistema é descrito por uma função de onda ψ, que contém toda a informação disponível.

Regra de Born: |ψ(x)|² é a densidade de probabilidade de encontrar a partícula em x.

Normalização: a probabilidade total vale 1, ∫|ψ|² dx = 1.

2º postulado: cada grandeza observável corresponde a um operador; o momento é p̂ = −iħ ∂/∂x.

3º postulado: uma medida só pode dar um dos autovalores do operador.

Superposição: se ψ₁ e ψ₂ são estados possíveis, a combinação aψ₁ + bψ₂ também é; as probabilidades são |a|² e |b|².

Colapso: após a medida, o sistema fica no autoestado correspondente ao resultado obtido.

Evolução: entre medidas, ψ evolui pela equação de Schrödinger, iħ ∂ψ/∂t = Ĥψ.

Incerteza de Heisenberg: Δx·Δp ≥ ħ/2; não é defeito do aparelho, é propriedade da natureza.

Constante reduzida de Planck: ħ = h/2π ≈ 1,05·10⁻³⁴ J·s.

## Na prática

- elétron num átomo
- spin
- fóton em polarizador
- laser

## Comparações

- Clássico × quântico.
- Superposição × mistura.
- Antes × depois da medida.

## Exemplos resolvidos

### Estado ψ = (1/√2)ψ₁ + (1/√2)ψ₂. Probabilidade de medir o estado 1?

1. P = |a|².
2. a = 1/√2.
3. a² = 1/2.
4. P = 50%.
5. Igual para o estado 2.

## Prática guiada

ψ = 0,6ψ₁ + 0,8ψ₂. P(estado 2)?

- Pista 1: |b|².
- Pista 2: 0,8².
- Pista 3: 0,64.

**Resposta:** 64%

## Onde se usa

- Computação quântica
- Lasers
- Semicondutores

## Erros comuns

- Usar |ψ| sem elevar ao quadrado.
- Achar que a incerteza é erro do aparelho.
- Achar que a medida pode dar qualquer valor.
- Esquecer de normalizar.

## Resumo

- Estado: ψ.
- P = |ψ|².
- Medida: autovalor.
- Δx·Δp ≥ ħ/2.

## Referências

- Griffiths, D. J. Mecânica Quântica
- Tipler, P. A. Física Moderna
