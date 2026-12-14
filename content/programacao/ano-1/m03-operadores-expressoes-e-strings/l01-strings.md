---
id: prog-1-03-01
titulo: Strings
objetivos:
  - "Manipular strings em Python: indexação, fatiamento, len, concatenação,
    métodos (upper, lower, strip, replace, split, find, count) e o operador in,
    sabendo que strings são imutáveis."
habilidades:
  - prog.py.strings
minutos: 25
status: publicado
fonte: docs/curriculo/completo-programacao.json (les_prog_013)
revisado_em: 2026-12-14
---

## Objetivo

- Manipular strings em Python: indexação, fatiamento, len, concatenação, métodos (upper, lower, strip, replace, split, find, count) e o operador in, sabendo que strings são imutáveis.

## Por que isso importa

Validar e-mails, formatar nomes, contar palavras de uma redação: quase todo app manipula texto. Strings têm ferramentas prontas para isso.

## Conhecimentos prévios

- Laço for (les_prog_008)
- Funções (les_prog_010)

## Explicação

Índices começam em 0; s[-1] é o último caractere. len(s) dá o tamanho.

Fatiamento: s[a:b] do índice a até b-1; s[::-1] inverte.

Métodos: upper(), lower(), strip() (tira espaços das pontas), replace(a, b), split() (vira lista), find(x) (posição ou -1), count(x).

'x' in s verifica se contém. Concatenação com +; repetição com *.

Strings são imutáveis: métodos devolvem nova string (s = s.upper()).

## Exemplos resolvidos

### s = 'Python'. Primeira letra, última e as três primeiras.

1. s[0] → 'P'
2. s[-1] → 'n'
3. s[:3] → 'Pyt'

## Prática guiada

Conte as palavras de frase = 'eu gosto de python'.

- split() divide por espaços
- len da lista

**Resposta:** len(frase.split()) → 4

## Erros comuns

- Achar que s.upper() altera s
- Esquecer que índice começa em 0

## Resumo

- índices e fatias
- métodos úteis
- imutáveis: guardar o retorno
