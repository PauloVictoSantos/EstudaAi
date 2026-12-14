---
id: prog-2-08-01
titulo: Ordenação básica
objetivos:
  - Entender e implementar algoritmos de ordenação simples (bubble sort,
    selection sort, insertion sort), rastrear passos em pequenas listas,
    comparar com sorted/sort do Python e usar key e reverse.
habilidades:
  - prog.alg.ordenacao
minutos: 25
status: publicado
fonte: docs/curriculo/completo-programacao.json (les_prog_027)
revisado_em: 2026-12-14
---

## Objetivo

- Entender e implementar algoritmos de ordenação simples (bubble sort, selection sort, insertion sort), rastrear passos em pequenas listas, comparar com sorted/sort do Python e usar key e reverse.

## Por que isso importa

Ranking de pontuações, lista de alunos em ordem alfabética, produtos do mais barato ao mais caro: ordenar é uma das tarefas mais comuns da computação.

## Conhecimentos prévios

- Laços aninhados (les_prog_009)
- Tuplas e registros (les_prog_026)

## Explicação

Bubble sort: compara vizinhos e troca se estiverem fora de ordem; repete até não haver trocas. O(n²).

Selection sort: encontra o menor do restante e coloca na posição atual. O(n²).

Insertion sort: insere cada elemento na posição certa da parte já ordenada; bom para listas quase ordenadas. O(n²) no pior caso.

Python: lista.sort() (altera) e sorted(lista) (nova lista) usam Timsort, O(n log n).

key e reverse: sorted(alunos, key=lambda a: a['nota'], reverse=True); ordenação estável mantém a ordem de empates.

## Exemplos resolvidos

### Bubble sort em [3, 1, 2], primeira passada.

1. 3 > 1 → troca: [1, 3, 2]
2. 3 > 2 → troca: [1, 2, 3]
3. segunda passada sem trocas → fim

## Prática guiada

Ordene palavras pelo tamanho.

- key=len

**Resposta:** sorted(palavras, key=len)

## Erros comuns

- x = lista.sort() (devolve None)
- Laços com limites errados (IndexError em l[i+1])

## Resumo

- bubble, selection, insertion — O(n²)
- sorted/sort — O(n log n)
- key, reverse, estabilidade
