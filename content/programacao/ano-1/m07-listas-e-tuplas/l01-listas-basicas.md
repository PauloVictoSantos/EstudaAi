---
id: prog-1-07-01
titulo: Listas básicas
objetivos:
  - "Criar e manipular listas em Python: acessar por índice, alterar, adicionar
    (append, insert), remover (remove, pop), ordenar (sort, sorted), percorrer
    com for e usar len, sum, min, max e in."
habilidades:
  - prog.py.listas
minutos: 25
status: publicado
fonte: docs/curriculo/completo-programacao.json (les_prog_014)
revisado_em: 2026-12-14
---

## Objetivo

- Criar e manipular listas em Python: acessar por índice, alterar, adicionar (append, insert), remover (remove, pop), ordenar (sort, sorted), percorrer com for e usar len, sum, min, max e in.

## Por que isso importa

As notas de uma turma, a lista de compras, os itens de um inventário de jogo: guardar vários valores juntos é o papel das listas.

## Conhecimentos prévios

- Strings (les_prog_013)

## Explicação

Criar: notas = [7, 8.5, 6]; vazia: []. Índices como em strings (0, -1).

Listas são mutáveis: notas[0] = 9 altera o elemento.

Adicionar: append(x) no fim; insert(i, x) na posição i. Remover: remove(x) (pelo valor), pop() (último) ou pop(i).

Ordenar: lista.sort() altera a lista; sorted(lista) devolve nova lista.

Funções: len, sum, min, max; x in lista; percorrer com for item in lista.

## Exemplos resolvidos

### Média das notas [7, 8, 9].

1. soma = sum(notas) → 24
2. media = soma / len(notas) → 8.0

## Prática guiada

Adicione 'leite' à lista de compras e remova 'pão'.

- append
- remove

**Resposta:** compras.append('leite'); compras.remove('pão')

## Erros comuns

- IndexError ao acessar índice inexistente
- x = lista.sort() (sort devolve None)

## Resumo

- índices e mutabilidade
- append/insert/remove/pop
- sort × sorted; len, sum, min, max
