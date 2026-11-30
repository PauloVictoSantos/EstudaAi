---
id: prog-1-01-02
titulo: Algoritmos no dia a dia
objetivos:
  - Definir algoritmo e reconhecer algoritmos do cotidiano
  - Escrever passos em ordem, sem ambiguidade
habilidades: [prog.logica.algoritmos]
minutos: 12
status: publicado
fonte: conteúdo próprio
licenca: CC BY 4.0
revisado_em: 2026-11-24
---

## Por que isso importa

Antes de qualquer linguagem, programar é pensar em passos. Quem escreve bons algoritmos em português escreve bons programas em qualquer linguagem.

## Explicação

### O que é um algoritmo

**Algoritmo** é uma sequência **finita** de passos **bem definidos** para resolver um problema. Receitas, manuais de montagem e o caminho do GPS são algoritmos.

Um programa é um algoritmo escrito numa linguagem que o computador entende.

### Três características

1. **Finito:** termina depois de um número de passos. "Repita para sempre" não resolve nada.
2. **Bem definido:** cada passo tem um só jeito de ser entendido.
3. **Em ordem:** a ordem importa. Calçar o tênis antes da meia dá errado.

### Decisões e repetições

Algoritmos reais tomam **decisões** e **repetem** passos:

- Decisão: "**se** estiver chovendo, leve o guarda-chuva".
- Repetição: "**enquanto** a água não ferver, espere".

No Python, essas ideias viram `if` (Módulo 4) e `while`/`for` (Módulo 5).

### Testar o algoritmo

Para conferir um algoritmo, faça um **teste de mesa**: siga os passos à mão, com um exemplo real, e veja se chega ao resultado certo.

## Exemplo resolvido

Escreva um algoritmo para descobrir o maior de dois números, A e B.

1. **Leia A e B**, porque sem os dados não há o que comparar.
2. **Se A for maior que B, a resposta é A**, porque essa é exatamente a pergunta.
3. **Senão, a resposta é B**, porque se A não é maior, B é maior ou igual (quando são iguais, qualquer um serve).
4. **Mostre a resposta**, porque o resultado precisa sair do algoritmo.

Teste de mesa com A = 7 e B = 3: o passo 2 é verdadeiro e a resposta é 7. ✓

## Resumo

- Algoritmo é uma sequência finita, ordenada e bem definida de passos.
- Algoritmos tomam decisões (se… senão) e repetem passos (enquanto…).
- O teste de mesa confere um algoritmo seguindo os passos com um exemplo real.
