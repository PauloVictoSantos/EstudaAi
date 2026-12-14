---
id: mat-4-07-02
titulo: "Demonstrações: direta, contrapositiva e contradição"
objetivos:
  - Escolher e redigir demonstrações direta, por contrapositiva e por
    contradição (absurdo), e refutar afirmações com contraexemplos.
habilidades:
  - mat.log.proposicoes
minutos: 25
status: publicado
fonte: docs/curriculo/completo-matematica.json (les_mat_100 v2)
revisado_em: 2026-12-14
---

## Objetivo

- Escolher e redigir demonstrações direta, por contrapositiva e por contradição (absurdo), e refutar afirmações com contraexemplos.

## Por que isso importa

Na matemática, não basta testar exemplos: é preciso provar que algo vale sempre. E para derrubar uma afirmação geral, basta um único contraexemplo. Esta lição mostra as principais formas de provar.

## Conhecimentos prévios

- Lógica e indução (les_mat_099)
- Números pares, ímpares e primos

## Explicação

Demonstração direta: parte da hipótese e, por passos lógicos, chega à conclusão. Ex.: se n é par, n = 2k, então n² = 4k² = 2(2k²), que é par.

Contrapositiva: para provar p → q, prova-se ¬q → ¬p, que é equivalente. Ex.: 'se n² é par, n é par' prova-se mostrando que 'se n é ímpar, n² é ímpar'.

Contradição (absurdo): supõe-se que a tese é falsa e chega-se a algo impossível. Ex.: √2 é irracional; supondo √2 = a/b irredutível, chega-se a a e b pares, absurdo.

Contraexemplo: para refutar 'todo x tem P', basta um x sem P. Ex.: 'todo primo é ímpar' cai com o 2.

Escolha: use a direta quando a hipótese dá algo concreto; a contrapositiva quando a negação da tese é mais fácil; o absurdo para provar que algo não existe ou é impossível.

Erros comuns: provar só com exemplos, confundir contrapositiva com recíproca e esquecer de chegar a uma contradição real. Exemplos ilustram, mas só a demonstração garante para todos os casos.

## Na prática

- Par ao quadrado é par (direta)
- Existem infinitos primos (absurdo)

## Comparações

- Direta × contrapositiva.
- Contrapositiva × recíproca.
- Prova × contraexemplo.

## Exemplos resolvidos

### Prove que a soma de dois ímpares é par.

1. Sejam 2a + 1 e 2b + 1.
2. Some: 2a + 2b + 2.
3. Coloque 2 em evidência: 2(a + b + 1).
4. a + b + 1 é inteiro.
5. Logo a soma é par.

## Prática guiada

Refute: 'n² + n + 41 é primo para todo n natural'.

- Pista 1: teste n = 40.
- Pista 2: 1 600 + 40 + 41 = 1 681.
- Pista 3: 1 681 = 41².

**Resposta:** n = 40 é contraexemplo

## Onde se usa

- Matemática pura
- Verificação de software
- Criptografia

## Erros comuns

- Provar com exemplos.
- Contrapositiva = recíproca.
- Absurdo sem contradição.
- Contraexemplo que não satisfaz a hipótese.

## Resumo

- Direta: hipótese → tese.
- Contrapositiva: ¬q → ¬p.
- Absurdo: negar e contradizer.
- Um contraexemplo refuta.

## Referências

- BNCC, EM13MAT315 (argumentação)
