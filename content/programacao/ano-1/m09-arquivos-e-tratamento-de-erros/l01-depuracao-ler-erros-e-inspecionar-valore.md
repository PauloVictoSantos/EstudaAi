---
id: prog-1-09-01
titulo: "Depuração: ler erros e inspecionar valores"
objetivos:
  - Ler mensagens de erro (traceback) do Python identificando tipo, linha e
    causa, distinguir erros de sintaxe, de execução e de lógica, e inspecionar
    valores com print e type para encontrar o problema.
habilidades:
  - prog.py.excecoes
minutos: 25
status: publicado
fonte: docs/curriculo/completo-programacao.json (les_prog_015)
revisado_em: 2026-12-14
---

## Objetivo

- Ler mensagens de erro (traceback) do Python identificando tipo, linha e causa, distinguir erros de sintaxe, de execução e de lógica, e inspecionar valores com print e type para encontrar o problema.

## Por que isso importa

Todo programador erra. A diferença é saber ler a mensagem de erro: ela diz o tipo, a linha e muitas vezes a causa — é uma pista, não um castigo.

## Conhecimentos prévios

- Listas básicas (les_prog_014)
- Funções (les_prog_010)

## Explicação

Traceback: leia de baixo para cima; a última linha traz o tipo e a mensagem (ex.: ZeroDivisionError: division by zero).

A linha indicada (line 7) mostra onde o erro foi detectado; a causa pode estar antes.

Tipos comuns: SyntaxError (escrita), NameError (nome não definido), TypeError (tipos incompatíveis), ValueError (valor inválido), IndexError (índice fora), KeyError, ZeroDivisionError, IndentationError.

Erro de lógica: o programa roda mas dá resultado errado — não gera mensagem.

Inspecionar: print(f'{x=}') ou print(x, type(x)) em pontos-chave para ver valores reais.

## Exemplos resolvidos

### Traceback termina em: TypeError: can only concatenate str (not "int") to str — linha 3: print('Idade: ' + idade).

1. tipo: TypeError
2. causa: somar texto com número
3. correção: print('Idade: ' + str(idade)) ou f-string

## Prática guiada

media = soma / qtd dá ZeroDivisionError. Como investigar?

- print(qtd) antes da divisão

**Resposta:** qtd vale 0; tratar caso de lista vazia antes de dividir.

## Erros comuns

- Ignorar a mensagem e mudar código ao acaso
- Ler só a primeira linha do traceback

## Resumo

- traceback: última linha = tipo + causa
- sintaxe × execução × lógica
- print/type para inspecionar
