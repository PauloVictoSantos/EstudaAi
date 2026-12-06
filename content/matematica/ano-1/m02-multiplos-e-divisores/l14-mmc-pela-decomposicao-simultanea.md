---
id: mat-1-02-14
titulo: MMC pela decomposição simultânea
objetivos:
  - Calcular o MMC de dois ou três números dividindo-os ao mesmo tempo
  - Comparar esse método com a listagem de múltiplos
habilidades: [mat.div.mdc-mmc]
bncc: [EF06MA05, EF06MA06]
minutos: 15
status: publicado
fonte: conteúdo próprio
licenca: CC BY 4.0
revisado_em: 2026-12-06
---

## Por que isso importa

Listar múltiplos funciona para números pequenos, mas para MMC(18, 24, 40) a lista fica enorme. A **decomposição simultânea** divide todos os números juntos pelos primos e dá o MMC em poucas linhas.

## Explicação

### O dispositivo prático

Escreva os números lado a lado e divida por primos (do menor para o maior) **enquanto algum deles for divisível**. Quem não for divisível desce igual.

| 18, 24 | 2 |
| --- | --- |
| 9, 12 | 2 |
| 9, 6 | 2 |
| 9, 3 | 3 |
| 3, 1 | 3 |
| 1, 1 | |

MMC(18, 24) = $2 \times 2 \times 2 \times 3 \times 3 = 72$.

### Regras

- Use sempre primos: 2, 3, 5, 7…
- Pare quando todos os números virarem 1.
- O MMC é o **produto de todos os divisores** da coluna da direita.

### Atalhos

- Se um número é múltiplo do outro, o MMC é o maior: MMC(6, 18) = 18.
- Se os números são primos entre si, o MMC é o produto: MMC(4, 9) = 36.

## Exemplos resolvidos

### MMC(12, 15, 20)

| 12, 15, 20 | 2 |
| --- | --- |
| 6, 15, 10 | 2 |
| 3, 15, 5 | 3 |
| 1, 5, 5 | 5 |
| 1, 1, 1 | |

MMC = $2 \times 2 \times 3 \times 5 = 60$.

## Erros comuns

- Parar quando só um número chega a 1.
- Dividir por números que não são primos (como 4 ou 6).
- Multiplicar só alguns divisores da coluna.

## Dicas

- Confira: o MMC tem de ser divisível por todos os números.
- O MMC nunca é menor que o maior dos números.

## Glossário

- **Dispositivo prático**: tabela em que os números são divididos juntos pelos primos.

## Resumo

- Divida todos juntos por primos até virar tudo 1.
- MMC = produto da coluna de primos.
- Múltiplo do outro → MMC é o maior; primos entre si → produto.
