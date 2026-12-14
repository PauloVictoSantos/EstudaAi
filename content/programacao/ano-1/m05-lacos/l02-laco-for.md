---
id: prog-1-05-02
titulo: Laço for
objetivos:
  - Usar for com range() e com sequências (strings, listas) em Python, controlar
    início, fim e passo, e escolher entre for e while.
habilidades:
  - prog.py.lacos
minutos: 25
status: publicado
fonte: docs/curriculo/completo-programacao.json (les_prog_008)
revisado_em: 2026-12-14
---

## Objetivo

- Usar for com range() e com sequências (strings, listas) em Python, controlar início, fim e passo, e escolher entre for e while.

## Por que isso importa

Mostrar a tabuada, percorrer as letras de um nome, somar as notas de uma lista: quando se sabe o que percorrer, o for é mais simples que o while.

## Conhecimentos prévios

- Laço while (les_prog_007)

## Explicação

for variável in sequência: repete para cada elemento.

range(n) → 0 a n-1; range(a, b) → a a b-1; range(a, b, passo).

Percorrer strings: for letra in 'Ana': print(letra).

Percorrer listas: for nota in [7, 8, 9]: soma += nota.

break e continue também funcionam; for com contador implícito evita laço infinito.

## Exemplos resolvidos

### Tabuada do 7.

1. for i in range(1, 11):
2.     print(f'7 x {i} = {7*i}')

## Prática guiada

Conte quantas vogais há em uma palavra.

- for letra in palavra
- if letra in 'aeiou': c += 1

**Resposta:** c guarda o número de vogais.

## Erros comuns

- Achar que range(5) inclui o 5
- Modificar a variável do for esperando mudar a repetição

## Resumo

- for … in sequência
- range(início, fim, passo) — fim exclusivo
- strings e listas
