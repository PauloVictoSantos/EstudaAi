---
id: prog-1-01-05
titulo: Pseudocódigo
objetivos:
  - "Escrever algoritmos em pseudocódigo (português estruturado)"
  - "Traduzir pseudocódigo simples para Python"
habilidades: [prog.logica.algoritmos, prog.py.print]
minutos: 14
status: publicado
fonte: conteúdo próprio
licenca: CC BY 4.0
revisado_em: 2026-11-25
---

## Por que isso importa

Pseudocódigo é o rascunho do programa. Ele separa as duas partes difíceis: **pensar a solução** e **escrever na sintaxe** da linguagem. Com o rascunho pronto, traduzir para Python fica fácil.

## Explicação

### O que é

**Pseudocódigo** é um algoritmo escrito em português, mas com estrutura de programa: uma instrução por linha, palavras-chave fixas e sem ambiguidade. O computador não executa pseudocódigo; ele serve para você pensar.

### Palavras-chave mais usadas

| Pseudocódigo | O que faz | Em Python |
| --- | --- | --- |
| `escreva` | mostra algo na tela | `print(...)` |
| `leia` | recebe um dado | `input(...)` (Módulo 2) |
| `se … então … senão` | decide | `if … else` (Módulo 4) |
| `enquanto … faça` | repete | `while` (Módulo 5) |

### Um exemplo completo

```
início
    escreva "Calculadora de área"
    escreva 5 * 3
    escreva "Fim"
fim
```

Em Python, fica:

```python
print("Calculadora de área")
print(5 * 3)
print("Fim")
```

Repare: cada `escreva` virou um `print`, na mesma ordem. As palavras `início` e `fim` só marcam onde o algoritmo começa e termina; em Python elas não existem.

### Boas práticas

- Uma ação por linha.
- Verbos no imperativo: *escreva*, *leia*, *calcule*.
- Recuo (espaços à esquerda) para mostrar o que está "dentro" de algo. No Python, o recuo é obrigatório, como você verá no Módulo 4.

## Exemplo resolvido

Escreva o pseudocódigo e o Python de "mostrar o dobro de 7 e depois a metade de 7".

1. **Pense nos passos em português,** porque é mais fácil acertar a lógica antes da sintaxe: mostrar 7 × 2; mostrar 7 ÷ 2.
2. **Escreva o pseudocódigo:** `escreva 7 * 2` e `escreva 7 / 2`, entre `início` e `fim`.
3. **Traduza linha a linha:** `print(7 * 2)` e `print(7 / 2)`.
4. **Preveja a saída:** `14` e `3.5`. O Python usa ponto como separador decimal.

## Resumo

- Pseudocódigo é o rascunho do algoritmo, em português estruturado.
- `escreva` vira `print`; `leia`, `se` e `enquanto` virão nos próximos módulos.
- Pense primeiro na lógica (pseudocódigo) e depois na sintaxe (Python).
