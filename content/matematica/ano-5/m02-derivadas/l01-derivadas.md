---
id: mat-5-02-01
titulo: Derivadas
objetivos:
  - Interpretar a derivada como taxa de variação instantânea e inclinação da
    tangente, aplicar regras (potência, soma, produto, cadeia) e calcular
    velocidades.
habilidades:
  - mat.calc.derivadas
minutos: 25
status: rejeitado
fonte: docs/curriculo/completo-matematica.json (les_mat_096 v2)
revisado_em: null
---

## Objetivo

- Interpretar a derivada como taxa de variação instantânea e inclinação da tangente, aplicar regras (potência, soma, produto, cadeia) e calcular velocidades.

## Por que isso importa

Se s(t) é a posição de um ciclista, a velocidade num instante é quão rápido s muda naquele momento. A derivada mede exatamente essa taxa de variação instantânea.

## Conhecimentos prévios

- Limites (les_mat_095)
- Funções polinomiais

## Explicação

A derivada f'(a) = lim h→0 [f(a + h) − f(a)] ÷ h é a taxa de variação instantânea de f em a e também a inclinação da reta tangente ao gráfico.

Regra da potência: (xⁿ)' = n · xⁿ⁻¹. Constante: derivada zero. Constante vezes função: k · f'.

Soma: (f + g)' = f' + g'. Produto: (f · g)' = f' · g + f · g'.

Cadeia: [f(g(x))]' = f'(g(x)) · g'(x). Exemplo: [(2x + 1)³]' = 3(2x + 1)² · 2.

Velocidade é a derivada da posição: v(t) = s'(t). Aceleração é a derivada da velocidade.

Erros comuns: derivar o produto multiplicando as derivadas, esquecer de baixar o expoente e esquecer o fator interno na cadeia. Derivada zero indica tangente horizontal, como em máximos e mínimos.

## Na prática

- (x³)' = 3x²
- s(t) = 5t²: v(t) = 10t

## Comparações

- Taxa média × instantânea.
- Secante × tangente.
- Produto × cadeia.

## Exemplos resolvidos

### A posição é s(t) = t² + 3t (m). Qual a velocidade em t = 2 s?

1. Derive: s'(t) = 2t + 3.
2. Substitua t = 2.
3. 2 · 2 = 4.
4. 4 + 3.
5. v(2) = 7 m/s.

## Prática guiada

Derive f(x) = 4x³.

- Pista 1: baixe o 3.
- Pista 2: 4 · 3 = 12.
- Pista 3: expoente vira 2.

**Resposta:** 12x²

## Onde se usa

- Velocidade e aceleração
- Otimização
- Economia marginal

## Erros comuns

- Produto = produto das derivadas.
- Esquecer de baixar o expoente.
- Esquecer g' na cadeia.
- Derivar constante como 1.

## Resumo

- f' = taxa instantânea.
- (xⁿ)' = nxⁿ⁻¹.
- Produto: f'g + fg'.
- v = s'.

## Referências

- Cálculo introdutório, derivadas
