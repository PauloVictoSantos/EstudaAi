---
id: fis-4-02-02
titulo: Oscilações
objetivos:
  - Descrever o movimento harmônico simples por x = A·cos(ωt), calcular período
    e frequência do sistema massa-mola e do pêndulo simples, analisar a troca
    entre energia cinética e potencial na oscilação e explicar amortecimento e
    ressonância em exemplos reais.
habilidades:
  - fis.uni.mecanica
minutos: 25
status: publicado
fonte: docs/curriculo/completo-fis.json (les_fis_086 v2)
revisado_em: 2026-12-14
---

## Objetivo

- Descrever o movimento harmônico simples por x = A·cos(ωt), calcular período e frequência do sistema massa-mola e do pêndulo simples, analisar a troca entre energia cinética e potencial na oscilação e explicar amortecimento e ressonância em exemplos reais.

## Por que isso importa

Relógios de pêndulo, suspensões de carro, pontes que balançam e cordas de violão oscilam. Um mesmo modelo matemático descreve todos eles.

## Conhecimentos prévios

- Cálculo aplicado à mecânica (les_fis_085)
- Energia mecânica (les_fis_031)

## Explicação

MHS: oscilação em que a força restauradora é proporcional ao deslocamento, F = −kx.

Solução: x(t) = A·cos(ωt + φ), com amplitude A e frequência angular ω.

Massa-mola: ω = √(k/m) e período T = 2π√(m/k).

Pêndulo simples (pequenas oscilações): T = 2π√(L/g); não depende da massa nem da amplitude.

Frequência: f = 1/T; ω = 2πf.

Energia: E = kA²/2, constante. No centro, a energia é toda cinética; nos extremos, toda potencial.

Velocidade máxima: v_max = ωA, no centro. Aceleração máxima: a_max = ω²A, nos extremos.

Amortecimento: atrito reduz a amplitude com o tempo; amortecedores de carro fazem isso de propósito.

Ressonância: quando uma força periódica tem a frequência natural do sistema, a amplitude cresce muito.

Por isso engenheiros calculam as frequências naturais de prédios e pontes, e músicos usam a ressonância a favor, já que caixas de violão reforçam as vibrações das cordas.

## Na prática

- relógio de pêndulo
- suspensão
- balanço
- ponte

## Comparações

- Mola × pêndulo.
- Cinética × potencial.
- Livre × amortecido.

## Exemplos resolvidos

### Massa de 1 kg, mola de 100 N/m. Ache ω e T.

1. ω = √(k/m).
2. √100 = 10 rad/s.
3. T = 2π/ω.
4. T ≈ 0,63 s.
5. f ≈ 1,6 Hz.

## Prática guiada

Pêndulo de 1 m (g ≈ π²). Período?

- Pista 1: T = 2π√(L/g).
- Pista 2: √(1/π²) = 1/π.
- Pista 3: 2π/π.

**Resposta:** 2 s

## Onde se usa

- Relógios
- Sismógrafos
- Engenharia de estruturas

## Erros comuns

- Achar que a massa muda o período do pêndulo.
- Confundir ω com f.
- Achar que v é máxima nos extremos.
- Esquecer a raiz.

## Resumo

- F = −kx.
- T = 2π√(m/k).
- T = 2π√(L/g).
- E = kA²/2.

## Referências

- Halliday, D.; Resnick, R. Fundamentos de Física
- Nussenzveig, H. M. Curso de Física Básica
