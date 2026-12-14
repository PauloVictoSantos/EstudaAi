---
id: mat-3-07-01
titulo: Princípio multiplicativo
objetivos:
  - Contar possibilidades de eventos sucessivos multiplicando o número de opções
    de cada etapa, com e sem restrições e repetições.
habilidades:
  - mat.comb.contagem
minutos: 25
status: publicado
fonte: docs/curriculo/completo-matematica.json (les_mat_073 v2)
revisado_em: 2026-12-14
---

## Objetivo

- Contar possibilidades de eventos sucessivos multiplicando o número de opções de cada etapa, com e sem restrições e repetições.

## Por que isso importa

Quantas senhas de 4 dígitos existem? Quantos looks dá para montar com 3 camisetas e 2 calças? Listar tudo seria cansativo; o princípio multiplicativo conta sem listar, e é a base de toda a análise combinatória.

## Conhecimentos prévios

- Probabilidade simples (les_mat_051)
- Multiplicação

## Explicação

Se uma decisão tem m opções e, para cada uma, a seguinte tem n opções, o total de resultados é m · n. Com mais etapas, multiplicamos todas.

Exemplo: 3 camisetas e 2 calças dão 3 · 2 = 6 combinações. Uma árvore de possibilidades mostra isso visualmente.

Com repetição permitida, cada etapa tem as mesmas opções: senhas de 4 dígitos com repetição são 10 · 10 · 10 · 10 = 10.000.

Sem repetição, as opções diminuem a cada etapa: 4 dígitos distintos são 10 · 9 · 8 · 7 = 5.040.

Com restrições, comece pela etapa mais restrita. Para números de 3 algarismos, o primeiro não pode ser 0: 9 · 10 · 10 = 900.

Erros comuns: somar em vez de multiplicar etapas sucessivas, esquecer que o primeiro algarismo não pode ser zero e não reduzir as opções quando não há repetição.

## Na prática

- 3 camisetas × 2 calças = 6
- Placas: 26³ · 10⁴

## Comparações

- Com repetição × sem repetição.
- Somar (ou) × multiplicar (e).
- Etapa restrita primeiro.

## Exemplos resolvidos

### Quantos números de 3 algarismos distintos podem ser formados com 1, 2, 3, 4 e 5?

1. Centenas: 5 opções.
2. Dezenas: 4 restantes.
3. Unidades: 3 restantes.
4. 5 · 4 · 3.
5. 60 números.

## Prática guiada

Um lanche tem 4 pães e 3 recheios. Quantas combinações?

- Pista 1: duas etapas.
- Pista 2: multiplique.
- Pista 3: 4 · 3.

**Resposta:** 12

## Onde se usa

- Senhas e placas
- Cardápios
- Códigos e jogos

## Erros comuns

- Somar etapas.
- Zero na primeira posição.
- Não reduzir sem repetição.
- Começar pela etapa livre.

## Resumo

- Etapas sucessivas: multiplique.
- Com repetição: mesmas opções.
- Sem repetição: reduz a cada etapa.
- Comece pela restrição.

## Referências

- BNCC, EF08MA03 e EM13MAT310 (contagem)
