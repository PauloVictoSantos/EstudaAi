---
id: fis-4-03-01
titulo: Lei de Gauss
objetivos:
  - Calcular o fluxo elétrico através de superfícies, aplicar a lei de Gauss Φ =
    Q_int/ε₀ escolhendo superfícies gaussianas por simetria, obter o campo de
    carga pontual, esfera, fio e plano infinitos e justificar por que o campo é
    nulo no interior de um condutor em equilíbrio.
habilidades:
  - fis.uni.eletromag
minutos: 25
status: publicado
fonte: docs/curriculo/completo-fis.json (les_fis_089 v2)
revisado_em: 2026-12-14
---

## Objetivo

- Calcular o fluxo elétrico através de superfícies, aplicar a lei de Gauss Φ = Q_int/ε₀ escolhendo superfícies gaussianas por simetria, obter o campo de carga pontual, esfera, fio e plano infinitos e justificar por que o campo é nulo no interior de um condutor em equilíbrio.

## Por que isso importa

Calcular o campo de uma distribuição de cargas somando cada pedacinho é trabalhoso. Quando há simetria, a lei de Gauss resolve em poucas linhas, e explica por que um carro protege quem está dentro de um raio.

## Conhecimentos prévios

- Campo elétrico (les_fis_063)
- Cálculo aplicado à mecânica (les_fis_085)

## Explicação

Fluxo elétrico: Φ = E·A·cos θ, quantas linhas de campo atravessam uma superfície.

Lei de Gauss: o fluxo total por uma superfície fechada é Φ = Q_int/ε₀, com ε₀ ≈ 8,85·10⁻¹² C²/(N·m²).

Só a carga interna conta; cargas externas geram fluxo que entra e sai, somando zero.

Superfície gaussiana: superfície imaginária escolhida para que E seja constante e perpendicular nela.

Carga pontual ou esfera (fora dela): esfera gaussiana dá E·4πr² = Q/ε₀, logo E = kQ/r².

Fio infinito com densidade λ: cilindro gaussiano dá E = λ/(2πε₀r); cai com 1/r.

Plano infinito com densidade σ: E = σ/(2ε₀), uniforme e independente da distância.

Dentro de um condutor em equilíbrio, E = 0 e toda a carga fica na superfície.

Gaiola de Faraday: o interior de uma casca condutora fica blindado de campos externos.

Dentro de uma casca esférica uniformemente carregada, o campo também é nulo.

## Na prática

- gaiola de Faraday
- carro e raio
- capacitor plano
- cabo coaxial

## Comparações

- Pontual × fio × plano.
- Condutor × isolante.
- Carga interna × externa.

## Exemplos resolvidos

### Superfície fechada contém +2 μC e −5 μC. Fluxo?

1. Q_int = −3 μC.
2. Φ = Q/ε₀.
3. −3·10⁻⁶/8,85·10⁻¹².
4. Φ ≈ −3,4·10⁵ N·m²/C.
5. Sinal: fluxo para dentro.

## Prática guiada

Placa de 2 m² com E = 100 N/C perpendicular. Fluxo?

- Pista 1: Φ = E·A.
- Pista 2: 100 · 2.
- Pista 3: N·m²/C.

**Resposta:** 200 N·m²/C

## Onde se usa

- Blindagem eletrostática
- Capacitores
- Cabos coaxiais

## Erros comuns

- Contar cargas externas.
- Achar que Gauss vale só com simetria (só fica fácil).
- Esquecer cos θ.
- Achar que há campo dentro do condutor.

## Resumo

- Φ = Q_int/ε₀.
- Pontual: 1/r².
- Fio: 1/r.
- Plano: uniforme.

## Referências

- Halliday, D.; Resnick, R. Fundamentos de Física
- Nussenzveig, H. M. Curso de Física Básica
