---
id: mat-4-06-01
titulo: Polinômios
objetivos:
  - Identificar grau e coeficientes, calcular valor numérico, operar polinômios,
    aplicar o teorema do resto e usar Briot-Ruffini para dividir e encontrar
    raízes.
habilidades:
  - mat.pol.raizes
minutos: 25
status: publicado
fonte: docs/curriculo/completo-matematica.json (les_mat_089 v2)
revisado_em: 2026-12-14
---

## Objetivo

- Identificar grau e coeficientes, calcular valor numérico, operar polinômios, aplicar o teorema do resto e usar Briot-Ruffini para dividir e encontrar raízes.

## Por que isso importa

Engenheiros descrevem curvas de estradas, trajetórias e custos de produção com polinômios. Saber dividir um polinômio e achar suas raízes permite descobrir, por exemplo, em que ponto o lucro de uma empresa zera.

## Conhecimentos prévios

- Determinantes e sistemas lineares (les_mat_088)
- Equações do 2º grau

## Explicação

Um polinômio é uma soma de termos aₙxⁿ + ... + a₁x + a₀. O grau é o maior expoente com coeficiente não nulo; a₀ é o termo independente.

Valor numérico: P(k) é o resultado de trocar x por k. Se P(k) = 0, k é raiz.

Soma e subtração: juntam-se termos semelhantes. No produto, multiplica-se cada termo de um por cada termo do outro; os graus se somam.

Teorema do resto: o resto da divisão de P(x) por (x − a) é P(a). Se P(a) = 0, então P é divisível por (x − a).

Briot-Ruffini é um dispositivo prático para dividir por (x − a): baixa-se o primeiro coeficiente, multiplica-se por a, soma-se ao próximo e repete-se. O último número é o resto.

Erros comuns: esquecer coeficientes zero ao montar o Briot-Ruffini, usar −a no lugar de a e confundir grau com número de termos. Sempre complete os termos que faltam com zero antes de começar a dividir.

## Na prática

- Grau de 3x⁴ − x + 2 é 4
- P(x) = x² − 1 tem P(1) = 0

## Comparações

- Grau × número de termos.
- Raiz × resto.
- Divisão longa × Briot-Ruffini.

## Exemplos resolvidos

### Ache o resto da divisão de P(x) = x³ − 2x + 5 por (x − 2).

1. Pelo teorema do resto, basta calcular P(2).
2. 2³ = 8.
3. −2 · 2 = −4.
4. 8 − 4 + 5.
5. Resto = 9.

## Prática guiada

Calcule P(3) para P(x) = x² − 4x + 1.

- Pista 1: 3² = 9.
- Pista 2: −4 · 3 = −12.
- Pista 3: 9 − 12 + 1.

**Resposta:** −2

## Onde se usa

- Modelos de custo
- Trajetórias
- Computação gráfica

## Erros comuns

- Esquecer coeficiente zero.
- Usar −a no Briot.
- Grau = número de termos.
- Erro de sinal no valor numérico.

## Resumo

- Grau: maior expoente.
- P(k) = 0: raiz.
- Resto por (x − a) é P(a).
- Briot-Ruffini divide rápido.

## Referências

- BNCC, EM13MAT302 (funções polinomiais)
