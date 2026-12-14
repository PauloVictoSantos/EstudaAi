---
id: mat-5-01-01
titulo: Limites
objetivos:
  - Calcular limites por substituição direta, fatoração em indeterminações 0/0,
    limites no infinito de funções racionais e limites laterais,
    interpretando-os graficamente.
habilidades:
  - mat.calc.limites
minutos: 25
status: publicado
fonte: docs/curriculo/completo-matematica.json (les_mat_095 v2)
revisado_em: 2026-12-14
---

## Objetivo

- Calcular limites por substituição direta, fatoração em indeterminações 0/0, limites no infinito de funções racionais e limites laterais, interpretando-os graficamente.

## Por que isso importa

Um carro acelera e o velocímetro mostra a velocidade de um instante. Para entender esse 'instante', a matemática usa o limite: o valor do qual uma função se aproxima quando x chega perto de um ponto.

## Conhecimentos prévios

- Funções e gráficos
- Fatoração de polinômios

## Explicação

lim x→a f(x) = L significa que f(x) fica tão perto de L quanto quisermos quando x se aproxima de a, sem precisar valer f(a).

Substituição direta: se f é contínua em a (polinômios, por exemplo), basta calcular f(a).

Indeterminação 0/0: fatore e simplifique. Exemplo: (x² − 4) ÷ (x − 2) = x + 2 para x ≠ 2, logo o limite em 2 é 4.

Limite no infinito de funções racionais: compare os graus. Graus iguais dão a razão dos coeficientes líderes; grau do denominador maior dá 0; grau do numerador maior faz a função crescer sem limite.

Limites laterais: x→a⁻ (pela esquerda) e x→a⁺ (pela direita). O limite existe só se os dois laterais forem iguais.

Erros comuns: dizer que 0/0 é zero ou um, esquecer de fatorar e achar que o limite precisa ser igual a f(a). Graficamente, o limite é a altura de onde o gráfico se aproxima, mesmo com um furo.

## Na prática

- lim x→3 (2x + 1) = 7
- lim x→∞ 1/x = 0

## Comparações

- Limite × valor da função.
- Lateral esquerdo × direito.
- 0/0 × k/0.

## Exemplos resolvidos

### Calcule lim x→2 (x² − 4) ÷ (x − 2).

1. Substituindo dá 0/0.
2. Fatore: x² − 4 = (x − 2)(x + 2).
3. Simplifique: x + 2.
4. Substitua x = 2.
5. Limite = 4.

## Prática guiada

Calcule lim x→∞ (3x² + 1) ÷ (x² − 5).

- Pista 1: os graus são iguais.
- Pista 2: líderes 3 e 1.
- Pista 3: razão 3 ÷ 1.

**Resposta:** 3

## Onde se usa

- Velocidade instantânea
- Física
- Economia marginal

## Erros comuns

- 0/0 = 0.
- Não fatorar.
- Limite = f(a) sempre.
- Ignorar laterais.

## Resumo

- Contínua: substitua.
- 0/0: fatore.
- No infinito: compare graus.
- Laterais iguais: existe.

## Referências

- Cálculo introdutório, limites
