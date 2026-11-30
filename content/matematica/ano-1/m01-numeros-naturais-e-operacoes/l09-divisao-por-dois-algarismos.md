---
id: mat-1-01-09
titulo: Divisão por números de dois algarismos
objetivos:
  - "Dividir por números de dois algarismos usando estimativas"
  - "Conferir a divisão com: dividendo = divisor × quociente + resto"
habilidades: [mat.nat.operacoes]
bncc: [EF06MA03]
minutos: 14
status: publicado
fonte: conteúdo próprio
licenca: CC BY 4.0
revisado_em: 2026-11-25
---

## Por que isso importa

Dividir uma conta entre 12 pessoas, calcular parcelas de 24 meses ou descobrir quantas caixas de 36 unidades cabem num pedido: tudo isso é divisão por dois algarismos.

## Explicação

### A ideia é a mesma

Dividir por 23 é igual a dividir por 3: você procura quantas vezes o divisor "cabe" no dividendo. A diferença é que, com dois algarismos, a tabuada não basta. Você precisa **estimar**.

### Estimar arredondando o divisor

Para descobrir quantas vezes 23 cabe em 98, arredonde 23 para 20 e pense: "20 cabe quantas vezes em 98?". Cabe 4 vezes ($4 \times 20 = 80$).

Agora teste com o divisor de verdade: $4 \times 23 = 92$. Como 92 ≤ 98, o 4 serve. Sobra $98 - 92 = 6$.

### Se a estimativa errar

- Se o produto **passar** do número, diminua 1 e teste de novo.
- Se o que sobrou for **maior ou igual ao divisor**, aumente 1.

Exemplo: em $85 \div 17$, arredondando 17 para 20 você estima 4. Mas $4 \times 17 = 68$ e sobram 17, que é igual ao divisor. Então o certo é 5 ($5 \times 17 = 85$, resto 0).

### Números maiores: passo a passo

Em $672 \div 21$:

1. 21 não cabe em 6. Pegue **67**.
2. 21 cabe 3 vezes em 67 ($3 \times 21 = 63$). Sobra 4.
3. "Desça" o 2: fica **42**.
4. 21 cabe 2 vezes em 42. Sobra 0.

Resultado: **32**.

### Sempre confira

$\text{divisor} \times \text{quociente} + \text{resto} = \text{dividendo}$, e o resto precisa ser **menor que o divisor**.

## Exemplo resolvido

Calcule $935 \div 42$.

1. **Pegue o primeiro pedaço em que 42 cabe:** em 9 não cabe, então use 93, porque o divisor precisa caber no pedaço.
2. **Estime:** 42 ≈ 40, e 40 cabe 2 vezes em 93. Teste: $2 \times 42 = 84$ ≤ 93. Sobra $93 - 84 = 9$.
3. **Desça o 5:** fica 95, porque cada algarismo do dividendo entra uma vez.
4. **Estime de novo:** 40 cabe 2 vezes em 95. Teste: $2 \times 42 = 84$. Sobra $95 - 84 = 11$.
5. **Confira:** $42 \times 22 + 11 = 924 + 11 = 935$ ✓, e 11 < 42. Quociente **22**, resto **11**.

## Resumo

- Para estimar, arredonde o divisor para a dezena mais próxima.
- Se o produto passar, diminua 1; se o resto for maior ou igual ao divisor, aumente 1.
- Confira sempre: divisor × quociente + resto = dividendo, com resto menor que o divisor.
