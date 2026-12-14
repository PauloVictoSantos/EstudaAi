---
id: prog-1-08-01
titulo: Dicionários e mapas
objetivos:
  - "Criar e manipular dicionários em Python (pares chave-valor): acessar,
    inserir, atualizar e remover itens, usar get, in, keys/values/items,
    percorrer, contar frequências e aninhar estruturas."
habilidades:
  - prog.py.dicionarios
minutos: 25
status: publicado
fonte: docs/curriculo/completo-programacao.json (les_prog_022)
revisado_em: 2026-12-14
---

## Objetivo

- Criar e manipular dicionários em Python (pares chave-valor): acessar, inserir, atualizar e remover itens, usar get, in, keys/values/items, percorrer, contar frequências e aninhar estruturas.

## Por que isso importa

Um cadastro de aluno (nome, idade, turma), um placar por jogador, a contagem de palavras de um texto: quando você busca por um nome e não por posição, use dicionários.

## Conhecimentos prévios

- Listas e arrays em profundidade (les_prog_021)

## Explicação

Criar: aluno = {'nome': 'Ana', 'idade': 15}. Chaves únicas e imutáveis (str, int, tupla).

Acessar: aluno['nome']; chave inexistente → KeyError; aluno.get('turma', 'sem turma') evita erro.

Inserir/atualizar: aluno['turma'] = '1A'. Remover: del aluno['idade'] ou pop('idade').

Percorrer: for k, v in d.items(); 'chave' in d verifica existência (O(1) em média).

Contagem: freq[p] = freq.get(p, 0) + 1. Estruturas aninhadas: lista de dicionários, dicionário de listas.

## Exemplos resolvidos

### Contar letras de 'banana'.

1. freq = {}
2. for c in 'banana': freq[c] = freq.get(c, 0) + 1
3. → {'b': 1, 'a': 3, 'n': 2}

## Prática guiada

Mostre nome e nota de notas = {'Ana': 9, 'Leo': 7}.

- for nome, nota in notas.items()

**Resposta:** for nome, nota in notas.items(): print(nome, nota)

## Erros comuns

- KeyError ao acessar chave ausente
- Usar lista como chave

## Resumo

- chave → valor
- get, in, items
- contagem e estruturas aninhadas
