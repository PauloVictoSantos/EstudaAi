---
id: mat-1-02-04
titulo: Divisibilidade por 3, 6 e 9
objetivos:
  - Usar a soma dos algarismos para testar divisibilidade por 3 e por 9
  - Combinar critérios para testar divisibilidade por 6 (e por 4)
habilidades: [mat.div.criterios]
bncc: [EF06MA04]
minutos: 14
status: publicado
fonte: conteúdo próprio
licenca: CC BY 4.0
revisado_em: 2026-12-06
---

## Por que isso importa

Para 3 e 9, olhar o último algarismo não adianta: 13 termina em 3 e não é divisível por 3. O truque é **somar os algarismos**. Com ele você testa números enormes de cabeça.

## Explicação

### Por 3

Um número é divisível por 3 quando a **soma dos seus algarismos** é divisível por 3.

- 4.512 → $4 + 5 + 1 + 2 = 12$ → 12 é divisível por 3 → **sim**.
- 572 → $5 + 7 + 2 = 14$ → **não**.

### Por 9

Mesma ideia: a soma dos algarismos precisa ser divisível por **9**.

- 7.326 → $7 + 3 + 2 + 6 = 18$ → **sim** (e também por 3).
- 4.512 → soma 12 → divisível por 3, mas **não** por 9.

Todo número divisível por 9 é divisível por 3; o contrário nem sempre.

### Por 6

Divisível por 6 = divisível por **2 e por 3** ao mesmo tempo.

- 408 → par ✔, soma 12 ✔ → **sim**.
- 405 → soma 9 ✔, mas é ímpar ✘ → **não**.

### Bônus: por 4

Divisível por 4 quando os **dois últimos algarismos** formam um número divisível por 4 (ou são 00).

- 3.716 → 16 ✔ · 3.718 → 18 ✘ · 500 → 00 ✔

## Exemplos resolvidos

### 2.358 é divisível por 6?

1. Par? Termina em 8 → sim.
2. Soma: $2 + 3 + 5 + 8 = 18$ → divisível por 3.
3. **Sim, por 2 e por 3, logo por 6.**

### Que algarismo completa 5_1 para ser divisível por 9?

1. Soma: $5 + ? + 1 = 6 + ?$ precisa ser 9 (ou 18).
2. $? = 3$ → **531** (5 + 3 + 1 = 9).

## Erros comuns

- Testar 3 olhando o último algarismo.
- Achar que divisível por 3 garante divisível por 9 (12 é contraexemplo).
- Para 6, checar só o 3 e esquecer que precisa ser par.

## Dicas

- Se a soma ainda for grande, some de novo: 9.999 → 36 → 9.
- 6 = 2 × 3: os dois critérios juntos.

## Glossário

- **Soma dos algarismos**: somar cada dígito do número.
- **Contraexemplo**: exemplo que mostra que uma afirmação é falsa.

## Resumo

- 3: soma dos algarismos divisível por 3.
- 9: soma dos algarismos divisível por 9.
- 6: par e divisível por 3. 4: dois últimos algarismos divisíveis por 4.
