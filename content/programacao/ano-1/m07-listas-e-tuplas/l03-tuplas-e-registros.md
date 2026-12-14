---
id: prog-1-07-03
titulo: Tuplas e registros
objetivos:
  - Usar tuplas em Python como sequências imutáveis e registros
    (empacotamento/desempacotamento, retorno múltiplo, chaves de dicionário), e
    representar registros com namedtuple e dataclass.
habilidades:
  - prog.py.listas
minutos: 25
status: publicado
fonte: docs/curriculo/completo-programacao.json (les_prog_026)
revisado_em: 2026-12-14
---

## Objetivo

- Usar tuplas em Python como sequências imutáveis e registros (empacotamento/desempacotamento, retorno múltiplo, chaves de dicionário), e representar registros com namedtuple e dataclass.

## Por que isso importa

Uma coordenada (x, y), uma data (dia, mês, ano) ou um aluno (nome, idade, turma) são registros de dados fixos. Tuplas e dataclasses representam isso com clareza.

## Conhecimentos prévios

- Filas (les_prog_025)
- Dicionários (les_prog_022)

## Explicação

Tupla: t = (1, 2, 3); imutável (t[0] = 9 dá erro); tupla de 1 elemento: (5,).

Desempacotamento: x, y = (3, 4); troca: a, b = b, a.

Retorno múltiplo: return minimo, maximo devolve uma tupla.

Tuplas podem ser chaves de dicionário e elementos de set (listas não).

Registros nomeados: namedtuple('Ponto', 'x y') → p.x; @dataclass class Aluno: nome: str; idade: int → campos com nome e tipo.

## Exemplos resolvidos

### Função que devolve mínimo e máximo de uma lista.

1. def extremos(l): return min(l), max(l)
2. mn, mx = extremos([3, 9, 1])
3. mn = 1, mx = 9

## Prática guiada

Troque os valores de a e b sem variável auxiliar.

- desempacotamento

**Resposta:** a, b = b, a

## Erros comuns

- (5) não é tupla — é int
- Tentar alterar elemento de tupla

## Resumo

- tupla = sequência imutável
- desempacotar e retorno múltiplo
- namedtuple e dataclass para registros
