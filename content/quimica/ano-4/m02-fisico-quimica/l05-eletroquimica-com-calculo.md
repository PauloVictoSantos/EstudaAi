---
id: qui-4-02-05
titulo: Eletroquímica com cálculo
objetivos:
  - Calcular a ddp padrão de uma pilha a partir de potenciais de redução,
    relacionar E° e ΔG° por ΔG = −nFE, aplicar qualitativamente a equação de
    Nernst e resolver problemas de eletrólise com as leis de Faraday, incluindo
    carga, massa depositada e tempo.
habilidades:
  - qui.fq.termocinetica
minutos: 25
status: publicado
fonte: docs/curriculo/completo-qui.json (les_qui_089 v2)
revisado_em: 2026-12-14
---

## Objetivo

- Calcular a ddp padrão de uma pilha a partir de potenciais de redução, relacionar E° e ΔG° por ΔG = −nFE, aplicar qualitativamente a equação de Nernst e resolver problemas de eletrólise com as leis de Faraday, incluindo carga, massa depositada e tempo.

## Por que isso importa

Quanto tempo leva para niquelar uma peça? Quanta prata se deposita numa joia em 10 minutos? Faraday transformou essas perguntas em contas simples com carga elétrica.

## Conhecimentos prévios

- Pilhas e eletrólise (les_qui_053)
- Número de oxidação (les_qui_075)

## Explicação

Numa pilha, o cátodo é onde ocorre a redução e o ânodo, a oxidação.

ddp padrão: ΔE° = E°(cátodo) − E°(ânodo), usando potenciais de redução.

ΔE° positivo indica pilha espontânea.

Relação com energia livre: ΔG° = −nFΔE°, com F ≈ 96 500 C/mol de elétrons.

A equação de Nernst corrige o potencial para concentrações fora do padrão: E = E° − (0,0592/n) log Q a 25 °C.

Na eletrólise, a energia elétrica força uma reação não espontânea.

Carga elétrica: Q = i · t (ampère × segundo = coulomb).

Mols de elétrons = Q / 96 500.

Mols de metal depositado = mols de elétrons ÷ carga do íon (Ag⁺: 1, Cu²⁺: 2, Al³⁺: 3).

Massa depositada = mols de metal × massa molar.

Na prática, parte da corrente se perde em reações paralelas, como a liberação de hidrogênio, por isso a indústria calcula o rendimento de corrente comparando a massa real com a teórica de Faraday.

## Na prática

- pilha de Daniell
- niquelação
- refino do cobre
- produção de alumínio

## Comparações

- Pilha × eletrólise.
- Cátodo × ânodo.
- E° × E (Nernst).

## Exemplos resolvidos

### Que massa de cobre (M = 63,5) se deposita com 2 A por 9650 s?

1. Q = 2 × 9650 = 19 300 C.
2. e⁻ = 19 300/96 500 = 0,2 mol.
3. Cu²⁺: ÷ 2 = 0,1 mol.
4. × 63,5.
5. 6,35 g.

## Prática guiada

Qual a ddp de uma pilha com E°(Cu²⁺/Cu) = +0,34 V e E°(Zn²⁺/Zn) = −0,76 V?

- Pista 1: cobre é o cátodo.
- Pista 2: 0,34 − (−0,76).
- Pista 3: some.

**Resposta:** 1,10 V

## Onde se usa

- Galvanoplastia
- Metalurgia
- Baterias

## Erros comuns

- Somar os potenciais sem inverter.
- Esquecer a carga do íon.
- Usar minutos em vez de segundos.
- Multiplicar E° pelo coeficiente.

## Resumo

- ΔE° = Ecát − Eân.
- ΔG° = −nFΔE°.
- Q = i·t.
- mol e⁻ = Q/96 500.

## Referências

- Atkins, P. Princípios de Química
- Feltre, R. Físico-Química
