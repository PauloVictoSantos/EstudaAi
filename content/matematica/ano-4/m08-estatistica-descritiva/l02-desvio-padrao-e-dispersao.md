---
id: mat-4-08-02
titulo: Desvio padrão e dispersão
objetivos:
  - Calcular amplitude, variância e desvio padrão de conjuntos pequenos e
    interpretar a dispersão para comparar a regularidade de dados.
habilidades:
  - mat.est.dispersao
minutos: 25
status: publicado
fonte: docs/curriculo/completo-matematica.json (les_mat_079 v2)
revisado_em: 2026-12-14
---

## Objetivo

- Calcular amplitude, variância e desvio padrão de conjuntos pequenos e interpretar a dispersão para comparar a regularidade de dados.

## Por que isso importa

Dois atiradores têm a mesma média de pontos, mas um acerta sempre perto do centro e o outro alterna acertos ótimos e péssimos. A média não mostra essa diferença; as medidas de dispersão mostram quão espalhados os dados estão.

## Conhecimentos prévios

- Média, mediana e moda em dados reais (les_mat_078)
- Raiz quadrada

## Explicação

Amplitude é a diferença entre o maior e o menor valor. É simples, mas depende só dos extremos.

Desvio de um valor é a diferença entre ele e a média. Os desvios sempre somam zero, por isso os elevamos ao quadrado.

Variância (populacional) é a média dos quadrados dos desvios: Var = Σ(xᵢ − x̄)² ÷ n.

Desvio padrão é a raiz quadrada da variância: σ = √Var. Ele volta à unidade original dos dados e indica quanto, em média, os valores se afastam da média.

Desvio padrão pequeno indica dados regulares, próximos da média; grande indica dados espalhados. Se todos os valores forem iguais, o desvio padrão é zero.

Erros comuns: somar desvios sem elevar ao quadrado (dá zero), esquecer a raiz no desvio padrão e comparar dispersões de grandezas com unidades diferentes sem cuidado.

## Na prática

- 2, 4, 6: média 4, variância 8/3
- 5, 5, 5: desvio padrão 0

## Comparações

- Amplitude × desvio padrão.
- Variância (unidade²) × desvio padrão (unidade).
- Dados regulares × espalhados.

## Exemplos resolvidos

### Calcule o desvio padrão de 2, 4, 6, 8.

1. Média: 20 ÷ 4 = 5.
2. Desvios: −3, −1, 1, 3.
3. Quadrados: 9, 1, 1, 9 (soma 20).
4. Variância: 20 ÷ 4 = 5.
5. Desvio padrão: √5 ≈ 2,24.

## Prática guiada

Qual a amplitude de 3, 9, 4, 12, 7?

- Pista 1: maior valor 12.
- Pista 2: menor valor 3.
- Pista 3: subtraia.

**Resposta:** 9

## Onde se usa

- Controle de qualidade
- Esportes e desempenho
- Investimentos e risco

## Erros comuns

- Somar desvios sem quadrado.
- Esquecer a raiz.
- Amplitude como dispersão completa.
- Unidades diferentes.

## Resumo

- Amplitude = máx − mín.
- Var = média dos desvios².
- σ = √Var.
- σ pequeno: dados regulares.

## Referências

- BNCC, EM13MAT316 (medidas de dispersão)
