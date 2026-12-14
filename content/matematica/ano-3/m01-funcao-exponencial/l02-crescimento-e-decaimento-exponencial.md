---
id: mat-3-01-02
titulo: Crescimento e decaimento exponencial
objetivos:
  - Modelar crescimento e decaimento a taxa percentual constante com Q(t) = Q₀ ·
    (1 ± i)ᵗ, incluindo juros compostos e meia-vida.
habilidades:
  - mat.fun.exponencial
minutos: 25
status: publicado
fonte: docs/curriculo/completo-matematica.json (les_mat_060 v2)
revisado_em: 2026-12-14
---

## Objetivo

- Modelar crescimento e decaimento a taxa percentual constante com Q(t) = Q₀ · (1 ± i)ᵗ, incluindo juros compostos e meia-vida.

## Por que isso importa

Um carro perde valor todo ano, uma aplicação rende juros sobre juros, um remédio sai do corpo pela metade a cada período. Todos seguem a mesma regra: multiplicar por um fator fixo a cada passo.

## Conhecimentos prévios

- Função exponencial (les_mat_059)
- Porcentagem

## Explicação

Quando algo cresce i% por período, multiplicamos por (1 + i) a cada passo: Q(t) = Q₀ · (1 + i)ᵗ. Crescer 10% é multiplicar por 1,10.

Quando decresce i%, multiplicamos por (1 − i): Q(t) = Q₀ · (1 − i)ᵗ. Perder 20% é multiplicar por 0,80.

Juros compostos são o caso financeiro: M = C · (1 + i)ᵗ. Os juros de cada mês entram na base do mês seguinte.

Meia-vida é o tempo para a quantidade cair à metade. Após n meias-vidas, resta Q₀ · (1/2)ⁿ.

Aumentos e descontos percentuais não se cancelam: subir 10% e depois cair 10% dá 1,1 · 0,9 = 0,99, ou seja, perda de 1%.

Erros comuns: somar a porcentagem em vez de multiplicar pelo fator, usar juros simples quando são compostos e achar que perder 50% duas vezes zera a quantidade.

## Na prática

- R\$ 1.000 a 10% ao ano por 2 anos: R\$ 1.210
- 100 g com meia-vida de 5 anos: 25 g em 10 anos

## Comparações

- Juros simples × compostos.
- Fator 1 + i × 1 − i.
- Meia-vida × perda percentual.

## Exemplos resolvidos

### Um carro de R\$ 50.000 perde 20% de valor por ano. Quanto vale após 2 anos?

1. Fator anual: 1 − 0,20 = 0,80.
2. V(2) = 50.000 · 0,8².
3. 0,8² = 0,64.
4. 50.000 · 0,64 = 32.000.
5. Vale R\$ 32.000.

## Prática guiada

R\$ 1.000 a 10% ao ano, compostos, por 2 anos. Qual o montante?

- Pista 1: fator 1,1.
- Pista 2: 1,1² = 1,21.
- Pista 3: 1.000 · 1,21.

**Resposta:** R\$ 1.210

## Onde se usa

- Investimentos e dívidas
- Depreciação de bens
- Medicina e datação por carbono

## Erros comuns

- Somar % em vez de multiplicar.
- Usar juros simples.
- Achar que ±10% se cancelam.
- Meia-vida zera.

## Resumo

- Crescer i%: fator 1 + i.
- Cair i%: fator 1 − i.
- M = C(1 + i)ᵗ.
- Meia-vida: (1/2)ⁿ.

## Referências

- BNCC, EM13MAT303 e EM13MAT304 (juros compostos e exponencial)
