---
id: prog-1-01-01
titulo: O que é um programa
objetivos:
  - Entender o que é um programa e o que o computador faz com ele
  - Diferenciar linguagem de programação de linguagem natural
habilidades: [prog.logica.algoritmos]
minutos: 12
status: publicado
fonte: conteúdo próprio
licenca: CC BY 4.0
revisado_em: 2026-11-24
---

## Por que isso importa

Antes de escrever código, vale entender o "contrato": o computador faz **exatamente** o que você manda, nem mais nem menos. Esse jeito de pensar é metade da programação.

## Explicação

### Um programa é uma lista de instruções

Um **programa** é uma sequência de instruções que o computador executa, uma de cada vez, de cima para baixo. É parecido com uma receita: "pré-aqueça o forno", "misture os ovos", "asse por 30 minutos".

### O computador não adivinha

Uma pessoa entende "coloca uma pitada de sal". O computador não entende "pitada". Ele precisa de instruções **precisas** e **sem ambiguidade**.

Se faltar um passo ou houver um erro de digitação, ele não "dá um jeito": ele para e mostra uma **mensagem de erro**.

### Linguagens de programação

Escrevemos programas em **linguagens de programação**, que têm regras rígidas de escrita (a **sintaxe**). Neste curso, começamos com **Python**, porque a escrita dele é curta e parecida com inglês simples:

```python
print("Olá, mundo!")
```

Esta linha manda o computador **mostrar** o texto `Olá, mundo!` na tela.

### Entrada, processamento e saída

Quase todo programa segue o mesmo desenho:

1. **Entrada:** recebe dados (algo digitado, um arquivo, um clique).
2. **Processamento:** faz contas ou decisões com esses dados.
3. **Saída:** mostra ou guarda um resultado.

Uma calculadora recebe "2 + 3" (entrada), soma (processamento) e mostra "5" (saída).

## Exemplo resolvido

Identifique entrada, processamento e saída em "um app que converte a temperatura de °C para °F".

1. **Entrada:** a temperatura em °C que a pessoa digita, porque é o dado que chega de fora.
2. **Processamento:** a conta °F = °C × 1,8 + 32, porque é o que o programa faz com o dado.
3. **Saída:** o valor em °F mostrado na tela, porque é o resultado entregue à pessoa.

## Resumo

- Programa é uma sequência de instruções precisas, executadas de cima para baixo.
- O computador não adivinha: um erro de escrita gera uma mensagem de erro.
- Quase todo programa tem entrada, processamento e saída.
