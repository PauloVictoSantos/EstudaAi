---
id: fis-4-03-02
titulo: Circuitos de corrente alternada
objetivos:
  - Relacionar valores de pico e eficazes de tensão senoidal, calcular
    reatâncias X_L = ωL e X_C = 1/(ωC), a impedância Z de circuito RLC série, a
    frequência de ressonância e o fator de potência, e aplicar a relação de
    espiras de um transformador ideal.
habilidades:
  - fis.uni.eletromag
minutos: 25
status: publicado
fonte: docs/curriculo/completo-fis.json (les_fis_090 v2)
revisado_em: 2026-12-14
---

## Objetivo

- Relacionar valores de pico e eficazes de tensão senoidal, calcular reatâncias X_L = ωL e X_C = 1/(ωC), a impedância Z de circuito RLC série, a frequência de ressonância e o fator de potência, e aplicar a relação de espiras de um transformador ideal.

## Por que isso importa

A tomada da sua casa fornece tensão alternada a 60 Hz. Rádios sintonizam estações por ressonância, e transformadores levam energia de usinas distantes com pouca perda.

## Conhecimentos prévios

- Indução (les_fis_072)
- Circuitos (les_fis_069)

## Explicação

Tensão alternada: v(t) = V_p·sen(ωt), com ω = 2πf. No Brasil, f = 60 Hz.

Valor eficaz: V_ef = V_p/√2. Os 127 V da tomada são eficazes; o pico é cerca de 180 V.

Resistor: tensão e corrente em fase.

Indutor: reatância X_L = ωL; a corrente atrasa 90° em relação à tensão.

Capacitor: reatância X_C = 1/(ωC); a corrente adianta 90°.

Impedância RLC série: Z = √(R² + (X_L − X_C)²), e I = V/Z.

Ressonância: X_L = X_C, ω₀ = 1/√(LC); a impedância é mínima (Z = R) e a corrente, máxima.

Potência média: P = V_ef·I_ef·cos φ, com fator de potência cos φ = R/Z.

Transformador ideal: V₂/V₁ = N₂/N₁ e V₁I₁ = V₂I₂; só funciona com corrente alternada.

Transmissão em alta tensão reduz a corrente e as perdas R·I² nos fios.

## Na prática

- tomada
- sintonia de rádio
- carregador
- linha de transmissão

## Comparações

- Pico × eficaz.
- Indutor × capacitor.
- Fora × em ressonância.

## Exemplos resolvidos

### RLC série: R = 30 Ω, X_L = 80 Ω, X_C = 40 Ω. Z?

1. X_L − X_C = 40.
2. R² = 900; 40² = 1 600.
3. Soma 2 500.
4. Z = √2 500.
5. Z = 50 Ω.

## Prática guiada

Transformador 100:10 espiras, entrada 220 V. Saída?

- Pista 1: V₂ = V₁·N₂/N₁.
- Pista 2: 220 · 10/100.
- Pista 3: V.

**Resposta:** 22 V

## Onde se usa

- Rede elétrica
- Rádio
- Fontes de alimentação

## Erros comuns

- Somar R e X diretamente.
- Usar pico como eficaz.
- Achar que transformador funciona em contínua.
- Esquecer ω = 2πf.

## Resumo

- V_ef = V_p/√2.
- X_L = ωL; X_C = 1/ωC.
- Z = √(R² + (X_L−X_C)²).
- ω₀ = 1/√LC.

## Referências

- Halliday, D.; Resnick, R. Fundamentos de Física
- Nussenzveig, H. M. Curso de Física Básica
