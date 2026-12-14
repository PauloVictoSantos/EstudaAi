---
id: prog-1-06-03
titulo: Decomposição de problemas
objetivos:
  - Dividir um problema em subproblemas menores, representar a solução em etapas
    (pseudocódigo) e implementar cada etapa como uma função em Python.
habilidades:
  - prog.py.funcoes
minutos: 25
status: publicado
fonte: docs/curriculo/completo-programacao.json (les_prog_012)
revisado_em: 2026-12-14
---

## Objetivo

- Dividir um problema em subproblemas menores, representar a solução em etapas (pseudocódigo) e implementar cada etapa como uma função em Python.

## Por que isso importa

'Fazer um boletim escolar' parece grande. Quebrado em partes — ler notas, calcular média, definir situação, mostrar relatório — fica simples.

## Conhecimentos prévios

- Funções (les_prog_010)
- Escopo (les_prog_011)

## Explicação

Decomposição: dividir o problema em partes independentes e menores.

Pseudocódigo: descrever os passos em linguagem simples antes de programar.

Cada parte vira uma função com nome claro (ler_notas, calcular_media).

Função principal (main) orquestra as partes.

Teste cada parte separadamente; reuse funções em outros problemas.

## Exemplos resolvidos

### Boletim: média de 3 notas e situação.

1. ler_notas() → lista
2. media(notas) → número
3. situacao(m) → 'Aprovado'/'Recuperação'
4. main(): chama as três e mostra

## Prática guiada

Decomponha 'calcular o troco de uma compra'.

- ler valores
- calcular diferença
- mostrar

**Resposta:** ler_valores(), calcular_troco(total, pago), mostrar(troco).

## Erros comuns

- Escrever tudo num bloco só
- Funções que fazem coisas demais

## Resumo

- dividir em partes
- pseudocódigo primeiro
- uma função por tarefa; main orquestra
