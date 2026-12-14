---
id: fis-5-02-01
titulo: "Laboratório: incertezas"
objetivos:
  - Estimar a incerteza de leitura de instrumentos, distinguir avaliações tipo A
    e tipo B, propagar incertezas relativas em produtos, quocientes e potências,
    obter grandezas pelo coeficiente angular de uma reta ajustada e decidir se
    um resultado é compatível com um valor de referência.
habilidades:
  - fis.lab.experimental
minutos: 25
status: rejeitado
fonte: docs/curriculo/completo-fis.json (les_fis_099 v2)
revisado_em: null
---

## Objetivo

- Estimar a incerteza de leitura de instrumentos, distinguir avaliações tipo A e tipo B, propagar incertezas relativas em produtos, quocientes e potências, obter grandezas pelo coeficiente angular de uma reta ajustada e decidir se um resultado é compatível com um valor de referência.

## Por que isso importa

Medir g com um pêndulo dá 9,7 ou 9,9 m/s²? Sem incerteza, não dá para dizer se o experimento funcionou. Com ela, o número ganha significado e pode ser comparado com a teoria.

## Conhecimentos prévios

- Incerteza de medida em saúde (les_fis_084)
- Métodos matemáticos (les_fis_098)

## Explicação

Incerteza de leitura: em instrumento analógico, costuma-se usar metade da menor divisão; em digital, uma unidade do último dígito.

Tipo A: avaliada estatisticamente por repetições, como o desvio padrão da média σ/√n.

Tipo B: avaliada por outras informações, como o manual do fabricante ou a resolução do aparelho.

Em somas e subtrações, somam-se as incertezas absolutas (ou em quadratura, numa análise mais rigorosa).

Em produtos e quocientes, somam-se as incertezas relativas.

Em potências, a incerteza relativa é multiplicada pelo expoente: se y = xⁿ, δy/y = n·δx/x.

Linearização: transformar uma relação em reta; no pêndulo, T² = (4π²/g)·L.

O coeficiente angular da reta ajustada dá a grandeza procurada, com incerteza do ajuste.

Compatibilidade: o resultado é compatível com a referência se a diferença for menor que cerca de duas vezes a incerteza.

Algarismos significativos: a incerteza tem 1 ou 2 algarismos e o valor é arredondado na mesma casa.

## Na prática

- pêndulo
- régua
- cronômetro
- multímetro

## Comparações

- Tipo A × tipo B.
- Absoluta × relativa.
- Compatível × incompatível.

## Exemplos resolvidos

### Área de um quadrado de lado 10,0 ± 0,1 cm. Incerteza relativa?

1. A = L².
2. δL/L = 1%.
3. Expoente 2.
4. δA/A = 2%.
5. A = 100 ± 2 cm².

## Prática guiada

Régua com menor divisão 1 mm. Incerteza de leitura?

- Pista 1: analógico.
- Pista 2: metade da divisão.
- Pista 3: mm.

**Resposta:** 0,5 mm

## Onde se usa

- Laboratório didático
- Metrologia
- Pesquisa

## Erros comuns

- Somar incertezas absolutas em produtos.
- Esquecer o expoente na potência.
- Dar incerteza com muitos algarismos.
- Declarar incompatível sem considerar a incerteza.

## Resumo

- Leitura: meia divisão.
- Produto: relativas somam.
- Potência: n·relativa.
- Compatível: |Δ| < 2σ.

## Referências

- Vuolo, J. H. Fundamentos da Teoria de Erros
- Taylor, J. R. Introdução à Análise de Erros
