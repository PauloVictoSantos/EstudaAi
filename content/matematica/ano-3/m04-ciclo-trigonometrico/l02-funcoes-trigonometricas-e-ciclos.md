---
id: mat-3-04-02
titulo: Funções trigonométricas e ciclos
objetivos:
  - Reconhecer gráficos de seno e cosseno, determinar período, amplitude, imagem
    e efeito dos parâmetros em f(x) = a + b·sen(cx), aplicando a fenômenos
    periódicos.
habilidades:
  - mat.trig.ciclo
minutos: 25
status: publicado
fonte: docs/curriculo/completo-matematica.json (les_mat_072 v2)
revisado_em: 2026-12-14
---

## Objetivo

- Reconhecer gráficos de seno e cosseno, determinar período, amplitude, imagem e efeito dos parâmetros em f(x) = a + b·sen(cx), aplicando a fenômenos periódicos.

## Por que isso importa

Marés, batimentos cardíacos, estações do ano e o som de um violão se repetem em ciclos. As funções seno e cosseno descrevem essas ondas e permitem prever quando a maré estará alta ou a temperatura máxima.

## Conhecimentos prévios

- Círculo trigonométrico (les_mat_071)
- Funções (les_mat_053)

## Explicação

f(x) = sen x e g(x) = cos x são periódicas: repetem os valores a cada 2π. Esse comprimento é o período.

A imagem de sen x e cos x é [−1, 1]. O gráfico do seno passa por (0, 0); o do cosseno, por (0, 1).

Em f(x) = a + b · sen(cx): a desloca o gráfico na vertical (linha média), |b| é a amplitude (metade da distância entre máximo e mínimo) e c altera o período, que passa a ser 2π ÷ |c|.

A imagem fica [a − |b|, a + |b|]. Por exemplo, f(x) = 3 + 2 sen x varia de 1 a 5.

Na modelagem, o máximo é a + |b| e o mínimo é a − |b|; o período diz de quanto em quanto tempo o fenômeno se repete.

Erros comuns: achar que c aumenta o período (na verdade diminui), confundir amplitude com a distância total entre máximo e mínimo e esquecer o deslocamento a.

## Na prática

- sen(2x): período π
- 2 sen x: imagem [−2, 2]

## Comparações

- Seno (0, 0) × cosseno (0, 1).
- Amplitude × deslocamento.
- c maior × período menor.

## Exemplos resolvidos

### Determine imagem e período de f(x) = 3 + 2 sen(4x).

1. a = 3, b = 2, c = 4.
2. Mínimo: 3 − 2 = 1.
3. Máximo: 3 + 2 = 5.
4. Imagem: [1, 5].
5. Período: 2π ÷ 4 = π/2.

## Prática guiada

Qual o período de f(x) = sen(2x)?

- Pista 1: período = 2π/|c|.
- Pista 2: c = 2.
- Pista 3: 2π ÷ 2.

**Resposta:** π

## Onde se usa

- Marés
- Som e música
- Estações e temperatura

## Erros comuns

- c aumenta período.
- Amplitude = máx − mín.
- Esquecer a.
- Imagem fora de [−1, 1] sem parâmetros.

## Resumo

- Período básico 2π.
- Imagem básica [−1, 1].
- Período: 2π/|c|.
- Imagem: [a − |b|, a + |b|].

## Referências

- BNCC, EM13MAT306 (funções trigonométricas)
