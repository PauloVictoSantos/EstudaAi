---
id: mat-1-02-11
titulo: Critérios combinados
objetivos:
  - Testar divisibilidade por 12, 15, 18 e 30 combinando critérios
  - Entender por que os fatores precisam ser primos entre si
habilidades: [mat.div.criterios]
bncc: [EF06MA04, EF06MA05]
minutos: 15
status: publicado
fonte: conteúdo próprio
licenca: CC BY 4.0
revisado_em: 2026-12-06
---

## Por que isso importa

Não existe uma regra própria para 12, 15 ou 18, mas dá para **combinar** critérios que você já sabe. É assim que se descobre rápido se 540 alunos cabem em equipes de 12.

## Explicação

### A ideia

Para testar um número como 12, escreva-o como produto de fatores que **não têm divisor comum além de 1** e teste cada um:

| Divisor | Teste combinado |
| --- | --- |
| 6 | 2 e 3 |
| 12 | 3 e 4 |
| 15 | 3 e 5 |
| 18 | 2 e 9 |
| 30 | 3 e 10 |
| 36 | 4 e 9 |

### Cuidado com fatores que se repetem

Para 12 **não** serve testar 2 e 6: 18 é divisível por 2 e por 6, mas não por 12. O par certo é 3 e 4, porque 3 e 4 não têm divisor comum (além do 1).

## Exemplos resolvidos

### 540 é divisível por 12?

- Por 3: $5 + 4 + 0 = 9$ ✓.
- Por 4: final 40 ✓.

**Sim**: $540 = 12 \times 45$.

### 1.215 é divisível por 15?

- Por 3: $1 + 2 + 1 + 5 = 9$ ✓.
- Por 5: termina em 5 ✓.

**Sim**: $1.215 = 15 \times 81$.

## Erros comuns

- Testar 2 e 6 para o 12 (os dois têm o fator 2 em comum).
- Testar só um dos critérios.
- Para 18, testar 3 e 6 em vez de 2 e 9.

## Dicas

- Decomponha o divisor em potências de primos diferentes: 12 = 4 × 3.
- Faça primeiro o teste mais rápido (final do número).

## Glossário

- **Primos entre si**: números cujo único divisor comum é 1, como 4 e 9.

## Resumo

- Divisor composto → teste fatores primos entre si.
- 12 = 3 × 4; 15 = 3 × 5; 18 = 2 × 9; 30 = 3 × 10.
