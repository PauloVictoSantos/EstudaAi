---
id: mat-5-04-01
titulo: Integrais
objetivos:
  - Calcular primitivas de funções elementares, integrais definidas pelo Teorema
    Fundamental do Cálculo e interpretá-las como área e acumulação.
habilidades:
  - mat.calc.integrais
minutos: 25
status: publicado
fonte: docs/curriculo/completo-matematica.json (les_mat_097 v2)
revisado_em: 2026-12-14
---

## Objetivo

- Calcular primitivas de funções elementares, integrais definidas pelo Teorema Fundamental do Cálculo e interpretá-las como área e acumulação.

## Por que isso importa

Se você sabe a velocidade de um carro a cada instante, quanto ele andou? A integral responde acumulando pequenas contribuições, e também calcula áreas de regiões curvas.

## Conhecimentos prévios

- Derivadas (les_mat_096)
- Áreas de figuras planas

## Explicação

Primitiva de f é uma função F com F' = f. Como constantes somem na derivação, escreve-se ∫ f(x) dx = F(x) + C.

Regra da potência para integrais: ∫ xⁿ dx = xⁿ⁺¹ ÷ (n + 1) + C, para n ≠ −1. Constantes saem da integral, e a integral da soma é a soma das integrais.

Teorema Fundamental do Cálculo: ∫ de a até b de f(x) dx = F(b) − F(a), em que F é uma primitiva de f.

Para f ≥ 0, a integral definida é a área entre o gráfico e o eixo x, de a até b. Partes abaixo do eixo contam com sinal negativo.

Acumulação: a integral da velocidade dá o deslocamento; a integral de uma vazão dá o volume acumulado.

Erros comuns: esquecer o + C na indefinida, não dividir pelo novo expoente e fazer F(a) − F(b). Confira sempre derivando a primitiva encontrada.

## Na prática

- ∫ 2x dx = x² + C
- ∫ de 0 a 2 de 3 dx = 6

## Comparações

- Indefinida × definida.
- Derivada × primitiva.
- Área × integral com sinal.

## Exemplos resolvidos

### Calcule ∫ de 0 a 3 de x² dx.

1. Primitiva: x³ ÷ 3.
2. F(3) = 27 ÷ 3 = 9.
3. F(0) = 0.
4. F(3) − F(0).
5. Resultado: 9.

## Prática guiada

Calcule ∫ de 1 a 2 de 2x dx.

- Pista 1: primitiva x².
- Pista 2: 4 − 1.
- Pista 3: resultado.

**Resposta:** 3

## Onde se usa

- Deslocamento
- Volume acumulado
- Probabilidade

## Erros comuns

- Esquecer + C.
- Não dividir pelo expoente.
- F(a) − F(b).
- Ignorar sinal abaixo do eixo.

## Resumo

- F' = f.
- ∫xⁿ = xⁿ⁺¹/(n+1).
- TFC: F(b) − F(a).
- Integral = área/acumulação.

## Referências

- Cálculo introdutório, integrais
