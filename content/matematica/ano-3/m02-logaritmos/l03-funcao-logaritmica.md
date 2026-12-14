---
id: mat-3-02-03
titulo: Função logarítmica
objetivos:
  - Reconhecer f(x) = logₐ x como inversa da exponencial, determinar domínio,
    crescimento e pontos do gráfico, e resolver equações logarítmicas simples
    verificando a condição de existência.
habilidades:
  - mat.fun.logaritmo
minutos: 25
status: publicado
fonte: docs/curriculo/completo-matematica.json (les_mat_063 v2)
revisado_em: 2026-12-14
---

## Objetivo

- Reconhecer f(x) = logₐ x como inversa da exponencial, determinar domínio, crescimento e pontos do gráfico, e resolver equações logarítmicas simples verificando a condição de existência.

## Por que isso importa

A exponencial diz quanto algo cresce depois de um tempo; a logarítmica diz quanto tempo leva para crescer até certo valor. Uma desfaz a outra, e seus gráficos são espelhos em relação à reta y = x.

## Conhecimentos prévios

- Propriedades dos logaritmos (les_mat_062)
- Função exponencial (les_mat_059)

## Explicação

A função logarítmica é f(x) = logₐ x, com a > 0 e a ≠ 1. Ela é a inversa de g(x) = aˣ: se aˣ = y, então logₐ y = x.

Domínio: só x > 0. Imagem: todos os números reais. O gráfico nunca toca o eixo y e corta o eixo x em (1, 0), pois logₐ 1 = 0.

Se a > 1, a função é crescente; se 0 < a < 1, é decrescente. Ela também passa por (a, 1), pois logₐ a = 1.

O gráfico da logarítmica é o reflexo do gráfico da exponencial de mesma base em relação à reta y = x.

Para resolver log₂ (x − 1) = 3, passe para a forma exponencial: x − 1 = 2³, então x = 9. Depois confira se o logaritmando fica positivo.

Erros comuns: aceitar soluções que deixam o logaritmando negativo ou zero, achar que o gráfico corta o eixo y e confundir o ponto (1, 0) com (0, 1).

## Na prática

- log₂ x passa por (1, 0), (2, 1), (8, 3)
- log₁/₂ x é decrescente

## Comparações

- Exponencial (0, 1) × logarítmica (1, 0).
- Base > 1 × 0 < base < 1.
- Domínio x > 0 × imagem real.

## Exemplos resolvidos

### Resolva log₃ (2x + 1) = 2.

1. Forma exponencial: 2x + 1 = 3².
2. 2x + 1 = 9.
3. 2x = 8, x = 4.
4. Condição: 2 · 4 + 1 = 9 > 0.
5. Solução: x = 4.

## Prática guiada

Resolva log₂ (x − 1) = 3.

- Pista 1: x − 1 = 2³.
- Pista 2: x − 1 = 8.
- Pista 3: confira x − 1 > 0.

**Resposta:** 9

## Onde se usa

- Tempo de duplicação
- Escalas de som e terremoto
- Algoritmos (busca binária)

## Erros comuns

- Ignorar condição de existência.
- Gráfico tocando eixo y.
- (1, 0) × (0, 1).
- Base e crescimento.

## Resumo

- Inversa da exponencial.
- Domínio x > 0.
- Passa por (1, 0).
- Confira a condição de existência.

## Referências

- BNCC, EM13MAT403 (função logarítmica)
