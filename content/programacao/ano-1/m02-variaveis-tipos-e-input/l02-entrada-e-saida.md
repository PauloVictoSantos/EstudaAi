---
id: prog-1-02-02
titulo: Entrada e saída
objetivos:
  - Ler dados do usuário com input(), converter a entrada para número quando
    necessário e exibir resultados formatados com print(), separadores e
    f-strings.
habilidades:
  - prog.py.input
minutos: 25
status: publicado
fonte: docs/curriculo/completo-programacao.json (les_prog_003)
revisado_em: 2026-12-14
---

## Objetivo

- Ler dados do usuário com input(), converter a entrada para número quando necessário e exibir resultados formatados com print(), separadores e f-strings.

## Por que isso importa

Um programa útil conversa com o usuário: pergunta o nome, a idade, calcula algo e responde. input() recebe; print() responde.

## Conhecimentos prévios

- Variáveis e tipos (les_prog_002)

## Explicação

input('Mensagem: ') mostra a pergunta e devolve o que foi digitado, SEMPRE como str.

Para números: idade = int(input('Idade: ')) ou float(input(...)).

print com vírgulas separa valores com espaço: print('Idade:', idade).

f-strings: print(f'Olá, {nome}! Você tem {idade} anos.').

Parâmetros: sep e end — print('a','b',sep='-') → a-b; end='' evita a quebra de linha.

## Exemplos resolvidos

### Perguntar nome e ano de nascimento e mostrar a idade em 2026.

1. nome = input('Nome: ')
2. ano = int(input('Ano de nascimento: '))
3. print(f'{nome}, você faz {2026 - ano} anos em 2026.')

## Prática guiada

Leia dois números e mostre a soma.

- converter com int()
- somar

**Resposta:** a = int(input()); b = int(input()); print(a + b)

## Erros comuns

- Somar entradas sem converter ('2'+'3'='23')
- Esquecer o f da f-string

## Resumo

- input() devolve str
- converter com int/float
- f-strings e sep/end
