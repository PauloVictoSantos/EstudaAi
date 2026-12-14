---
id: fis-3-03-01
titulo: Associação de resistores
objetivos:
  - Calcular a resistência equivalente em associações em série, em paralelo e
    mistas, determinar correntes e tensões em cada resistor e explicar por que
    as instalações residenciais usam ligação em paralelo e o que é um
    curto-circuito.
habilidades:
  - fis.ele.eletrodinamica
minutos: 25
status: publicado
fonte: docs/curriculo/completo-fis.json (les_fis_067 v2)
revisado_em: 2026-12-14
---

## Objetivo

- Calcular a resistência equivalente em associações em série, em paralelo e mistas, determinar correntes e tensões em cada resistor e explicar por que as instalações residenciais usam ligação em paralelo e o que é um curto-circuito.

## Por que isso importa

Em pisca-piscas antigos, se uma lâmpada queimava, todas apagavam. Em casa, desligar a TV não apaga a geladeira. A diferença está no modo de ligar: em série ou em paralelo.

## Conhecimentos prévios

- Leis de Ohm (les_fis_066)

## Explicação

Associação em série: os resistores ficam um após o outro, num só caminho.

Em série, a corrente é a mesma em todos e as tensões se somam: U = U₁ + U₂ + ...

Resistência equivalente em série: R_eq = R₁ + R₂ + ... É maior que qualquer uma delas.

Associação em paralelo: os resistores ficam ligados aos mesmos dois pontos, em caminhos separados.

Em paralelo, a tensão é a mesma em todos e as correntes se somam: i = i₁ + i₂ + ...

Resistência equivalente em paralelo: 1/R_eq = 1/R₁ + 1/R₂ + ... É menor que a menor delas.

Atalhos: dois resistores em paralelo: R_eq = R₁·R₂/(R₁ + R₂). n resistores iguais a R: R/n.

Associação mista: resolva por partes, substituindo grupos em série ou em paralelo pelo equivalente.

Curto-circuito: um fio de resistência quase nula liga dois pontos; a corrente desvia por ele e pode ficar enorme.

## Na prática

- pisca-pisca
- instalação da casa
- chuveiro
- tomadas

## Comparações

- Série × paralelo.
- Tensão igual × corrente igual.
- R_eq maior × menor.

## Exemplos resolvidos

### Resistores de 6 Ω e 3 Ω em paralelo, com 12 V. Ache R_eq e a corrente total.

1. R_eq = 6·3/(6 + 3).
2. = 18/9 = 2 Ω.
3. i = U/R_eq.
4. 12/2.
5. i = 6 A.

## Prática guiada

Três resistores de 4 Ω em série. R_eq?

- Pista 1: somar.
- Pista 2: 4 + 4 + 4.
- Pista 3: ohms.

**Resposta:** 12 Ω

## Onde se usa

- Instalações elétricas
- Divisores de tensão
- Eletrônica

## Erros comuns

- Somar resistências em paralelo.
- Achar que a corrente se divide em série.
- Esquecer de inverter 1/R_eq.
- Achar que paralelo aumenta R.

## Resumo

- Série: soma; i igual.
- Paralelo: inversos; U igual.
- Iguais em paralelo: R/n.
- Casas: paralelo.

## Referências

- Halliday, D.; Resnick, R. Fundamentos de Física
- Hewitt, P. Física Conceitual
