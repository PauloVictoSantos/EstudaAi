---
id: prog-5-08-01
titulo: "Big-O: ideia"
objetivos:
  - Explicar a notação Big-O como medida de crescimento do custo de um algoritmo
    conforme o tamanho da entrada (n), reconhecer O(1), O(log n), O(n), O(n log
    n), O(n²) e estimar o Big-O de trechos simples de código.
habilidades:
  - prog.alg.complexidade
minutos: 25
status: publicado
fonte: docs/curriculo/completo-programacao.json (les_prog_029)
revisado_em: 2026-12-14
---

## Objetivo

- Explicar a notação Big-O como medida de crescimento do custo de um algoritmo conforme o tamanho da entrada (n), reconhecer O(1), O(log n), O(n), O(n log n), O(n²) e estimar o Big-O de trechos simples de código.

## Por que isso importa

Um programa roda bem com 100 alunos, mas trava com 1 milhão. Big-O prevê esse comportamento antes de acontecer, comparando como o trabalho cresce com o tamanho dos dados.

## Conhecimentos prévios

- Busca linear e binária (les_prog_028)
- Ordenação básica (les_prog_027)

## Explicação

Big-O descreve como o número de operações cresce com n, ignorando constantes e termos menores (3n + 5 → O(n)).

O(1): constante (acessar l[i]). O(log n): divide o problema (busca binária). O(n): um laço sobre os dados.

O(n log n): ordenações eficientes. O(n²): dois laços aninhados sobre os dados.

Laços em sequência somam (O(n) + O(n) = O(n)); aninhados multiplicam (O(n) × O(n) = O(n²)).

Normalmente analisamos o pior caso.

## Exemplos resolvidos

### Big-O de: for i in l: for j in l: print(i, j)

1. laço externo: n vezes
2. interno: n vezes para cada
3. total n × n → O(n²)

## Prática guiada

Big-O de: soma = 0; for x in l: soma += x; print(soma)

- um laço sobre n
- operações constantes

**Resposta:** O(n)

## Erros comuns

- Contar constantes (O(2n) em vez de O(n))
- Achar que dois laços em sequência dão O(n²)

## Resumo

- crescimento com n
- O(1) < O(log n) < O(n) < O(n log n) < O(n²)
- sequência soma; aninhado multiplica
