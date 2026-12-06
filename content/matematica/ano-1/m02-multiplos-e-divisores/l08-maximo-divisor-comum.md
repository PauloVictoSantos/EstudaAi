---
id: mat-1-02-08
titulo: Máximo divisor comum (MDC)
objetivos:
  - Calcular o MDC listando divisores e pela fatoração
  - Distinguir problemas de MDC e de MMC
habilidades: [mat.div.mdc-mmc]
bncc: [EF06MA06]
minutos: 14
status: publicado
fonte: conteúdo próprio
licenca: CC BY 4.0
revisado_em: 2026-12-06
---

## Por que isso importa

Você tem 24 balas de morango e 36 de uva e quer montar saquinhos **iguais**, o maior possível, sem sobrar nada. Quantos saquinhos? Problemas de "repartir no maior tamanho possível" são resolvidos com o **MDC**, que também simplifica frações de uma vez só.

## Explicação

### Definição

O **MDC** de dois ou mais números é o **maior divisor comum** entre eles.

### Método 1: listar divisores

MDC(24, 36):

- D(24) = 1, 2, 3, 4, 6, 8, **12**, 24
- D(36) = 1, 2, 3, 4, 6, 9, **12**, 18, 36

Comuns: 1, 2, 3, 4, 6, 12 → **MDC = 12**.

### Método 2: fatoração

Pegue **só os primos comuns, cada um com o menor expoente**:

- $24 = 2^3 \times 3$
- $36 = 2^2 \times 3^2$
- MDC $= 2^2 \times 3 = 12$

### MDC × MMC

| Pergunta | Ferramenta |
| --- | --- |
| "maior tamanho possível", "repartir sem sobra" | **MDC** |
| "quando coincidem de novo", "menor quantidade que dá para os dois" | **MMC** |

Curiosidade: para dois números, MDC × MMC = produto dos números ($12 \times 72 = 24 \times 36$).

## Exemplos resolvidos

### Saquinhos de balas

1. MDC(24, 36) = 12 saquinhos.
2. Cada um com **2 de morango e 3 de uva** (24 ÷ 12 e 36 ÷ 12).

### MDC(15, 28)

1. $15 = 3 \times 5$, $28 = 2^2 \times 7$: nenhum primo comum.
2. **MDC = 1** (são "primos entre si").

## Erros comuns

- Pegar o maior expoente na fatoração (isso é MMC).
- Achar que o MDC pode ser maior que o menor dos números.
- Usar MDC em problema de "quando vão se encontrar".

## Dicas

- O MDC sempre divide os dois números.
- Se o menor divide o maior, ele é o MDC: MDC(8, 40) = 8.

## Glossário

- **Divisor comum**: divide todos os números ao mesmo tempo.
- **Primos entre si**: números com MDC igual a 1.

## Resumo

- MDC = maior divisor comum.
- Fatoração: só primos comuns, menor expoente.
- MDC → repartir no maior tamanho; MMC → coincidências.
