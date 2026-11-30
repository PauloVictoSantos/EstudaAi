---
id: prog-1-01-04
titulo: Sequência de instruções
objetivos:
  - "Prever a saída de um programa lendo as linhas de cima para baixo"
  - "Ordenar instruções para chegar a uma saída desejada"
habilidades: [prog.logica.algoritmos, prog.py.print]
minutos: 14
status: publicado
fonte: conteúdo próprio
licenca: CC BY 4.0
revisado_em: 2026-11-25
---

## Por que isso importa

Antes de condições e laços, todo programa é uma **sequência**. Ler código linha a linha, como o computador lê, é a habilidade que você mais vai usar para encontrar erros.

## Explicação

### De cima para baixo, uma linha por vez

O Python executa a linha 1, depois a 2, depois a 3. Ele não pula, não volta e não adivinha. Se você trocar duas linhas de lugar, a saída muda:

```python
print("Acordar")
print("Tomar café")
print("Sair de casa")
```

Saída:

```
Acordar
Tomar café
Sair de casa
```

### Cada linha termina antes da próxima começar

Numa linha como `print(2 + 3)`, o Python primeiro calcula `2 + 3` e só depois mostra `5`. Só então passa para a linha seguinte.

### Linhas em branco não fazem nada

Linhas vazias servem só para organizar o código para quem lê. O Python as ignora.

### O "teste de mesa" no código

Para prever a saída, faça como o computador: pegue a primeira linha, anote o que aparece na tela, passe para a próxima. Isso é o **teste de mesa** da lição 2, agora com código de verdade.

### Erros também seguem a ordem

Se a linha 3 tem um erro, as linhas 1 e 2 **já foram executadas** e o que elas mostraram continua na tela. A mensagem de erro aponta a linha em que o programa parou.

## Exemplo resolvido

O que este programa mostra?

```python
print("Início")
print(10 - 4)

print("Fim")
```

1. **Linha 1:** mostra `Início`, porque é texto entre aspas.
2. **Linha 2:** calcula 10 − 4 = 6 e mostra `6`, porque números sem aspas são calculados.
3. **Linha 3:** está vazia, então não faz nada.
4. **Linha 4:** mostra `Fim`.
5. **Saída final:** três linhas: `Início`, `6`, `Fim`.

## Resumo

- O Python executa as linhas de cima para baixo, uma de cada vez.
- Trocar a ordem das linhas muda a saída; linhas em branco não fazem nada.
- Se uma linha dá erro, o que veio antes já foi executado.
