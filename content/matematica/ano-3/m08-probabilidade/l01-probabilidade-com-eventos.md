---
id: mat-3-08-01
titulo: Probabilidade com eventos
objetivos:
  - Calcular probabilidades de união, interseção, complemento, eventos
    independentes e condicionais, usando contagem quando necessário.
habilidades:
  - mat.prob.condicional
minutos: 25
status: publicado
fonte: docs/curriculo/completo-matematica.json (les_mat_076 v2)
revisado_em: 2026-12-14
---

## Objetivo

- Calcular probabilidades de união, interseção, complemento, eventos independentes e condicionais, usando contagem quando necessário.

## Por que isso importa

Qual a chance de tirar uma carta que seja copas ou figura? De chover dois dias seguidos? De um aluno ser do 9º ano sabendo que gosta de futebol? Combinar eventos permite responder perguntas mais realistas.

## Conhecimentos prévios

- Arranjos e combinações (les_mat_075)
- Probabilidade simples (les_mat_051)

## Explicação

Complemento: P(não A) = 1 − P(A). Útil para perguntas com 'pelo menos um'.

União (A ou B): P(A ∪ B) = P(A) + P(B) − P(A ∩ B). Subtraímos a interseção para não contar duas vezes. Se A e B não podem ocorrer juntos, basta somar.

Interseção de eventos independentes (um não influencia o outro): P(A ∩ B) = P(A) · P(B).

Probabilidade condicional: P(A | B) = P(A ∩ B) ÷ P(B), a chance de A sabendo que B ocorreu. Na prática, o espaço amostral encolhe para B.

Sem reposição, as probabilidades mudam a cada retirada, e os eventos deixam de ser independentes.

Erros comuns: somar sem descontar a interseção, multiplicar eventos que não são independentes e esquecer de reduzir o total na condicional.

## Na prática

- Dado: P(par ou > 4) = 4/6
- Duas moedas: P(duas caras) = 1/4

## Comparações

- União × interseção.
- Independentes × dependentes.
- P(A|B) × P(A).

## Exemplos resolvidos

### Num baralho de 52 cartas, qual a probabilidade de tirar copas ou uma figura (J, Q, K)?

1. P(copas) = 13/52.
2. P(figura) = 12/52.
3. Copas e figura: 3/52.
4. P = 13/52 + 12/52 − 3/52.
5. P = 22/52 = 11/26.

## Prática guiada

Num dado, qual a probabilidade de par ou maior que 4?

- Pista 1: par {2,4,6}.
- Pista 2: > 4 {5,6}.
- Pista 3: união {2,4,5,6}.

**Resposta:** 2/3

## Onde se usa

- Exames médicos
- Previsão do tempo
- Jogos e seguros

## Erros comuns

- União sem descontar.
- Multiplicar dependentes.
- Condicional com total cheio.
- Esquecer complemento.

## Resumo

- P(não A) = 1 − P(A).
- P(A ∪ B) = P(A) + P(B) − P(A ∩ B).
- Independentes: multiplique.
- P(A|B) = P(A ∩ B)/P(B).

## Referências

- BNCC, EM13MAT311 e EM13MAT312 (probabilidade)
