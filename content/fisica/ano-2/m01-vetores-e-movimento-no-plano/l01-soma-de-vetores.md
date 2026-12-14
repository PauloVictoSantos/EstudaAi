---
id: fis-2-01-01
titulo: Soma de vetores
objetivos:
  - Somar vetores graficamente pelas regras do polígono e do paralelogramo,
    somar analiticamente por componentes, usar a lei dos cossenos para vetores
    com ângulo qualquer e subtrair vetores somando o oposto.
habilidades:
  - fis.vet.vetores
minutos: 25
status: publicado
fonte: docs/curriculo/completo-fis.json (les_fis_013 v2)
revisado_em: 2026-12-14
---

## Objetivo

- Somar vetores graficamente pelas regras do polígono e do paralelogramo, somar analiticamente por componentes, usar a lei dos cossenos para vetores com ângulo qualquer e subtrair vetores somando o oposto.

## Por que isso importa

Um drone de entregas recebe três comandos seguidos: 2 km para leste, 3 km para norte e 2 km para oeste. Onde ele termina? Somar vetores responde isso sem precisar desenhar o trajeto inteiro.

## Conhecimentos prévios

- Grandezas escalares e vetoriais (les_fis_012)

## Explicação

Regra do polígono: ligue os vetores em sequência, a origem de cada um na ponta do anterior. A resultante vai da origem do primeiro até a ponta do último.

Regra do paralelogramo: com dois vetores de mesma origem, complete o paralelogramo; a diagonal a partir da origem é a resultante.

Soma por componentes: some todas as componentes x e todas as componentes y separadamente: R_x = a_x + b_x, R_y = a_y + b_y. Depois, R = √(R_x² + R_y²).

Lei dos cossenos para dois vetores a e b com ângulo θ entre eles: R² = a² + b² + 2ab·cos θ.

Casos especiais: θ = 0° dá R = a + b; θ = 180° dá R = |a − b|; θ = 90° dá Pitágoras.

Com θ = 120° e a = b, a resultante tem o mesmo módulo de cada vetor.

Subtrair vetores: a − b = a + (−b), onde −b tem mesmo módulo e sentido oposto a b.

A ordem da soma não altera a resultante: a + b = b + a.

## Na prática

- drone de entregas
- forças em um nó de corda
- deslocamentos de um navio
- vento e avião

## Comparações

- Polígono × paralelogramo.
- Gráfico × componentes.
- Soma × subtração.

## Exemplos resolvidos

### Drone: 2 km leste, 3 km norte, 2 km oeste. Qual o deslocamento?

1. x: 2 − 2 = 0.
2. y: 3.
3. R_x = 0; R_y = 3.
4. R = 3 km.
5. Para o norte.

## Prática guiada

Some (2, 5) e (4, −1).

- Pista 1: some x.
- Pista 2: some y.
- Pista 3: (6, 4).

**Resposta:** (6, 4)

## Onde se usa

- Navegação
- Robótica
- Estruturas

## Erros comuns

- Somar módulos sempre.
- Esquecer sinais das componentes.
- Usar −cos na fórmula.
- Achar que a ordem importa.

## Resumo

- Polígono: ponta com origem.
- Componentes: some x e y.
- R² = a² + b² + 2ab cos θ.
- a − b = a + (−b).

## Referências

- Halliday, D.; Resnick, R. Fundamentos de Física
- Hewitt, P. Física Conceitual
