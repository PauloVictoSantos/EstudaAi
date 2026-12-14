---
id: fis-4-02-04
titulo: Termodinâmica
objetivos:
  - Analisar processos isotérmico, adiabático, isobárico e isocórico de gases
    ideais, calcular o trabalho como área no diagrama PV, aplicar a primeira lei
    em cada processo, calcular o rendimento máximo de Carnot e usar a variação
    de entropia ΔS = Q/T em processos reversíveis.
habilidades:
  - fis.uni.termo
minutos: 25
status: publicado
fonte: docs/curriculo/completo-fis.json (les_fis_088 v2)
revisado_em: 2026-12-14
---

## Objetivo

- Analisar processos isotérmico, adiabático, isobárico e isocórico de gases ideais, calcular o trabalho como área no diagrama PV, aplicar a primeira lei em cada processo, calcular o rendimento máximo de Carnot e usar a variação de entropia ΔS = Q/T em processos reversíveis.

## Por que isso importa

Motores, geladeiras e usinas são ciclos termodinâmicos. O ciclo de Carnot mostra o limite que nenhum motor real consegue ultrapassar, por melhor que seja a engenharia.

## Conhecimentos prévios

- Primeira lei (les_fis_048)
- Segunda lei (les_fis_049)
- Cálculo aplicado à mecânica (les_fis_085)

## Explicação

Trabalho do gás: W = ∫P dV, a área sob a curva no diagrama PV.

Isobárico (P constante): W = P·ΔV.

Isocórico (V constante): W = 0, logo ΔU = Q.

Isotérmico (T constante, gás ideal): ΔU = 0, Q = W = nRT·ln(V₂/V₁).

Adiabático: Q = 0, logo ΔU = −W; o gás esfria ao expandir. Vale PV^γ = constante.

Num ciclo, ΔU = 0 e o trabalho líquido é a área interna do ciclo no diagrama PV.

Ciclo de Carnot: duas isotermas e duas adiabáticas; rendimento máximo η = 1 − T_f/T_q, com temperaturas em kelvin.

Entropia: em processo reversível, ΔS = Q/T. Num sistema isolado, a entropia nunca diminui.

Nenhuma máquina real atinge o rendimento de Carnot por causa de atritos e irreversibilidades.

## Na prática

- motor a combustão
- geladeira
- usina térmica
- bomba de bicicleta

## Comparações

- Isotérmico × adiabático.
- Reversível × irreversível.
- Real × Carnot.

## Exemplos resolvidos

### Máquina entre 600 K e 300 K. Rendimento máximo?

1. η = 1 − T_f/T_q.
2. 300/600 = 0,5.
3. η = 1 − 0,5.
4. η = 0,5.
5. 50%.

## Prática guiada

Gás a 2·10⁵ Pa expande 0,01 m³ (isobárico). Trabalho?

- Pista 1: W = PΔV.
- Pista 2: 2·10⁵ · 0,01.
- Pista 3: J.

**Resposta:** 2 000 J

## Onde se usa

- Motores
- Refrigeração
- Geração de energia

## Erros comuns

- Usar °C no rendimento de Carnot.
- Achar que isotérmico não troca calor.
- Esquecer que adiabático não troca calor.
- Achar que entropia sempre diminui.

## Resumo

- W = área PV.
- Isocórico: W = 0.
- Adiabático: Q = 0.
- η = 1 − T_f/T_q.

## Referências

- Halliday, D.; Resnick, R. Fundamentos de Física
- Nussenzveig, H. M. Curso de Física Básica
