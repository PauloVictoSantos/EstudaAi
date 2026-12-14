---
id: prog-1-08-02
titulo: Conjuntos
objetivos:
  - Usar conjuntos (set) em Python para guardar elementos únicos, remover
    duplicatas, testar pertinência rapidamente e aplicar operações de união,
    interseção, diferença e diferença simétrica.
habilidades:
  - prog.py.dicionarios
minutos: 25
status: publicado
fonte: docs/curriculo/completo-programacao.json (les_prog_023)
revisado_em: 2026-12-14
---

## Objetivo

- Usar conjuntos (set) em Python para guardar elementos únicos, remover duplicatas, testar pertinência rapidamente e aplicar operações de união, interseção, diferença e diferença simétrica.

## Por que isso importa

Quais alunos fazem Matemática E Inglês? Quais tags um post tem, sem repetir? Conjuntos resolvem esses problemas em uma linha.

## Conhecimentos prévios

- Dicionários e mapas (les_prog_022)
- Conjuntos na matemática

## Explicação

set guarda elementos únicos e sem ordem: s = {1, 2, 3}; vazio: set() (não {}).

Remover duplicatas: set([1, 1, 2]) → {1, 2}.

add(x), remove(x) (erro se não existe), discard(x) (sem erro); x in s é O(1) em média.

Operações: a | b (união), a & b (interseção), a - b (diferença), a ^ b (diferença simétrica).

Elementos devem ser imutáveis; sets não têm índice (s[0] dá erro).

## Exemplos resolvidos

### Alunos em mat = {'Ana','Leo','Bia'} e ing = {'Leo','Bia','Caio'}.

1. mat & ing → {'Leo','Bia'} (as duas)
2. mat | ing → todos os 4
3. mat - ing → {'Ana'}

## Prática guiada

Quantas palavras diferentes há em 'a b a c b'?

- split
- set
- len

**Resposta:** len(set('a b a c b'.split())) → 3

## Erros comuns

- Criar set vazio com {} (vira dicionário)
- Tentar acessar s[0]

## Resumo

- elementos únicos, sem ordem
- | & - ^
- set() vazio; in rápido
