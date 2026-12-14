---
id: prog-1-06-02
titulo: Escopo
objetivos:
  - Distinguir variáveis locais e globais em Python, prever qual valor é usado
    em cada ponto do código, usar a palavra global com critério e preferir
    parâmetros e retorno.
habilidades:
  - prog.py.funcoes
minutos: 25
status: publicado
fonte: docs/curriculo/completo-programacao.json (les_prog_011)
revisado_em: 2026-12-14
---

## Objetivo

- Distinguir variáveis locais e globais em Python, prever qual valor é usado em cada ponto do código, usar a palavra global com critério e preferir parâmetros e retorno.

## Por que isso importa

Duas funções usam uma variável 'total'. É a mesma? Escopo define onde uma variável existe e quem pode vê-la — e evita bugs difíceis de achar.

## Conhecimentos prévios

- Funções: parâmetros e retorno (les_prog_010)

## Explicação

Variável local: criada dentro da função; só existe enquanto a função roda.

Variável global: criada fora de funções; pode ser lida dentro delas.

Atribuir a uma variável dentro da função cria uma local (mesmo que exista global com o mesmo nome).

global nome permite alterar a global dentro da função — use pouco.

Boa prática: passar dados por parâmetros e devolver com return (funções 'puras', fáceis de testar).

## Exemplos resolvidos

### x = 10
def f():
    x = 5
    print(x)
f(); print(x)

1. dentro de f, x local = 5 → imprime 5
2. fora, x global continua 10 → imprime 10

## Prática guiada

Reescreva sem global: contador = 0; def inc(): global contador; contador += 1

- receber valor e devolver

**Resposta:** def inc(c): return c + 1
contador = inc(contador)

## Erros comuns

- UnboundLocalError ao usar x += 1 sem global
- Abusar de variáveis globais

## Resumo

- local × global
- atribuição cria local
- prefira parâmetros e return
