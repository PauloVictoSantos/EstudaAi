---
id: mat-1-02-07
titulo: Mínimo múltiplo comum (MMC)
objetivos:
  - Calcular o MMC listando múltiplos e pela fatoração
  - Resolver problemas de eventos que se repetem juntos
habilidades: [mat.div.mdc-mmc]
bncc: [EF06MA06]
minutos: 14
status: publicado
fonte: conteúdo próprio
licenca: CC BY 4.0
revisado_em: 2026-12-06
---

## Por que isso importa

Duas linhas de ônibus saem juntas do terminal: uma a cada 12 minutos, outra a cada 18. Quando sairão juntas de novo? Problemas de "coincidência" assim são resolvidos com o **MMC**, que também será essencial para somar frações.

## Explicação

### Definição

O **MMC** de dois ou mais números é o **menor múltiplo comum, diferente de zero**, entre eles.

### Método 1: listar múltiplos

MMC(4, 6):

- M(4) = 4, 8, **12**, 16, 20, **24**…
- M(6) = 6, **12**, 18, **24**…

Comuns: 12, 24, … → **MMC(4, 6) = 12**.

### Método 2: fatoração

Fatore cada número e pegue **todos os primos, cada um com o maior expoente**:

- $12 = 2^2 \times 3$
- $18 = 2 \times 3^2$
- MMC $= 2^2 \times 3^2 = 36$

### Atalhos

- Se um número é múltiplo do outro, o MMC é o maior: MMC(5, 20) = 20.
- Se os números não têm divisor comum além do 1, o MMC é o produto: MMC(4, 9) = 36.

## Exemplos resolvidos

### Os ônibus de 12 e 18 minutos

1. MMC(12, 18) = 36 (pela fatoração acima).
2. **Voltam a sair juntos 36 minutos depois.**

### MMC(6, 8, 10)

1. $6 = 2 \times 3$, $8 = 2^3$, $10 = 2 \times 5$.
2. Maior expoente de cada primo: $2^3 \times 3 \times 5$ = **120**.

## Erros comuns

- Responder o produto sempre: MMC(4, 6) é 12, não 24.
- Na fatoração, pegar o **menor** expoente (isso é MDC).
- Considerar o 0 como MMC.

## Dicas

- Liste os múltiplos do **maior** número e pare no primeiro que o menor divide.
- "Quando vão coincidir de novo?" → MMC.

## Glossário

- **Múltiplo comum**: múltiplo de todos os números ao mesmo tempo.
- **MMC**: o menor deles, diferente de zero.

## Resumo

- MMC = menor múltiplo comum não nulo.
- Fatoração: todos os primos, maior expoente.
- Problemas de coincidência e, depois, soma de frações.
