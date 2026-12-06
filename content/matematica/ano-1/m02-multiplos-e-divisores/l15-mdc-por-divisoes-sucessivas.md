---
id: mat-1-02-15
titulo: MDC por divisões sucessivas
objetivos:
  - Calcular o MDC pelo método das divisões sucessivas (algoritmo de Euclides)
  - Usar o MDC para simplificar frações de uma vez
habilidades: [mat.div.mdc-mmc]
bncc: [EF06MA05, EF06MA06]
minutos: 15
status: publicado
fonte: conteúdo próprio
licenca: CC BY 4.0
revisado_em: 2026-12-06
---

## Por que isso importa

Fatorar números grandes como 1.071 e 462 é trabalhoso. O método das **divisões sucessivas**, criado por Euclides, acha o MDC só com divisões e restos, e é o mesmo que computadores usam até hoje.

## Explicação

### O método

1. Divida o maior pelo menor.
2. Se o resto for 0, o divisor é o MDC.
3. Se não, divida o divisor anterior pelo resto e repita.

### MDC(84, 36)

- $84 \div 36 = 2$, resto **12**.
- $36 \div 12 = 3$, resto **0**.

O último divisor foi 12: **MDC(84, 36) = 12**.

### Por que funciona?

Todo divisor comum de 84 e 36 também divide o resto $84 - 2 \times 36 = 12$. Assim o problema vai encolhendo sem mudar o MDC.

### Usando o MDC

Para simplificar $\frac{84}{36}$ de uma só vez, divida os dois termos pelo MDC 12: $\frac{7}{3}$.

## Exemplos resolvidos

### MDC(1.071, 462)

- $1.071 \div 462 = 2$, resto 147.
- $462 \div 147 = 3$, resto 21.
- $147 \div 21 = 7$, resto 0.

**MDC = 21.**

## Erros comuns

- Parar no primeiro resto em vez de continuar.
- Responder o último resto (que é 0) em vez do último divisor.
- Dividir o menor pelo maior.

## Dicas

- Organize em tabela: dividendo, divisor, resto.
- Se o primeiro resto já for 0, o menor número é o MDC.

## Glossário

- **Algoritmo**: sequência de passos que resolve um problema.
- **Resto**: o que sobra numa divisão não exata.

## Resumo

- Divide o maior pelo menor; depois o divisor pelo resto.
- Quando o resto der 0, o último divisor é o MDC.
- MDC simplifica frações de uma vez.
