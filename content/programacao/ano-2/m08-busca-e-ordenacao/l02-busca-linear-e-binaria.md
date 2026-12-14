---
id: prog-2-08-02
titulo: Busca linear e binária
objetivos:
  - Implementar busca linear e busca binária em Python, saber quando cada uma se
    aplica (lista desordenada × ordenada), contar passos e comparar eficiência
    O(n) × O(log n).
habilidades:
  - prog.alg.ordenacao
minutos: 25
status: publicado
fonte: docs/curriculo/completo-programacao.json (les_prog_028)
revisado_em: 2026-12-14
---

## Objetivo

- Implementar busca linear e busca binária em Python, saber quando cada uma se aplica (lista desordenada × ordenada), contar passos e comparar eficiência O(n) × O(log n).

## Por que isso importa

Procurar um nome numa lista bagunçada exige olhar um por um. Num dicionário em ordem alfabética, você abre no meio e descarta metade a cada passo — é a busca binária.

## Conhecimentos prévios

- Ordenação básica (les_prog_027)

## Explicação

Busca linear: percorre do início ao fim comparando; funciona em qualquer lista; O(n).

Busca binária: exige lista ORDENADA; compara com o meio e descarta metade; O(log n).

Implementação binária: ini, fim = 0, len(l)-1; while ini <= fim: meio = (ini+fim)//2; ajustar ini ou fim.

1.000.000 elementos: linear até 1.000.000 comparações; binária ~20.

Python: x in lista (linear); módulo bisect faz busca binária em listas ordenadas.

## Exemplos resolvidos

### Buscar 7 em [1, 3, 5, 7, 9, 11] com busca binária.

1. meio = índice 2 (5): 7 > 5 → ini = 3
2. meio = índice 4 (9): 7 < 9 → fim = 3
3. meio = índice 3 (7): encontrado

## Prática guiada

Escreva a busca linear que devolve o índice ou -1.

- for i, x in enumerate(l)
- if x == alvo: return i

**Resposta:** def busca(l, alvo):
    for i, x in enumerate(l):
        if x == alvo: return i
    return -1

## Erros comuns

- Aplicar busca binária em lista desordenada
- Loop infinito por não atualizar ini/fim com meio ± 1

## Resumo

- linear: qualquer lista, O(n)
- binária: lista ordenada, O(log n)
- bisect e in
