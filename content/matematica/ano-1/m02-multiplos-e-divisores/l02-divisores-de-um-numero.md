---
id: mat-1-02-02
titulo: Divisores de um número
objetivos:
  - Listar todos os divisores de um número natural
  - Relacionar divisores e múltiplos
habilidades: [mat.div.criterios]
bncc: [EF06MA05]
minutos: 12
status: publicado
fonte: conteúdo próprio
licenca: CC BY 4.0
revisado_em: 2026-12-06
---

## Por que isso importa

De quantas formas dá para organizar 24 cadeiras em fileiras iguais? Em quantas equipes do mesmo tamanho dá para dividir uma turma de 30? As respostas estão nos **divisores**.

## Explicação

### O que é um divisor

$b$ é **divisor** de $a$ quando $a \div b$ é exata (resto zero).

- 5 é divisor de 20, porque $20 \div 5 = 4$, resto 0.
- 6 **não** é divisor de 20, porque $20 \div 6$ deixa resto 2.

### Divisores aparecem em pares

Se $a = b \times c$, então $b$ e $c$ são divisores de $a$.

Para 24: $1 \times 24$, $2 \times 12$, $3 \times 8$, $4 \times 6$.

$D(24) = \{1, 2, 3, 4, 6, 8, 12, 24\}$

Quando os pares começam a se repetir (6 × 4), a busca acabou.

### Divisor × múltiplo

São duas faces da mesma relação:

- 6 é **divisor** de 24 ⟺ 24 é **múltiplo** de 6.

### Fatos importantes

- O **1** é divisor de todos os números.
- Todo número é divisor de **si mesmo**.
- A lista de divisores é **finita**: nenhum divisor é maior que o próprio número (exceto no caso do 0).

## Exemplos resolvidos

### Divisores de 36

1. Pares: $1 \times 36$, $2 \times 18$, $3 \times 12$, $4 \times 9$, $6 \times 6$.
2. **D(36) = {1, 2, 3, 4, 6, 9, 12, 18, 36}** (9 divisores; o 6 aparece uma vez só).

### Equipes iguais com 30 alunos

1. Os tamanhos possíveis são os divisores de 30.
2. **1, 2, 3, 5, 6, 10, 15 ou 30 alunos por equipe.**

## Erros comuns

- Esquecer o 1 ou o próprio número na lista.
- Repetir um divisor quando o par é igual ($6 \times 6$).
- Confundir: 3 é divisor de 12, e não "múltiplo de 12".

## Dicas

- Teste de 1 em diante e pare quando o divisor passar do "par" correspondente.
- Use a tabuada ao contrário: em que tabuadas o número aparece?

## Glossário

- **Divisor**: número que divide outro de forma exata.
- **D(n)**: conjunto dos divisores de n.

## Resumo

- $b$ divide $a$ se o resto de $a \div b$ é 0.
- Divisores vêm em pares ($a = b \times c$).
- Lista finita; sempre contém 1 e o próprio número.
