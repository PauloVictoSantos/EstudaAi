---
id: prog-1-10-01
titulo: "Projeto: pequeno programa de console"
objetivos:
  - "Planejar e implementar um pequeno programa de console em Python (ex.:
    gerenciador de tarefas ou quiz) com menu em laço, funções para cada opção,
    listas para guardar dados, validação de entrada e mensagens claras."
habilidades:
  - prog.py.projeto
minutos: 25
status: publicado
fonte: docs/curriculo/completo-programacao.json (les_prog_020)
revisado_em: 2026-12-14
---

## Objetivo

- Planejar e implementar um pequeno programa de console em Python (ex.: gerenciador de tarefas ou quiz) com menu em laço, funções para cada opção, listas para guardar dados, validação de entrada e mensagens claras.

## Por que isso importa

Hora de juntar tudo: variáveis, condicionais, laços, funções e listas num programa útil — um gerenciador de tarefas que roda no terminal.

## Conhecimentos prévios

- Decomposição (les_prog_012)
- Listas (les_prog_014)
- Depuração (les_prog_015–016)

## Explicação

Planejamento: liste funcionalidades (adicionar, listar, concluir, sair) e decomponha em funções.

Menu: while True com opções numeradas; break na opção sair.

Dados: lista de tarefas (strings ou listas [texto, feito]).

Validação: verificar se a opção é válida e se o índice existe; tratar ValueError com try/except simples.

Testar cada opção, incluindo casos limite (lista vazia, índice inválido).

## Exemplos resolvidos

### Esqueleto do menu.

1. tarefas = []
2. while True:
3.     print('1-Adicionar 2-Listar 3-Sair')
4.     op = input('Opção: ')
5.     if op == '1': adicionar(tarefas)
6.     elif op == '2': listar(tarefas)
7.     elif op == '3': break
8.     else: print('Opção inválida')

## Prática guiada

Escreva listar(tarefas) com numeração a partir de 1.

- enumerate(tarefas, 1)

**Resposta:** def listar(t):
    for i, x in enumerate(t, 1): print(i, x)

## Erros comuns

- Esquecer o break e não conseguir sair
- Não validar índice antes de remover

## Resumo

- planejar e decompor
- menu com while True
- validar entradas e testar casos limite
