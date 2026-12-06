---
id: mat-1-02-12
titulo: Crivo de Eratóstenes
objetivos:
  - Encontrar os primos até 100 riscando múltiplos
  - Saber até onde é preciso testar divisores
habilidades: [mat.div.primos]
bncc: [EF06MA04, EF06MA05, EF06MA06]
minutos: 15
status: publicado
fonte: conteúdo próprio
licenca: CC BY 4.0
revisado_em: 2026-12-06
---

## Por que isso importa

Testar número por número para ver quais são primos é lento. Há mais de 2.000 anos, o grego Eratóstenes inventou um método esperto: em vez de procurar os primos, **riscar os que não são**. O que sobra é primo.

## Explicação

### Passo a passo (até 100)

1. Escreva os números de 2 a 100.
2. O 2 é primo: risque todos os outros múltiplos de 2 (4, 6, 8…).
3. O próximo não riscado, 3, é primo: risque os múltiplos de 3 que ainda estão lá.
4. Repita com 5 e com 7.
5. Pare: o próximo primo é 11, e $11 \times 11 = 121$ já passa de 100.

O que não foi riscado são os **25 primos até 100**:

2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47, 53, 59, 61, 67, 71, 73, 79, 83, 89, 97.

### Por que parar no 7?

Se um número até 100 fosse composto, ele teria um divisor primo **no máximo igual a 10** (pois $10 \times 10 = 100$). Os primos até 10 são 2, 3, 5 e 7.

### Regra geral para testar um número

Para saber se $n$ é primo, basta testar os primos cujo **quadrado não passa de $n$**.

## Exemplos resolvidos

### 91 é primo?

Testamos 2, 3, 5 e 7 ($7^2 = 49 \le 91$, $11^2 = 121 > 91$). $91 \div 7 = 13$. **Não**: $91 = 7 \times 13$.

### 97 é primo?

97 não é divisível por 2, 3, 5 nem 7. Como $11^2 > 97$, **97 é primo**.

## Erros comuns

- Achar que 1 é primo: ele não entra no crivo.
- Esquecer que 2 é primo (é o único primo par).
- Achar que 91 ou 51 são primos sem testar 7 e 3.

## Dicas

- Comece a riscar os múltiplos de um primo $p$ a partir de $p^2$: os menores já foram riscados.
- Decore os primos até 50.

## Glossário

- **Crivo**: peneira; aqui, método que separa os primos dos compostos.
- **Número composto**: número maior que 1 que tem mais de dois divisores.

## Resumo

- Risque múltiplos de 2, 3, 5 e 7: o que sobra até 100 é primo.
- Há 25 primos até 100.
- Para testar $n$, use primos com quadrado ≤ $n$.
