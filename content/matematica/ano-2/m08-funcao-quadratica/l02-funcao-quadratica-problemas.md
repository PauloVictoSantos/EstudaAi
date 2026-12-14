---
id: mat-2-08-02
titulo: "Função quadrática: problemas"
objetivos:
  - Modelar situações com funções quadráticas e resolver problemas de máximo,
    mínimo, raízes e intervalos (trajetórias, áreas, receita e lucro).
habilidades:
  - mat.fun.quadratica
minutos: 25
status: publicado
fonte: docs/curriculo/completo-matematica.json (les_mat_058 v2)
revisado_em: 2026-12-14
---

## Objetivo

- Modelar situações com funções quadráticas e resolver problemas de máximo, mínimo, raízes e intervalos (trajetórias, áreas, receita e lucro).

## Por que isso importa

Uma loja descobre que, subindo o preço, vende menos; o lucro sobe e depois cai. Um jogador chuta a bola, que sobe e desce. Em ambos os casos, a parábola mostra o melhor ponto e quando algo começa ou termina.

## Conhecimentos prévios

- Raízes e fórmula de Bhaskara (les_mat_057)
- Vértice da parábola

## Explicação

Muitos problemas geram funções quadráticas: área com perímetro fixo, receita = preço × quantidade quando a quantidade depende do preço, e altura de projéteis.

Para máximo ou mínimo, use o vértice: x_v = −b/(2a) dá onde ocorre, e y_v = f(x_v) dá o valor.

Para saber quando algo vale zero (a bola toca o chão, o lucro zera), resolva f(x) = 0 com Bhaskara ou fatoração.

Para intervalos (lucro positivo, bola acima de certa altura), localize as raízes e use a concavidade: com a < 0, a função é positiva entre as raízes.

Sempre confira o domínio real do problema: tempo e medidas não podem ser negativos, então descarte raízes sem sentido.

Erros comuns: responder x_v quando a pergunta pede o valor máximo, esquecer de descartar a raiz negativa e confundir a altura inicial (c) com a máxima.

## Na prática

- h(t) = −5t² + 30t: máximo 45 m em t = 3
- A(x) = x(10 − x): máximo 25

## Comparações

- Onde ocorre (x_v) × quanto vale (y_v).
- Raiz × vértice.
- Altura inicial × altura máxima.

## Exemplos resolvidos

### Uma bola segue h(t) = −5t² + 30t. Quando ela volta ao chão?

1. Faça h(t) = 0.
2. −5t² + 30t = 0.
3. −5t(t − 6) = 0.
4. t = 0 (lançamento) ou t = 6.
5. A bola volta ao chão em 6 s.

## Prática guiada

Com A(x) = x(10 − x), qual x dá área máxima?

- Pista 1: A = −x² + 10x.
- Pista 2: x_v = −10/(−2).
- Pista 3: calcule.

**Resposta:** 5

## Onde se usa

- Esportes e lançamentos
- Preço ótimo de produtos
- Cercados e embalagens

## Erros comuns

- Dar x_v em vez de y_v.
- Não descartar negativo.
- c como máximo.
- Intervalo invertido.

## Resumo

- Máximo/mínimo: vértice.
- Zero: Bhaskara.
- Intervalos: raízes + concavidade.
- Domínio real do problema.

## Referências

- BNCC, EM13MAT503 (problemas de máximo e mínimo)
