---
id: fis-1-01-05
titulo: Conversão de unidades
objetivos:
  - Converter grandezas físicas usando fatores de conversão iguais a 1, encadear
    conversões em unidades compostas como km/h, g/cm³ e kWh, converter áreas,
    volumes e tempos e usar análise dimensional para verificar se uma fórmula ou
    resultado faz sentido.
habilidades:
  - fis.med.conversao
minutos: 25
status: rejeitado
fonte: docs/curriculo/completo-fis.json (les_fis_010 v2)
revisado_em: null
---

## Objetivo

- Converter grandezas físicas usando fatores de conversão iguais a 1, encadear conversões em unidades compostas como km/h, g/cm³ e kWh, converter áreas, volumes e tempos e usar análise dimensional para verificar se uma fórmula ou resultado faz sentido.

## Por que isso importa

A conta de luz cobra em kWh, a densidade aparece em g/cm³ e o carro anda em km/h, mas as fórmulas da física pedem J, kg/m³ e m/s. Converter com segurança é uma habilidade que evita erros de mil vezes.

## Conhecimentos prévios

- Notação científica em física (les_fis_009)
- Unidades do SI (les_fis_002)

## Explicação

Um fator de conversão é uma fração igual a 1, como (1 000 m / 1 km) ou (1 h / 3 600 s). Multiplicar por ele muda a unidade sem mudar a grandeza.

Escolha o fator de modo que a unidade indesejada se cancele: 2,5 h · (3 600 s / 1 h) = 9 000 s.

Em unidades compostas, converta cada parte: 72 km/h · (1 000 m / 1 km) · (1 h / 3 600 s) = 20 m/s.

Densidade: 1 g/cm³ = 1 000 kg/m³, porque 1 g = 10⁻³ kg e 1 cm³ = 10⁻⁶ m³.

Energia elétrica: 1 kWh = 1 000 W · 3 600 s = 3,6 × 10⁶ J.

Área e volume elevam o fator: 1 km² = 10⁶ m², 1 cm³ = 10⁻⁶ m³, 1 L = 10⁻³ m³.

Análise dimensional: os dois lados de uma equação devem ter as mesmas unidades. Se v = d/t, então m/s = m/s. Se um resultado de velocidade sai em m·s, há erro.

Converta tudo para o SI antes de aplicar as fórmulas.

## Na prática

- kWh na conta de luz
- densidade da água
- km/h no trânsito
- litros e m³

## Comparações

- Fator certo × invertido.
- Linear × área × volume.
- Unidade × dimensão.

## Exemplos resolvidos

### Converta 2 kWh para joules.

1. 1 kWh = 3,6 × 10⁶ J.
2. 2 · 3,6 × 10⁶.
3. = 7,2 × 10⁶ J.
4. Confira: 2 000 W · 7 200 s.
5. = 7,2 × 10⁶ J.

## Prática guiada

Converta 3 h para segundos.

- Pista 1: 1 h = 3 600 s.
- Pista 2: 3 · 3 600.
- Pista 3: cancele h.

**Resposta:** 10 800 s

## Onde se usa

- Contas de energia
- Receitas
- Engenharia

## Erros comuns

- Fator invertido.
- Esquecer o quadrado ou cubo.
- Converter só metade da unidade.
- Calcular fora do SI.

## Resumo

- Fator de conversão = 1.
- Cancele unidades.
- Área: ²; volume: ³.
- Confira dimensões.

## Referências

- INMETRO. Sistema Internacional de Unidades
- Halliday, D.; Resnick, R. Fundamentos de Física
