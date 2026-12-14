---
id: prog-5-08-02
titulo: "Big-O: comparando algoritmos"
objetivos:
  - Comparar algoritmos para um mesmo problema usando Big-O e medições (time),
    escolher estruturas de dados adequadas e reconhecer trocas entre tempo e
    memória.
habilidades:
  - prog.alg.complexidade
minutos: 25
status: publicado
fonte: docs/curriculo/completo-programacao.json (les_prog_030)
revisado_em: 2026-12-14
---

## Objetivo

- Comparar algoritmos para um mesmo problema usando Big-O e medições (time), escolher estruturas de dados adequadas e reconhecer trocas entre tempo e memória.

## Por que isso importa

Há várias formas de achar duplicatas numa lista: comparar todos com todos (O(n²)) ou usar um set (O(n)). Com 1 milhão de itens, a escolha decide entre segundos e horas.

## Conhecimentos prévios

- Big-O: ideia (les_prog_029)

## Explicação

Mesmo problema, algoritmos diferentes: duplicatas por pares O(n²) × com set O(n).

Medir: import time; t0 = time.perf_counter(); …; print(time.perf_counter() - t0).

Trocas tempo × memória: usar set/dict gasta mais memória para ganhar velocidade.

Para n pequeno, a diferença pode não importar; priorize clareza. Para n grande, Big-O manda.

Gargalos: otimize a parte que mais consome tempo (medir antes de otimizar).

## Exemplos resolvidos

### Tem duplicatas? Versão O(n).

1. vistos = set()
2. for x in l: if x in vistos: return True; vistos.add(x)
3. return False

## Prática guiada

Compare: soma de 1 a n com laço × fórmula n(n+1)/2.

- laço: O(n)
- fórmula: O(1)

**Resposta:** A fórmula é O(1), muito mais rápida para n grande.

## Erros comuns

- Otimizar sem medir
- Escolher algoritmo complexo para dados pequenos

## Resumo

- comparar por Big-O e por medição
- tempo × memória
- medir antes de otimizar
