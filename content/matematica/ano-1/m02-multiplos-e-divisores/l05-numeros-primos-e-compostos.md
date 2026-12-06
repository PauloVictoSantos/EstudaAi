---
id: mat-1-02-05
titulo: Números primos e compostos
objetivos:
  - Reconhecer números primos e compostos pelos seus divisores
  - Testar se um número é primo dividindo por primos pequenos
habilidades: [mat.div.primos]
bncc: [EF06MA05]
minutos: 12
status: publicado
fonte: conteúdo próprio
licenca: CC BY 4.0
revisado_em: 2026-12-06
---

## Por que isso importa

Os números primos são os "tijolos" da multiplicação: todo número se monta com eles. Eles também protegem senhas e compras na internet, porque decompor números enormes em primos é muito difícil até para computadores.

## Explicação

### Primo

Um número natural é **primo** quando tem **exatamente dois divisores**: 1 e ele mesmo.

- 7 → divisores {1, 7} → primo.
- 13 → {1, 13} → primo.

### Composto

Tem **mais de dois** divisores.

- 12 → {1, 2, 3, 4, 6, 12} → composto.
- 9 → {1, 3, 9} → composto.

### Casos especiais

- **1** tem um divisor só: **não é primo nem composto**.
- **2** é o único primo **par**. Todo outro par é divisível por 2, logo composto.

### Primos até 50

2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47.

### Como testar

Divida o número pelos primos 2, 3, 5, 7… até que o primo ao quadrado passe do número. Se nenhum dividir, é primo.

- 97: não é divisível por 2, 3, 5 nem 7; e $11 \times 11 = 121 > 97$ → **primo**.

## Exemplos resolvidos

### 51 é primo?

1. Soma dos algarismos: $5 + 1 = 6$ → divisível por 3.
2. $51 = 3 \times 17$ → **composto**.

### 89 é primo?

1. Não é par, soma 17 (não é divisível por 3), não termina em 0 ou 5, $89 \div 7$ deixa resto 5.
2. $10 \times 10 = 100 > 89$, então basta testar até 7 → **primo**.

## Erros comuns

- Dizer que 1 é primo.
- Achar que todo ímpar é primo (9, 15, 21 são compostos).
- Esquecer que 2 é primo.

## Dicas

- Use os critérios de divisibilidade para testar 2, 3 e 5 de cabeça.
- Números terminados em 5 (exceto o 5) nunca são primos.

## Glossário

- **Primo**: exatamente dois divisores.
- **Composto**: mais de dois divisores.

## Resumo

- Primo: divisores 1 e ele mesmo. Composto: mais de dois.
- 1 não é primo nem composto; 2 é o único primo par.
- Teste com 2, 3, 5, 7… até o quadrado passar do número.
