---
id: mat-3-10-02
titulo: Juros compostos
objetivos:
  - Calcular montante e juros em regime composto com M = C(1 + i)ᵗ, comparar com
    juros simples e estimar tempo com logaritmos.
habilidades:
  - mat.fin.juros
minutos: 25
status: publicado
fonte: docs/curriculo/completo-matematica.json (les_mat_068 v2)
revisado_em: 2026-12-14
---

## Objetivo

- Calcular montante e juros em regime composto com M = C(1 + i)ᵗ, comparar com juros simples e estimar tempo com logaritmos.

## Por que isso importa

Poupança, financiamento de carro e fatura de cartão usam juros compostos. Entender como os juros rendem sobre juros ajuda a escolher onde investir e a evitar dívidas que crescem rápido.

## Conhecimentos prévios

- Soma dos termos da PG (les_mat_067)
- Logaritmos (les_mat_062)

## Explicação

Nos juros simples, os juros são sempre calculados sobre o capital inicial: J = C · i · t e M = C + J.

Nos juros compostos, os juros de cada período entram no capital do seguinte: M = C · (1 + i)ᵗ. Os juros são J = M − C.

A taxa i deve estar na mesma unidade de tempo de t: taxa mensal com t em meses, taxa anual com t em anos.

No primeiro período, simples e compostos dão o mesmo resultado; a partir do segundo, os compostos rendem mais.

Para achar o tempo, aplique logaritmo: (1 + i)ᵗ = M ÷ C, então t = log (M/C) ÷ log (1 + i).

Erros comuns: usar a taxa em porcentagem sem dividir por 100, misturar taxa anual com tempo em meses e confundir montante com juros.

## Na prática

- R\$ 1.000 a 10% a.a., 2 anos: R\$ 1.210
- Simples nas mesmas condições: R\$ 1.200

## Comparações

- Simples (linear) × compostos (exponencial).
- Montante × juros.
- Taxa mensal × anual.

## Exemplos resolvidos

### Quanto rende R\$ 2.000 a 5% ao mês, compostos, em 3 meses?

1. M = 2.000 · 1,05³.
2. 1,05³ = 1,157625.
3. M ≈ 2.315,25.
4. J = M − C.
5. J ≈ R\$ 315,25.

## Prática guiada

R\$ 5.000 a 2% ao mês, compostos, por 2 meses. Qual o montante?

- Pista 1: fator 1,02.
- Pista 2: 1,02² = 1,0404.
- Pista 3: 5.000 · 1,0404.

**Resposta:** R\$ 5.202

## Onde se usa

- Investimentos
- Financiamentos
- Cartão de crédito

## Erros comuns

- Taxa sem ÷ 100.
- Unidades misturadas.
- Montante × juros.
- Simples no lugar de compostos.

## Resumo

- M = C(1 + i)ᵗ.
- J = M − C.
- Taxa e tempo na mesma unidade.
- Tempo com logaritmos.

## Referências

- BNCC, EM13MAT303 (juros compostos)
