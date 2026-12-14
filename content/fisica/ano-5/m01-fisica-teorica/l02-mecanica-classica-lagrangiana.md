---
id: fis-5-01-02
titulo: Mecânica clássica lagrangiana
objetivos:
  - Escolher coordenadas generalizadas para sistemas mecânicos, escrever a
    lagrangiana L = T − V, aplicar a equação de Euler-Lagrange para obter
    equações de movimento de partícula, mola e pêndulo, calcular momentos
    conjugados e relacionar coordenadas cíclicas a grandezas conservadas.
habilidades:
  - fis.teo.classica
minutos: 25
status: publicado
fonte: docs/curriculo/completo-fis.json (les_fis_094 v2)
revisado_em: 2026-12-14
---

## Objetivo

- Escolher coordenadas generalizadas para sistemas mecânicos, escrever a lagrangiana L = T − V, aplicar a equação de Euler-Lagrange para obter equações de movimento de partícula, mola e pêndulo, calcular momentos conjugados e relacionar coordenadas cíclicas a grandezas conservadas.

## Por que isso importa

Num pêndulo, escrever forças em x e y exige lidar com a tração do fio. A mecânica lagrangiana usa só energias e um ângulo, e chega à mesma equação com menos trabalho.

## Conhecimentos prévios

- Cálculo aplicado à mecânica (les_fis_085)
- Oscilações (les_fis_086)
- Energia mecânica (les_fis_031)

## Explicação

Coordenadas generalizadas q: o menor conjunto de variáveis que descreve o sistema, como o ângulo θ de um pêndulo.

Graus de liberdade: número de coordenadas generalizadas independentes.

Lagrangiana: L = T − V, energia cinética menos energia potencial.

Equação de Euler-Lagrange: d/dt(∂L/∂q̇) − ∂L/∂q = 0.

Partícula em queda: L = mż²/2 − mgz dá m·z̈ = −mg, a segunda lei de Newton.

Massa-mola: L = mẋ²/2 − kx²/2 dá m·ẍ = −kx.

Pêndulo: L = mℓ²θ̇²/2 + mgℓ cos θ dá θ̈ = −(g/ℓ) sen θ.

Momento conjugado: p = ∂L/∂q̇; para x, p = mẋ.

Coordenada cíclica: se L não depende de q, o momento conjugado se conserva.

Teorema de Noether: cada simetria contínua corresponde a uma grandeza conservada; invariância no tempo conserva a energia.

## Na prática

- pêndulo
- mola
- conta em aro
- planeta em órbita

## Comparações

- Newton × Lagrange.
- Coordenada cartesiana × generalizada.
- Cíclica × não cíclica.

## Exemplos resolvidos

### L = mẋ²/2 − kx²/2. Equação de movimento?

1. ∂L/∂ẋ = mẋ.
2. d/dt: mẍ.
3. ∂L/∂x = −kx.
4. mẍ − (−kx) = 0.
5. mẍ = −kx.

## Prática guiada

Partícula livre, L = mẋ²/2. O que se conserva?

- Pista 1: L depende de x?
- Pista 2: x é cíclica.
- Pista 3: p = mẋ.

**Resposta:** O momento p = mẋ

## Onde se usa

- Robótica
- Mecânica celeste
- Física teórica

## Erros comuns

- Escrever L = T + V.
- Trocar a ordem das derivadas.
- Esquecer a derivada temporal.
- Achar que coordenadas generalizadas são sempre cartesianas.

## Resumo

- L = T − V.
- Euler-Lagrange.
- p = ∂L/∂q̇.
- Cíclica: p conservado.

## Referências

- Goldstein, H. Classical Mechanics
- Taylor, J. R. Mecânica Clássica
