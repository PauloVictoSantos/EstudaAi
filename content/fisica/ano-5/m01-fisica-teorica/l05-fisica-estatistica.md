---
id: fis-5-01-05
titulo: Física estatística
objetivos:
  - Contar microestados de sistemas simples, calcular a entropia de Boltzmann S
    = k·ln W, usar o fator de Boltzmann para comparar populações de níveis,
    aplicar o teorema da equipartição para obter a energia média de gases e
    interpretar a segunda lei como tendência ao macroestado mais provável.
habilidades:
  - fis.teo.classica
minutos: 25
status: publicado
fonte: docs/curriculo/completo-fis.json (les_fis_097 v2)
revisado_em: 2026-12-14
---

## Objetivo

- Contar microestados de sistemas simples, calcular a entropia de Boltzmann S = k·ln W, usar o fator de Boltzmann para comparar populações de níveis, aplicar o teorema da equipartição para obter a energia média de gases e interpretar a segunda lei como tendência ao macroestado mais provável.

## Por que isso importa

Por que o perfume se espalha pela sala e nunca volta sozinho ao frasco? Não há lei proibindo, mas a probabilidade é tão pequena que nunca a vemos. A física estatística explica a termodinâmica contando possibilidades.

## Conhecimentos prévios

- Termodinâmica (les_fis_088)
- Gases ideais (les_fis_047)

## Explicação

Microestado: configuração detalhada de todas as partículas. Macroestado: descrição por grandezas como P, V e T.

Multiplicidade W: número de microestados compatíveis com um macroestado.

Entropia de Boltzmann: S = k·ln W, com k ≈ 1,38·10⁻²³ J/K.

O macroestado mais provável é o de maior W; sistemas grandes ficam quase sempre perto dele.

A segunda lei é estatística: a entropia tende a aumentar porque há muito mais microestados desordenados.

Fator de Boltzmann: a probabilidade de um estado de energia E é proporcional a e^(−E/kT).

Razão de populações: N₂/N₁ = e^(−ΔE/kT); níveis altos ficam mais ocupados quando T sobe.

Equipartição: cada termo quadrático da energia contribui com kT/2 em média.

Gás monoatômico: 3 graus de translação, energia média 3kT/2 por partícula.

Distribuição de Maxwell: as moléculas têm velocidades variadas; a média cresce com √T.

## Na prática

- perfume na sala
- moedas
- atmosfera
- laser

## Comparações

- Micro × macroestado.
- Ordenado × desordenado.
- Baixa × alta temperatura.

## Exemplos resolvidos

### 4 moedas. Quantos microestados têm 2 caras?

1. W = C(4,2).
2. 4!/(2!·2!).
3. 24/4.
4. W = 6.
5. É o macroestado mais provável.

## Prática guiada

Gás monoatômico a T. Energia média por partícula?

- Pista 1: 3 termos quadráticos.
- Pista 2: kT/2 cada.
- Pista 3: somar.

**Resposta:** 3kT/2

## Onde se usa

- Termodinâmica
- Química
- Física de materiais

## Erros comuns

- Confundir micro e macroestado.
- Achar que a segunda lei é absoluta para poucas partículas.
- Esquecer o sinal negativo no expoente.
- Usar log decimal em S = k·ln W.

## Resumo

- S = k·ln W.
- Mais W, mais provável.
- e^(−E/kT).
- kT/2 por termo.

## Referências

- Reif, F. Fundamentals of Statistical and Thermal Physics
- Nussenzveig, H. M. Curso de Física Básica
