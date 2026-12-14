---
id: mat-3-07-03
titulo: Arranjos e combinações
objetivos:
  - Distinguir quando a ordem importa (arranjo) ou não (combinação) e calcular
    A(n,p) = n!/(n − p)! e C(n,p) = n!/(p!(n − p)!).
habilidades:
  - mat.comb.contagem
minutos: 25
status: publicado
fonte: docs/curriculo/completo-matematica.json (les_mat_075 v2)
revisado_em: 2026-12-14
---

## Objetivo

- Distinguir quando a ordem importa (arranjo) ou não (combinação) e calcular A(n,p) = n!/(n − p)! e C(n,p) = n!/(p!(n − p)!).

## Por que isso importa

Escolher presidente e vice entre 10 alunos é diferente de escolher 2 representantes: no primeiro caso, trocar as pessoas muda o resultado; no segundo, não. Essa diferença separa arranjos de combinações e aparece em loterias, times e senhas.

## Conhecimentos prévios

- Permutações (les_mat_074)
- Princípio multiplicativo (les_mat_073)

## Explicação

Arranjo: escolhemos p elementos de n e a ordem importa. A(n, p) = n! ÷ (n − p)! = n · (n − 1) · ... (p fatores).

Combinação: escolhemos p elementos de n e a ordem não importa. C(n, p) = n! ÷ (p! · (n − p)!).

Teste da troca: se trocar dois escolhidos de lugar gera um resultado diferente (cargos, posições, pódio), é arranjo; se não muda nada (grupo, comissão, salada), é combinação.

Relação: C(n, p) = A(n, p) ÷ p!, porque cada grupo pode ser ordenado de p! maneiras. Também vale C(n, p) = C(n, n − p).

Exemplo: de 5 pessoas, cargos de presidente e vice: A(5,2) = 20. Comissão de 2: C(5,2) = 10.

Erros comuns: usar arranjo para grupos sem ordem, esquecer o p! no denominador da combinação e calcular fatoriais enormes sem simplificar.

## Na prática

- Pódio de 3 entre 8: A(8,3) = 336
- Mega-Sena: C(60,6)

## Comparações

- Arranjo (ordem importa) × combinação (não importa).
- A(n,p) × C(n,p) = A/p!.
- C(n,p) × C(n,n−p).

## Exemplos resolvidos

### De quantas maneiras se escolhe uma comissão de 3 pessoas entre 6?

1. Ordem não importa: combinação.
2. C(6,3) = 6! ÷ (3! · 3!).
3. = (6 · 5 · 4) ÷ (3 · 2 · 1).
4. = 120 ÷ 6.
5. 20 comissões.

## Prática guiada

Calcule C(5,2).

- Pista 1: 5 · 4 = 20.
- Pista 2: 2! = 2.
- Pista 3: 20 ÷ 2.

**Resposta:** 10

## Onde se usa

- Loterias
- Formação de times
- Pódios e cargos

## Erros comuns

- Arranjo em grupos.
- Esquecer p!.
- Não simplificar.
- Trocar n e p.

## Resumo

- Ordem importa: arranjo.
- Ordem não importa: combinação.
- C = A ÷ p!.
- C(n,p) = C(n,n−p).

## Referências

- BNCC, EM13MAT310 (arranjos e combinações)
