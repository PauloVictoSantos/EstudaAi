---
id: fis-2-01-03
titulo: Lançamento horizontal
objetivos:
  - Analisar o lançamento horizontal como a composição de um MRU na horizontal e
    uma queda livre na vertical, calculando o tempo de queda, o alcance
    horizontal e a velocidade no impacto, desprezando a resistência do ar.
habilidades:
  - fis.cin.plano
minutos: 25
status: publicado
fonte: docs/curriculo/completo-fis.json (les_fis_021 v2)
revisado_em: 2026-12-14
---

## Objetivo

- Analisar o lançamento horizontal como a composição de um MRU na horizontal e uma queda livre na vertical, calculando o tempo de queda, o alcance horizontal e a velocidade no impacto, desprezando a resistência do ar.

## Por que isso importa

Uma bola rola pela mesa e cai pela borda. Outra é simplesmente solta da mesma altura. Qual chega primeiro ao chão? Sem ar, as duas chegam juntas: o movimento para frente não muda o tempo de queda.

## Conhecimentos prévios

- Queda livre (les_fis_020)
- Decomposição de vetores (les_fis_014)

## Explicação

No lançamento horizontal, o corpo sai com velocidade v₀ na horizontal, de uma altura H.

Princípio da independência (Galileu): os movimentos horizontal e vertical acontecem ao mesmo tempo, mas um não interfere no outro.

Horizontal: MRU com velocidade v₀ constante. x = v₀·t.

Vertical: queda livre a partir do repouso. y = g·t²/2 e v_y = g·t.

O tempo de queda depende só da altura: t = √(2H/g). Não depende de v₀.

Alcance: A = v₀·t_queda.

Velocidade no impacto: combine as componentes, v = √(v₀² + v_y²).

A trajetória é um arco de parábola.

Para resolver, comece sempre pela vertical: use a altura para achar o tempo de queda. Depois, use esse mesmo tempo na horizontal para achar o alcance, e por fim combine as componentes para a velocidade final.

## Na prática

- bola saindo da mesa
- pacote solto de avião
- água de mangueira horizontal
- pedra atirada de um penhasco

## Comparações

- Horizontal × vertical.
- Lançada × solta.
- Tempo × alcance.

## Exemplos resolvidos

### Uma bola sai de uma mesa de 1,25 m a 2 m/s (g = 10). Qual o alcance?

1. 1,25 = 5t².
2. t² = 0,25; t = 0,5 s.
3. A = 2 · 0,5.
4. A = 1 m.
5. Alcance 1 m.

## Prática guiada

De 20 m de altura (g = 10), quanto tempo leva a queda?

- Pista 1: 20 = 5t².
- Pista 2: t² = 4.
- Pista 3: raiz.

**Resposta:** 2 s

## Onde se usa

- Entrega aérea
- Esportes
- Engenharia de fontes

## Erros comuns

- Achar que v₀ muda o tempo de queda.
- Aplicar g na horizontal.
- Esquecer de combinar componentes.
- Usar v₀ na queda vertical.

## Resumo

- Horizontal: MRU.
- Vertical: queda livre.
- t depende só de H.
- A = v₀ · t.

## Referências

- Galilei, G. Duas Novas Ciências
- Halliday, D.; Resnick, R. Fundamentos de Física
