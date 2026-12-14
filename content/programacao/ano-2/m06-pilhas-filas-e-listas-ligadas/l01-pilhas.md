---
id: prog-2-06-01
titulo: Pilhas
objetivos:
  - Entender a estrutura de dados pilha (LIFO), implementá-la com lista em
    Python (append/pop), aplicar em problemas como desfazer, verificação de
    parênteses e inversão, e reconhecer a pilha de chamadas.
habilidades:
  - prog.ed.lineares
minutos: 25
status: publicado
fonte: docs/curriculo/completo-programacao.json (les_prog_024)
revisado_em: 2026-12-14
---

## Objetivo

- Entender a estrutura de dados pilha (LIFO), implementá-la com lista em Python (append/pop), aplicar em problemas como desfazer, verificação de parênteses e inversão, e reconhecer a pilha de chamadas.

## Por que isso importa

Pilha de pratos: o último colocado é o primeiro a sair. O 'Ctrl+Z' do editor, o botão voltar do navegador e as chamadas de função funcionam assim.

## Conhecimentos prévios

- Listas e arrays em profundidade (les_prog_021)
- Recursão (les_prog_019)

## Explicação

LIFO: Last In, First Out — o último a entrar é o primeiro a sair.

Operações: push (empilhar) → lista.append(x); pop (desempilhar) → lista.pop(); top/peek → lista[-1]; vazia → not lista.

append e pop no fim da lista são O(1).

Aplicações: desfazer (undo), histórico de navegação, verificar parênteses balanceados, avaliar expressões, inverter sequências.

A pilha de chamadas guarda funções em execução; recursão profunda demais causa stack overflow.

## Exemplos resolvidos

### Verificar se '(())' está balanceado.

1. '(' → empilha
2. '(' → empilha
3. ')' → desempilha
4. ')' → desempilha
5. pilha vazia no fim → balanceado

## Prática guiada

Inverta 'abc' usando pilha.

- empilhe cada letra
- desempilhe todas

**Resposta:** p = list('abc'); r = ''; while p: r += p.pop() → 'cba'

## Erros comuns

- pop em pilha vazia (IndexError)
- Usar pop(0) e virar fila sem querer

## Resumo

- LIFO
- append/pop/[-1]
- undo, parênteses, pilha de chamadas
