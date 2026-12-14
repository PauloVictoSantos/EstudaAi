---
id: fis-5-01-04
titulo: Poço de potencial e oscilador
objetivos:
  - Resolver o poço de potencial infinito obtendo E_n = n²h²/(8mL²) e funções de
    onda senoidais, calcular razões entre níveis, aplicar os níveis do oscilador
    harmônico quântico E_n = ħω(n + 1/2), explicar a energia de ponto zero e
    descrever qualitativamente o tunelamento.
habilidades:
  - fis.teo.quantica
minutos: 25
status: rejeitado
fonte: docs/curriculo/completo-fis.json (les_fis_096 v2)
revisado_em: null
---

## Objetivo

- Resolver o poço de potencial infinito obtendo E_n = n²h²/(8mL²) e funções de onda senoidais, calcular razões entre níveis, aplicar os níveis do oscilador harmônico quântico E_n = ħω(n + 1/2), explicar a energia de ponto zero e descrever qualitativamente o tunelamento.

## Por que isso importa

Pontos quânticos em telas de TV mudam de cor conforme o tamanho, e moléculas vibram em níveis discretos. Os dois modelos mais simples da quântica explicam esses fenômenos.

## Conhecimentos prévios

- Mecânica quântica: postulados (les_fis_095)
- Oscilações (les_fis_086)

## Explicação

Poço infinito de largura L: a partícula fica presa entre paredes; ψ = 0 nas paredes.

Soluções: ψ_n(x) = √(2/L)·sen(nπx/L), com n = 1, 2, 3...

Energias: E_n = n²h²/(8mL²); os níveis crescem com n².

Não existe n = 0: a menor energia é E₁ > 0, chamada energia de ponto zero.

Diminuir L aumenta as energias; por isso pontos quânticos menores emitem luz mais azul.

O estado n tem n − 1 nós internos.

Oscilador harmônico quântico: E_n = ħω(n + 1/2), n = 0, 1, 2...

Os níveis do oscilador são igualmente espaçados por ħω; o fundamental tem ħω/2.

Tunelamento: num poço de paredes finitas, ψ penetra na barreira e a partícula pode atravessá-la, mesmo sem energia clássica suficiente.

O tunelamento explica o decaimento alfa e o funcionamento do microscópio de tunelamento.

## Na prática

- ponto quântico
- vibração molecular
- microscópio de tunelamento
- decaimento alfa

## Comparações

- Poço × oscilador.
- n² × linear.
- Clássico × tunelamento.

## Exemplos resolvidos

### No poço infinito, E₁ = 2 eV. Quanto vale E₃?

1. E_n = n²E₁.
2. n = 3.
3. 3² = 9.
4. 9 · 2.
5. E₃ = 18 eV.

## Prática guiada

Oscilador com ħω = 0,2 eV. E₀?

- Pista 1: E = ħω(n + 1/2).
- Pista 2: n = 0.
- Pista 3: 0,2/2.

**Resposta:** 0,1 eV

## Onde se usa

- Pontos quânticos
- Espectroscopia
- Microscopia

## Erros comuns

- Usar n = 0 no poço infinito.
- Achar que os níveis do poço são igualmente espaçados.
- Esquecer o 1/2 do oscilador.
- Achar que tunelamento viola a conservação da energia.

## Resumo

- E_n ∝ n²/L².
- E₁ > 0.
- Oscilador: ħω(n + 1/2).
- Tunelamento existe.

## Referências

- Griffiths, D. J. Mecânica Quântica
- Tipler, P. A. Física Moderna
