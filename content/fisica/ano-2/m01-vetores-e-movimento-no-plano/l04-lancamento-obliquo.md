---
id: fis-2-01-04
titulo: Lançamento oblíquo
objetivos:
  - Decompor a velocidade inicial de um lançamento oblíquo, calcular tempo de
    subida, tempo de voo, altura máxima e alcance, e explicar como o ângulo
    afeta o alcance, desprezando a resistência do ar.
habilidades:
  - fis.cin.plano
minutos: 25
status: publicado
fonte: docs/curriculo/completo-fis.json (les_fis_022 v2)
revisado_em: 2026-12-14
---

## Objetivo

- Decompor a velocidade inicial de um lançamento oblíquo, calcular tempo de subida, tempo de voo, altura máxima e alcance, e explicar como o ângulo afeta o alcance, desprezando a resistência do ar.

## Por que isso importa

Num chute a gol, numa cobrança de lateral ou num arremesso de basquete, a bola sai inclinada, sobe, para de subir e desce. Escolher o ângulo certo faz a diferença entre acertar e errar.

## Conhecimentos prévios

- Lançamento horizontal (les_fis_021)

## Explicação

No lançamento oblíquo, o corpo sai com velocidade v₀ formando um ângulo θ com a horizontal.

Decomponha: v₀x = v₀·cos θ (constante, MRU) e v₀y = v₀·sen θ (lançamento vertical, MRUV com −g).

Tempo de subida: t_s = v₀y / g. Tempo de voo, voltando à mesma altura: t_v = 2·t_s.

Altura máxima: H = v₀y² / (2g).

Alcance: A = v₀x · t_v.

No ponto mais alto, v_y = 0, mas v_x continua; a velocidade lá é v₀·cos θ.

Sem ar, o alcance máximo acontece a 45°. Ângulos complementares (30° e 60°) dão o mesmo alcance, com alturas diferentes.

Na prática, a resistência do ar reduz alcance e altura.

Um bom roteiro de resolução é: decompor v₀, resolver a vertical para obter os tempos, usar o tempo de voo na horizontal e conferir se os resultados fazem sentido físico.

## Na prática

- chute a gol
- arremesso de basquete
- salto em distância
- jato de água

## Comparações

- Oblíquo × horizontal.
- 30° × 60°.
- Altura × alcance.

## Exemplos resolvidos

### Uma bola é chutada a 20 m/s, 30° (sen 30° = 0,5; cos 30° ≈ 0,87; g = 10). Ache H e A.

1. v₀y = 10 m/s; v₀x ≈ 17,4 m/s.
2. t_s = 1 s; t_v = 2 s.
3. H = 100/20 = 5 m.
4. A ≈ 17,4 · 2 = 34,8 m.
5. H = 5 m; A ≈ 34,8 m.

## Prática guiada

v₀ = 10 m/s a 90° (vertical). Qual o alcance?

- Pista 1: cos 90° = 0.
- Pista 2: v₀x = 0.
- Pista 3: A = 0.

**Resposta:** 0 m

## Onde se usa

- Esportes
- Irrigação
- Balística

## Erros comuns

- Achar que v = 0 no topo.
- Trocar seno e cosseno.
- Esquecer de dobrar o tempo de subida.
- Usar v₀ inteira na vertical.

## Resumo

- Decompor v₀.
- t_v = 2 v₀y / g.
- H = v₀y² / 2g.
- Máximo alcance a 45°.

## Referências

- Halliday, D.; Resnick, R. Fundamentos de Física
- Hewitt, P. Física Conceitual
