---
id: prog-1-09-02
titulo: "Depuração: isolar o problema"
objetivos:
  - "Isolar bugs com estratégias sistemáticas: reproduzir o erro, reduzir o
    caso, testar hipóteses uma de cada vez, comentar partes (busca binária no
    código), usar asserts e explicar o código em voz alta (rubber duck)."
habilidades:
  - prog.py.excecoes
minutos: 25
status: publicado
fonte: docs/curriculo/completo-programacao.json (les_prog_016)
revisado_em: 2026-12-14
---

## Objetivo

- Isolar bugs com estratégias sistemáticas: reproduzir o erro, reduzir o caso, testar hipóteses uma de cada vez, comentar partes (busca binária no código), usar asserts e explicar o código em voz alta (rubber duck).

## Por que isso importa

Em programas maiores, o erro pode estar em qualquer lugar. Em vez de procurar às cegas, depurar é como investigar: hipótese, teste, conclusão.

## Conhecimentos prévios

- Depuração: ler erros e inspecionar valores (les_prog_015)

## Explicação

Reproduzir: encontre uma entrada que sempre causa o erro.

Reduzir: diminua a entrada e o código até o menor caso que ainda falha.

Uma hipótese por vez: mude uma coisa, teste, observe.

Busca binária: comente/desative metade do código para descobrir em que parte está o problema.

assert condição, 'mensagem' verifica suposições; rubber duck: explicar linha a linha revela incoerências. Teste funções isoladamente.

## Exemplos resolvidos

### media([]) quebra, media([7,8]) funciona.

1. reproduzir: lista vazia
2. hipótese: divisão por len = 0
3. teste: print(len(l)) → 0
4. correção: if not l: return 0

## Prática guiada

Use assert para garantir que nota esteja entre 0 e 10.

- assert 0 <= nota <= 10

**Resposta:** assert 0 <= nota <= 10, 'nota inválida'

## Erros comuns

- Mudar várias coisas ao mesmo tempo
- Não conseguir reproduzir antes de corrigir

## Resumo

- reproduzir e reduzir
- uma hipótese por vez
- busca binária, assert, rubber duck
