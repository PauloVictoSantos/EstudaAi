---
id: mat-1-01-07
titulo: Multiplicação por números de dois algarismos
objetivos:
  - "Multiplicar por números de dois algarismos com o algoritmo usual"
  - "Decompor o multiplicador em dezenas e unidades"
habilidades:
  - mat.nat.operacoes
minutos: 12
status: publicado
fonte: gemini-2.5-flash
licenca: CC BY 4.0
revisado_em: 2026-12-03
---

## Por que isso importa

Multiplicar por números de dois algarismos é essencial no dia a dia. Você usa isso para calcular o custo total de vários itens, a área de um cômodo ou a quantidade de ingredientes para uma receita maior. Dominar esta operação ajuda a resolver problemas práticos de forma rápida e eficiente.

## Explicação

### Entendendo a Multiplicação por Dois Algarismos

Multiplicar por um número de dois algarismos parece complexo, mas é simples. Você divide o problema em partes menores. Por exemplo, multiplicar por 23 é o mesmo que multiplicar por 3 e depois por 20, e somar os resultados.

### Multiplicando por Dezenas Exatas

Primeiro, aprenda a multiplicar por dezenas exatas (10, 20, 30, etc.). Para multiplicar um número por 10, basta adicionar um zero ao final do número. Por exemplo, $5 \times 10 = 50$. Para multiplicar por 20, você multiplica por 2 e depois por 10. Por exemplo, $5 \times 20 = (5 \times 2) \times 10 = 10 \times 10 = 100$.

### O Algoritmo Padrão: Passo a Passo

O algoritmo padrão organiza a multiplicação em etapas. Ele usa o valor posicional de cada algarismo.

1.  **Multiplique pelo algarismo da unidade:** Comece multiplicando o primeiro número pelo algarismo da unidade do segundo número. Escreva o resultado. Lembre-se de "subir" os algarismos que representam dezenas, centenas, etc., para a próxima coluna.

2.  **Multiplique pelo algarismo da dezena:** Em seguida, multiplique o primeiro número pelo algarismo da dezena do segundo número. Antes de escrever o resultado, adicione um zero na casa das unidades. Isso porque você está multiplicando por "dezenas", não por "unidades". Por exemplo, se o algarismo da dezena é 2, você está multiplicando por 20.

3.  **Some os resultados parciais:** Você terá dois resultados. Um da multiplicação pela unidade e outro da multiplicação pela dezena. Some esses dois resultados para obter o produto final.

### Exemplo Visual

Imagine $15 \times 12$.
Primeiro, $15 \times 2$ (algarismo da unidade).
Depois, $15 \times 10$ (algarismo da dezena, que é 1, mas vale 10).
Some os dois resultados.

Este método garante que você considere o valor de cada algarismo corretamente.

## Exemplo resolvido

Vamos calcular $34 \times 23$.

1.  **Arme a conta:**
    Escreva os números um abaixo do outro, alinhando as unidades e as dezenas.
    ```
      34
    x 23
    ----
    ```
    *POR QUE:* Organizar a conta ajuda a manter o controle dos algarismos e seus valores posicionais.

2.  **Multiplique pelo algarismo da unidade (3):**
    Multiplique 34 por 3.
    *   $3 \times 4 = 12$. Escreva 2 na coluna das unidades e "suba" 1 para a coluna das dezenas.
    *   $3 \times 3 = 9$. Some o 1 que subiu: $9 + 1 = 10$. Escreva 0 na coluna das dezenas e 1 na coluna das centenas.
    ```
      34
    x 23
    ----
     102  (Este é $34 \times 3$)
    ```
    *POR QUE:* Este é o primeiro produto parcial, representando a multiplicação pelas unidades do segundo número.

3.  **Multiplique pelo algarismo da dezena (2):**
    Multiplique 34 por 20 (o 2 está na casa das dezenas, então vale 20).
    *   Primeiro, coloque um zero na coluna das unidades do novo resultado.
    *   $2 \times 4 = 8$. Escreva 8 na coluna das dezenas.
    *   $2 \times 3 = 6$. Escreva 6 na coluna das centenas.
    ```
      34
    x 23
    ----
     102
    680   (Este é $34 \times 20$)
    ```
    *POR QUE:* Colocar o zero garante que o resultado da multiplicação por 2 seja tratado como dezenas (20), não unidades (2). Este é o segundo produto parcial.

4.  **Some os produtos parciais:**
    Agora, some os dois resultados que você obteve.
    ```
      34
    x 23
    ----
     102
    +680
    ----
     782
    ```
    *POR QUE:* A soma dos produtos parciais ($34 \times 3$ e $34 \times 20$) nos dá o produto total ($34 \times 23$).

Pertanto, $34 \times 23 = 782$.

## Resumo

- Divida a multiplicação em partes menores.
- Multiplique o primeiro número pela unidade e depois pela dezena do segundo número.
- Some os dois resultados parciais para encontrar o produto final.
