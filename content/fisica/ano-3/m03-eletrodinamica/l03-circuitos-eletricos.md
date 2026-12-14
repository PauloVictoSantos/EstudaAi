---
id: fis-3-03-03
titulo: Circuitos elétricos
objetivos:
  - Modelar um gerador real pela força eletromotriz ε e resistência interna r,
    aplicar U = ε − r·i e a lei de Pouillet i = ε/(R + r), posicionar
    corretamente amperímetros e voltímetros e aplicar as leis dos nós e das
    malhas de Kirchhoff.
habilidades:
  - fis.ele.eletrodinamica
minutos: 25
status: publicado
fonte: docs/curriculo/completo-fis.json (les_fis_069 v2)
revisado_em: 2026-12-14
---

## Objetivo

- Modelar um gerador real pela força eletromotriz ε e resistência interna r, aplicar U = ε − r·i e a lei de Pouillet i = ε/(R + r), posicionar corretamente amperímetros e voltímetros e aplicar as leis dos nós e das malhas de Kirchhoff.

## Por que isso importa

Uma pilha nova marca 1,5 V no multímetro, mas ao ligar um motor a tensão cai. Parte da energia se perde dentro da própria pilha. Entender o gerador real é o primeiro passo para analisar circuitos.

## Conhecimentos prévios

- Associação de resistores (les_fis_067)
- Potência elétrica (les_fis_068)

## Explicação

Gerador transforma outra energia (química, mecânica) em energia elétrica. Sua força eletromotriz ε é a tensão sem corrente.

Gerador real tem resistência interna r. Tensão nos terminais: U = ε − r·i.

Lei de Pouillet (circuito simples): i = ε/(R + r), com R a resistência externa equivalente.

Curto-circuito no gerador: R = 0, i_cc = ε/r (corrente máxima).

Amperímetro mede corrente: ligado em série e com resistência quase nula.

Voltímetro mede tensão: ligado em paralelo e com resistência muito alta.

Lei dos nós (Kirchhoff): a soma das correntes que chegam a um nó é igual à soma das que saem (conservação da carga).

Lei das malhas: numa malha fechada, a soma das tensões (ganhos e quedas) é zero (conservação da energia).

Rendimento do gerador: η = U/ε.

## Na prática

- pilha
- bateria de carro
- multímetro
- circuito de lanterna

## Comparações

- ε × U.
- Amperímetro × voltímetro.
- Nós × malhas.

## Exemplos resolvidos

### Pilha de ε = 12 V e r = 1 Ω liga um resistor de 5 Ω. Ache i e U.

1. i = ε/(R + r).
2. 12/6 = 2 A.
3. U = ε − r·i.
4. 12 − 2.
5. U = 10 V.

## Prática guiada

Num nó chegam 3 A e 2 A; sai uma corrente. Quanto?

- Pista 1: entra = sai.
- Pista 2: 3 + 2.
- Pista 3: A.

**Resposta:** 5 A

## Onde se usa

- Eletrônica
- Automóveis
- Instrumentação

## Erros comuns

- Ligar amperímetro em paralelo.
- Esquecer a resistência interna.
- Confundir ε com U.
- Errar sinais na malha.

## Resumo

- U = ε − ri.
- i = ε/(R + r).
- Amperímetro em série; voltímetro em paralelo.
- Nós e malhas.

## Referências

- Halliday, D.; Resnick, R. Fundamentos de Física
- Hewitt, P. Física Conceitual
