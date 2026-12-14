---
id: prog-1-05-03
titulo: Laços aninhados
objetivos:
  - Escrever e rastrear laços aninhados (um laço dentro de outro) em Python para
    gerar tabelas, padrões e combinações, calculando o total de repetições.
habilidades:
  - prog.py.lacos
minutos: 25
status: publicado
fonte: docs/curriculo/completo-programacao.json (les_prog_009)
revisado_em: 2026-12-14
---

## Objetivo

- Escrever e rastrear laços aninhados (um laço dentro de outro) em Python para gerar tabelas, padrões e combinações, calculando o total de repetições.

## Por que isso importa

Uma tabuada completa (1 a 10 de cada número), um tabuleiro de xadrez ou todas as combinações de roupa: problemas em 'linhas e colunas' pedem laços aninhados.

## Conhecimentos prévios

- Laço for (les_prog_008)
- Laço while (les_prog_007)

## Explicação

O laço interno completa todas as voltas a cada volta do externo.

Total de repetições = voltas do externo × voltas do interno (ex.: 3 × 4 = 12).

Padrões: for i in range(1, 4): print('*' * i) ou com laço interno e end=''.

Variáveis distintas (i, j); o interno pode depender do externo: for j in range(i).

break no interno sai só do interno.

## Exemplos resolvidos

### Tabuadas de 1 a 3.

1. for i in range(1, 4):
2.     for j in range(1, 11):
3.         print(f'{i} x {j} = {i*j}')

## Prática guiada

Desenhe um quadrado 3×3 de '#'.

- externo = linhas
- interno = colunas com end=''
- print() para quebrar linha

**Resposta:** for i in range(3):
    for j in range(3): print('#', end='')
    print()

## Erros comuns

- Usar a mesma variável nos dois laços
- Esquecer o print() para quebrar a linha

## Resumo

- interno completa a cada volta do externo
- total = externo × interno
- linhas e colunas
