---
id: mat-3-10-03
titulo: "Matemática financeira: séries e amortização"
objetivos:
  - Calcular parcelas de financiamento (Price), montantes de depósitos
    periódicos e montar tabelas de amortização SAC e Price, comparando os
    sistemas.
habilidades:
  - mat.fin.juros
minutos: 25
status: publicado
fonte: docs/curriculo/completo-matematica.json (les_mat_094 v2)
revisado_em: 2026-12-14
---

## Objetivo

- Calcular parcelas de financiamento (Price), montantes de depósitos periódicos e montar tabelas de amortização SAC e Price, comparando os sistemas.

## Por que isso importa

Comprar um carro parcelado ou financiar uma casa envolve escolher entre parcelas fixas ou decrescentes. Entender Price e SAC ajuda a saber quanto se paga de juros e qual plano cabe no orçamento.

## Conhecimentos prévios

- Juros compostos
- Margem de erro e intervalo de confiança (les_mat_093)

## Explicação

Montante de depósitos iguais P por n períodos à taxa i: FV = P · [(1 + i)ⁿ − 1] ÷ i. Com P = 100, i = 10% e n = 2, FV = 210.

Sistema Price: parcelas iguais. PMT = PV · i ÷ [1 − (1 + i)⁻ⁿ]. Cada parcela tem juros (sobre o saldo) e amortização (o resto).

No Price, os juros começam altos e caem; a amortização começa baixa e cresce, mantendo a parcela fixa.

Sistema SAC: amortização constante, igual a PV ÷ n. Os juros incidem sobre o saldo, que cai, então as parcelas diminuem com o tempo.

Comparação: o SAC tem primeira parcela maior, mas paga menos juros no total. O Price tem parcela fixa e mais previsível.

Erros comuns: calcular juros sobre o valor inicial em todos os meses, confundir amortização com parcela e achar que no SAC a parcela é fixa. Em ambos, juros do mês = taxa × saldo devedor anterior.

## Na prática

- SAC: R\$ 1 200 em 3 vezes amortiza R\$ 400 por mês
- Price: parcelas iguais

## Comparações

- Price × SAC.
- Juros × amortização.
- Parcela fixa × decrescente.

## Exemplos resolvidos

### SAC: R\$ 1 200 em 3 meses a 10% ao mês. Calcule a 1ª parcela.

1. Amortização = 1 200 ÷ 3 = 400.
2. Juros do 1º mês = 10% de 1 200.
3. Juros = 120.
4. Parcela = 400 + 120.
5. 1ª parcela = R\$ 520.

## Prática guiada

Depósitos de R\$ 100 por 2 meses a 10%: qual o montante?

- Pista 1: 1,1² = 1,21.
- Pista 2: (1,21 − 1) ÷ 0,1 = 2,1.
- Pista 3: 100 · 2,1.

**Resposta:** R\$ 210

## Onde se usa

- Financiamento imobiliário
- Crédito de veículos
- Planejamento de poupança

## Erros comuns

- Juros sobre o valor inicial sempre.
- Parcela = amortização.
- SAC com parcela fixa.
- Esquecer o expoente negativo.

## Resumo

- Price: parcela fixa.
- SAC: amortização fixa.
- Juros = taxa × saldo.
- SAC paga menos juros.

## Referências

- BNCC, EM13MAT203 (matemática financeira)
