---
id: prog-2-06-02
titulo: Filas
objetivos:
  - Entender a estrutura fila (FIFO), implementá-la em Python com
    collections.deque (append/popleft), aplicar em simulações de atendimento e
    processamento em ordem, e comparar com pilhas.
habilidades:
  - prog.ed.lineares
minutos: 25
status: publicado
fonte: docs/curriculo/completo-programacao.json (les_prog_025)
revisado_em: 2026-12-14
---

## Objetivo

- Entender a estrutura fila (FIFO), implementá-la em Python com collections.deque (append/popleft), aplicar em simulações de atendimento e processamento em ordem, e comparar com pilhas.

## Por que isso importa

Fila do refeitório: quem chega primeiro é atendido primeiro. Impressoras, mensagens de chat e downloads também processam pedidos em fila.

## Conhecimentos prévios

- Pilhas (les_prog_024)

## Explicação

FIFO: First In, First Out — o primeiro a entrar é o primeiro a sair.

Operações: enqueue (entrar no fim), dequeue (sair do início), front (ver o primeiro).

Em Python, use collections.deque: from collections import deque; f = deque(); f.append(x); f.popleft().

list.pop(0) funciona, mas custa O(n); deque.popleft() é O(1).

Aplicações: atendimento, fila de impressão, buffers, busca em largura (BFS).

## Exemplos resolvidos

### Simular atendimento de Ana, Leo e Bia.

1. f = deque(['Ana','Leo','Bia'])
2. f.popleft() → 'Ana' atendida
3. f.append('Caio') → entra no fim
4. próxima: 'Leo'

## Prática guiada

Atenda todos os clientes da fila e mostre a ordem.

- while f:
- print(f.popleft())

**Resposta:** while f: print(f.popleft())

## Erros comuns

- Usar pop() (último) e virar pilha
- popleft em fila vazia (IndexError)

## Resumo

- FIFO
- deque: append / popleft
- atendimento, impressão, BFS
