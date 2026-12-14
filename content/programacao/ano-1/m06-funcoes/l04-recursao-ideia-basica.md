---
id: prog-1-06-04
titulo: "Recursão: ideia básica"
objetivos:
  - Entender e escrever funções recursivas simples em Python identificando caso
    base e passo recursivo, rastrear chamadas (pilha) e comparar recursão com
    laços.
habilidades:
  - prog.py.funcoes
minutos: 25
status: publicado
fonte: docs/curriculo/completo-programacao.json (les_prog_019)
revisado_em: 2026-12-14
---

## Objetivo

- Entender e escrever funções recursivas simples em Python identificando caso base e passo recursivo, rastrear chamadas (pilha) e comparar recursão com laços.

## Por que isso importa

Bonecas russas: dentro de cada uma há outra menor, até a última. Recursão é uma função que resolve um problema chamando a si mesma para uma versão menor dele.

## Conhecimentos prévios

- Funções (les_prog_010)
- Exercícios de lógica com laços (les_prog_018)

## Explicação

Função recursiva: chama a si mesma.

Caso base: condição que para a recursão (sem ela → RecursionError).

Passo recursivo: reduz o problema e chama de novo (n → n-1).

Fatorial: fat(n) = 1 se n <= 1, senão n * fat(n-1).

Cada chamada fica na pilha até o caso base; depois os resultados voltam. Laços podem ser mais eficientes; recursão é natural para estruturas que se repetem (árvores, pastas).

## Exemplos resolvidos

### fat(4).

1. fat(4) = 4 * fat(3)
2. fat(3) = 3 * fat(2)
3. fat(2) = 2 * fat(1) = 2 * 1
4. volta: 2 → 6 → 24

## Prática guiada

Escreva soma(n) = 1 + 2 + … + n recursiva.

- caso base n == 0 → 0
- n + soma(n-1)

**Resposta:** def soma(n):
    if n == 0: return 0
    return n + soma(n - 1)

## Erros comuns

- Esquecer o caso base
- Passo que não se aproxima do caso base

## Resumo

- função que chama a si mesma
- caso base + passo recursivo
- pilha de chamadas; comparar com laço
