---
id: fis-1-03-06
titulo: Plano inclinado
objetivos:
  - Decompor o peso de um corpo num plano inclinado em componentes paralela e
    perpendicular à rampa, calcular normal e aceleração sem atrito e com atrito,
    e determinar se o corpo permanece em repouso.
habilidades:
  - fis.din.aplicacoes
minutos: 25
status: publicado
fonte: docs/curriculo/completo-fis.json (les_fis_029 v2)
revisado_em: 2026-12-14
---

## Objetivo

- Decompor o peso de um corpo num plano inclinado em componentes paralela e perpendicular à rampa, calcular normal e aceleração sem atrito e com atrito, e determinar se o corpo permanece em repouso.

## Por que isso importa

Rampas de acessibilidade, escorregadores e estradas de serra são planos inclinados. Quanto mais íngreme, mais fácil escorregar e mais difícil subir. A física explica esse efeito decompondo o peso em duas partes.

## Conhecimentos prévios

- Atrito (les_fis_028)
- Decomposição de vetores (les_fis_014)

## Explicação

Num plano inclinado de ângulo α, o peso P = m·g se decompõe em duas componentes.

Componente paralela à rampa: P_x = P·sen α, que puxa o corpo rampa abaixo.

Componente perpendicular: P_y = P·cos α, que pressiona o corpo contra a rampa. Sem outras forças, a normal é N = P·cos α.

Sem atrito, a aceleração rampa abaixo é a = g·sen α, independente da massa.

Com atrito cinético: a = g·(sen α − μ_c·cos α), se o corpo desliza para baixo.

O corpo fica em repouso se P·sen α ≤ μ_e·P·cos α, ou seja, tg α ≤ μ_e.

Para subir com velocidade constante, sem atrito, basta uma força igual a P·sen α, menor que o peso. Por isso rampas facilitam levantar cargas.

Casos extremos: α = 0° (piso horizontal, a = 0) e α = 90° (queda livre, a = g).

## Na prática

- rampa de acessibilidade
- escorregador
- estrada de serra
- caminhão de mudança

## Comparações

- P·sen α × P·cos α.
- Com × sem atrito.
- Ângulo pequeno × grande.

## Exemplos resolvidos

### Um bloco de 4 kg desce uma rampa de 30° sem atrito (g = 10, sen 30° = 0,5). Qual a aceleração?

1. a = g · sen α.
2. a = 10 · 0,5.
3. a = 5 m/s².
4. Não depende da massa.
5. Rampa abaixo.

## Prática guiada

Qual a componente do peso ao longo de uma rampa de 30° para P = 200 N?

- Pista 1: P·sen α.
- Pista 2: 200 · 0,5.
- Pista 3: newtons.

**Resposta:** 100 N

## Onde se usa

- Acessibilidade
- Construção
- Transporte

## Erros comuns

- Trocar seno e cosseno.
- Usar N = P na rampa.
- Esquecer o atrito.
- Achar que massa muda a sem atrito.

## Resumo

- P_x = P sen α.
- N = P cos α.
- a = g sen α sem atrito.
- Repouso se tg α ≤ μ_e.

## Referências

- Halliday, D.; Resnick, R. Fundamentos de Física
- Gaspar, A. Física
