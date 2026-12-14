---
id: fis-4-02-01
titulo: Cálculo aplicado à mecânica
objetivos:
  - Obter velocidade e aceleração derivando a posição x(t), obter deslocamento
    integrando v(t), calcular trabalho como integral da força variável e
    interpretar derivadas como inclinações e integrais como áreas em gráficos do
    movimento.
habilidades:
  - fis.uni.mecanica
minutos: 25
status: publicado
fonte: docs/curriculo/completo-fis.json (les_fis_085 v2)
revisado_em: 2026-12-14
---

## Objetivo

- Obter velocidade e aceleração derivando a posição x(t), obter deslocamento integrando v(t), calcular trabalho como integral da força variável e interpretar derivadas como inclinações e integrais como áreas em gráficos do movimento.

## Por que isso importa

As fórmulas do MUV são casos particulares. Com derivadas e integrais, dá para tratar qualquer movimento, como o de um foguete que perde massa ou uma mola que puxa cada vez mais forte.

## Conhecimentos prévios

- Cinemática (les_fis_005)
- Derivadas e integrais básicas (matemática)

## Explicação

Velocidade instantânea é a derivada da posição: v = dx/dt. No gráfico x × t, é a inclinação da tangente.

Aceleração é a derivada da velocidade: a = dv/dt = d²x/dt².

Regra da potência: d(tⁿ)/dt = n·tⁿ⁻¹. Por exemplo, se x = 3t², v = 6t e a = 6.

Deslocamento é a integral da velocidade: Δx = ∫v dt, a área sob o gráfico v × t.

Variação de velocidade é a integral da aceleração: Δv = ∫a dt.

Integral da potência: ∫tⁿ dt = tⁿ⁺¹/(n+1) + C.

Trabalho de força variável: W = ∫F dx, área sob F × x. Para mola, F = kx e W = kx²/2.

As equações do MUV saem integrando a constante: v = v₀ + at e x = x₀ + v₀t + at²/2.

Máximos e mínimos de x(t) ocorrem onde v = 0.

## Na prática

- gráfico x × t
- mola
- foguete
- freada

## Comparações

- Derivada × integral.
- Inclinação × área.
- Força constante × variável.

## Exemplos resolvidos

### x(t) = 2t³. Ache v e a em t = 1 s.

1. v = 6t².
2. v(1) = 6 m/s.
3. a = 12t.
4. a(1) = 12 m/s².
5. Pronto.

## Prática guiada

v(t) = 4t. Deslocamento de 0 a 3 s?

- Pista 1: ∫4t dt = 2t².
- Pista 2: 2·9.
- Pista 3: m.

**Resposta:** 18 m

## Onde se usa

- Engenharia
- Simulações
- Análise de dados de sensores

## Erros comuns

- Esquecer de baixar o expoente.
- Confundir área com inclinação.
- Esquecer a constante de integração.
- Usar MUV com aceleração variável.

## Resumo

- v = dx/dt.
- a = dv/dt.
- Δx = ∫v dt.
- W = ∫F dx.

## Referências

- Halliday, D.; Resnick, R. Fundamentos de Física
- Stewart, J. Cálculo
