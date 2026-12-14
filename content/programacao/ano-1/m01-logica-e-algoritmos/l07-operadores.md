---
id: prog-1-01-07
titulo: Operadores
objetivos:
  - Usar operadores aritméticos (+, -, *, /, //, %, **), relacionais (==, !=, <,
    >, <=, >=) e lógicos (and, or, not) em Python, respeitando a precedência e
    prevendo o resultado de expressões.
habilidades:
  - prog.py.operadores
minutos: 25
status: publicado
fonte: docs/curriculo/completo-programacao.json (les_prog_004)
revisado_em: 2026-12-14
---

## Objetivo

- Usar operadores aritméticos (+, -, *, /, //, %, **), relacionais (==, !=, <, >, <=, >=) e lógicos (and, or, not) em Python, respeitando a precedência e prevendo o resultado de expressões.

## Por que isso importa

Calcular troco, saber se um número é par, checar se o aluno passou (nota ≥ 6 e frequência ≥ 75%): tudo isso usa operadores.

## Conhecimentos prévios

- Entrada e saída (les_prog_003)

## Explicação

Aritméticos: + - * / (divisão real: 7/2 = 3.5), // (divisão inteira: 7//2 = 3), % (resto: 7%2 = 1), ** (potência: 2**3 = 8).

Relacionais devolvem bool: 5 > 3 → True; 4 == 4 → True; 4 != 4 → False. Atenção: = atribui, == compara.

Lógicos: and (ambos verdadeiros), or (pelo menos um), not (inverte).

Precedência: ** > *, /, //, % > +, - > relacionais > not > and > or. Use parênteses para clareza.

Atribuição composta: x += 1 (x = x + 1), x *= 2.

## Exemplos resolvidos

### Verificar se n = 14 é par.

1. n % 2 → 0
2. 0 == 0 → True
3. n % 2 == 0 é True: par

## Prática guiada

Aprovado se nota >= 6 e freq >= 75. nota=7, freq=70?

- 7>=6 True
- 70>=75 False
- True and False

**Resposta:** False (reprovado por frequência).

## Erros comuns

- Usar = em vez de == na comparação
- Esperar 7/2 = 3

## Resumo

- / real, // inteira, % resto, ** potência
- relacionais → bool
- and, or, not; parênteses
