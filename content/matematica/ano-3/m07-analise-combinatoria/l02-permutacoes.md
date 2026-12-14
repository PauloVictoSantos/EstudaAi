---
id: mat-3-07-02
titulo: Permutações
objetivos:
  - Calcular permutações simples (n!), com elementos repetidos (n!/(a!b!…)) e
    com restrições de posição ou de blocos.
habilidades:
  - mat.comb.contagem
minutos: 25
status: publicado
fonte: docs/curriculo/completo-matematica.json (les_mat_074 v2)
revisado_em: 2026-12-14
---

## Objetivo

- Calcular permutações simples (n!), com elementos repetidos (n!/(a!b!…)) e com restrições de posição ou de blocos.

## Por que isso importa

De quantas formas 5 amigos podem se sentar num banco? Quantos anagramas tem a palavra BANANA? Permutar é reorganizar todos os elementos, e o fatorial conta isso rapidamente.

## Conhecimentos prévios

- Princípio multiplicativo (les_mat_073)
- Multiplicação

## Explicação

Permutação simples de n elementos distintos é o número de ordens possíveis: Pₙ = n! = n · (n − 1) · ... · 2 · 1. Por convenção, 0! = 1.

Exemplo: 4 livros na estante: 4! = 24 ordens. Anagramas de AMOR: 4! = 24.

Com elementos repetidos, dividimos pelos fatoriais das repetições: BANANA tem 6!/(3! · 2!) = 60 anagramas (3 A e 2 N).

Restrição de posição: fixe o que está preso e permute o resto. Anagramas de AMOR começando com A: 3! = 6.

Elementos juntos: trate o bloco como um único elemento e multiplique pelas permutações internas. Em 5 pessoas com 2 sempre juntas: 4! · 2! = 48.

Erros comuns: esquecer de dividir pelas repetições, esquecer a permutação interna do bloco e confundir n! com n · n.

## Na prática

- 5! = 120
- ARARA: 5!/(3! 2!) = 10

## Comparações

- Simples × com repetição.
- Posição fixa × bloco.
- n! × nⁿ.

## Exemplos resolvidos

### Quantos anagramas tem a palavra BANANA?

1. 6 letras: B, A, N, A, N, A.
2. A repete 3 vezes; N, 2 vezes.
3. 6! = 720.
4. 720 ÷ (3! · 2!) = 720 ÷ 12.
5. 60 anagramas.

## Prática guiada

De quantas formas 4 pessoas fazem fila?

- Pista 1: 4 opções para o 1º lugar.
- Pista 2: 3, 2, 1 para os seguintes.
- Pista 3: 4!.

**Resposta:** 24

## Onde se usa

- Filas e assentos
- Anagramas e senhas
- Ordem de tarefas

## Erros comuns

- Não dividir repetições.
- Esquecer ordem interna do bloco.
- n! como n².
- 0! = 0.

## Resumo

- Pₙ = n!.
- Repetidos: n!/(a! b!…).
- Fixe posições presas.
- Bloco: (n − k + 1)! · k!.

## Referências

- BNCC, EM13MAT310 (permutações)
