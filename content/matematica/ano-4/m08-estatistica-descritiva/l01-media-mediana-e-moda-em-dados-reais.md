---
id: mat-4-08-01
titulo: Média, mediana e moda em dados reais
objetivos:
  - Calcular média simples e ponderada, mediana e moda, e escolher a medida mais
    representativa diante de valores extremos.
habilidades:
  - mat.est.dispersao
minutos: 25
status: publicado
fonte: docs/curriculo/completo-matematica.json (les_mat_078 v2)
revisado_em: 2026-12-14
---

## Objetivo

- Calcular média simples e ponderada, mediana e moda, e escolher a medida mais representativa diante de valores extremos.

## Por que isso importa

Notícias dizem 'a renda média subiu' ou 'o salário mediano é R\$ 2.500'. Saber qual medida foi usada, e por quê, evita conclusões erradas sobre salários, preços de imóveis e notas de turmas.

## Conhecimentos prévios

- Média, moda e mediana (les_mat_050)
- Probabilidade condicional (les_mat_077)

## Explicação

Média aritmética: soma dos valores ÷ quantidade. Média ponderada: Σ(valor · peso) ÷ Σ pesos, usada quando os valores têm importâncias diferentes.

Mediana: o valor central dos dados ordenados; com quantidade par, a média dos dois centrais. Moda: o valor mais frequente.

Valores extremos (outliers) puxam a média, mas quase não afetam a mediana. Por isso salários e imóveis costumam ser descritos pela mediana.

Em tabelas de frequência, a média é Σ(valor · frequência) ÷ total, e a mediana é achada pela posição acumulada.

Compare: se média > mediana, há valores altos puxando para cima (distribuição assimétrica à direita).

Erros comuns: esquecer pesos ou frequências, calcular mediana sem ordenar e usar a média para descrever dados com outliers fortes. Antes de escolher a medida, olhe os dados: há valores muito distantes dos outros? Se sim, prefira a mediana e informe também a média para comparação.

## Na prática

- Salários 2, 2, 3, 3, 40: média 10, mediana 3
- Notas com pesos 2 e 3

## Comparações

- Média × mediana com outliers.
- Simples × ponderada.
- Média > mediana: cauda à direita.

## Exemplos resolvidos

### Tabela: nota 5 (2 alunos), nota 7 (5 alunos), nota 9 (3 alunos). Qual a média?

1. Σ valor · frequência: 10 + 35 + 27.
2. = 72.
3. Total de alunos: 10.
4. 72 ÷ 10.
5. Média 7,2.

## Prática guiada

Qual a mediana de 3, 8, 1, 9, 5, 7?

- Pista 1: ordene: 1, 3, 5, 7, 8, 9.
- Pista 2: centrais 5 e 7.
- Pista 3: média deles.

**Resposta:** 6

## Onde se usa

- Salários e renda
- Preços de imóveis
- Notas e avaliações

## Erros comuns

- Esquecer frequências.
- Mediana sem ordenar.
- Média com outliers.
- Moda como maior valor.

## Resumo

- Ponderada: Σ(v·p)/Σp.
- Mediana resiste a extremos.
- Tabelas: use frequência.
- Média > mediana: valores altos.

## Referências

- BNCC, EM13MAT316 (medidas de tendência central)
