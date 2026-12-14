---
id: prog-1-07-02
titulo: Listas e arrays em profundidade
objetivos:
  - Usar recursos avançados de listas em Python — fatiamento com passo, list
    comprehensions, listas aninhadas (matrizes), cópia rasa × referência,
    métodos index/count/extend/reverse — e entender o custo de operações comuns.
habilidades:
  - prog.py.listas
minutos: 25
status: publicado
fonte: docs/curriculo/completo-programacao.json (les_prog_021)
revisado_em: 2026-12-14
---

## Objetivo

- Usar recursos avançados de listas em Python — fatiamento com passo, list comprehensions, listas aninhadas (matrizes), cópia rasa × referência, métodos index/count/extend/reverse — e entender o custo de operações comuns.

## Por que isso importa

Uma planilha de notas (alunos × provas), um tabuleiro de jogo ou pixels de uma imagem são listas de listas. Dominar listas a fundo evita bugs clássicos como 'alterei uma cópia e mudou o original'.

## Conhecimentos prévios

- Listas básicas (les_prog_014)
- Laços aninhados (les_prog_009)

## Explicação

Fatiamento: l[a:b:passo]; l[::-1] inverte; l[:] copia.

List comprehension: [x*2 for x in l if x > 0] cria listas de forma concisa.

Listas aninhadas: m = [[1,2],[3,4]]; m[1][0] → 3; percorrer com laços aninhados.

Referência × cópia: b = a aponta para a mesma lista; b = a.copy() ou a[:] cria cópia rasa; listas internas continuam compartilhadas (use copy.deepcopy).

Custos: acesso por índice O(1); append O(1); insert(0)/remove/in O(n).

## Exemplos resolvidos

### Quadrados dos pares de 1 a 10.

1. [x**2 for x in range(1, 11) if x % 2 == 0]
2. → [4, 16, 36, 64, 100]

## Prática guiada

Crie uma matriz 3×3 de zeros sem o bug de referência.

- evite [[0]*3]*3
- use comprehension

**Resposta:** m = [[0]*3 for _ in range(3)]

## Erros comuns

- [[0]*3]*3 (linhas compartilhadas)
- Achar que b = a copia a lista

## Resumo

- fatias com passo; comprehensions
- matrizes = listas de listas
- referência × cópia; custos
