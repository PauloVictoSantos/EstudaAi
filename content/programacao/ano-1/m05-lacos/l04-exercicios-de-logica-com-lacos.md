---
id: prog-1-05-04
titulo: Exercícios de lógica com laços
objetivos:
  - Resolver problemas clássicos com laços em Python — contagem, soma,
    máximo/mínimo, divisores, números primos, sequência de Fibonacci, dígitos de
    um número — combinando condicionais e acumuladores.
habilidades:
  - prog.py.lacos
minutos: 25
status: publicado
fonte: docs/curriculo/completo-programacao.json (les_prog_018)
revisado_em: 2026-12-14
---

## Objetivo

- Resolver problemas clássicos com laços em Python — contagem, soma, máximo/mínimo, divisores, números primos, sequência de Fibonacci, dígitos de um número — combinando condicionais e acumuladores.

## Por que isso importa

Olimpíadas de programação e entrevistas usam problemas como 'é primo?' e 'Fibonacci'. Eles treinam o raciocínio com laços que você usará em todo tipo de programa.

## Conhecimentos prévios

- Laços for/while (les_prog_007–009)
- Nomes e legibilidade (les_prog_017)

## Explicação

Padrões: contador (c += 1), acumulador (s += x), máximo (if x > m: m = x), flag (encontrou = True).

Divisores de n: for d in range(1, n+1): if n % d == 0.

Primo: n > 1 e sem divisores entre 2 e √n; use break ao achar um divisor.

Fibonacci: a, b = 0, 1; repetir a, b = b, a + b.

Dígitos: while n > 0: d = n % 10; n //= 10 (soma, inverte, conta dígitos).

## Exemplos resolvidos

### Verificar se 29 é primo.

1. testar d de 2 a 5 (√29 ≈ 5.4)
2. 29 % 2, 3, 4, 5 ≠ 0
3. nenhum divisor → primo

## Prática guiada

Some os dígitos de 482.

- n % 10 → último dígito
- n //= 10

**Resposta:** 4 + 8 + 2 = 14

## Erros comuns

- Testar primo até n sem parar no primeiro divisor
- Inicializar máximo com 0 quando há negativos

## Resumo

- contador, acumulador, máximo, flag
- divisores e primos
- Fibonacci e dígitos
