---
id: prog-1-01-03
titulo: Seu primeiro print
objetivos:
  - Usar print para mostrar textos e números
  - Mostrar várias informações numa linha só
habilidades: [prog.py.print]
minutos: 15
status: publicado
fonte: conteúdo próprio
licenca: CC BY 4.0
revisado_em: 2026-11-24
---

## Por que isso importa

`print` é a forma mais simples de ver o que o programa está fazendo. Você vai usá-lo para mostrar resultados e, principalmente, para entender seus próprios erros.

## Explicação

### Mostrando texto

Texto em Python vai entre **aspas** (simples ou duplas):

```python
print("Olá, mundo!")
print('Também funciona')
```

Sem aspas, o Python acha que é um nome de variável e dá erro.

### Mostrando números e contas

Números vão **sem** aspas, e o Python calcula antes de mostrar:

```python
print(7)        # mostra 7
print(2 + 3)    # mostra 5
print("2 + 3")  # mostra o texto 2 + 3
```

O que vem depois de `#` é um **comentário**: o Python ignora.

### Várias coisas num print só

Separe com **vírgula**. O `print` coloca um espaço entre cada item:

```python
print("Tenho", 30, "anos")   # Tenho 30 anos
```

### Cada print é uma linha

Cada `print` termina pulando uma linha. Três prints, três linhas:

```python
print("Linha 1")
print("Linha 2")
print("Linha 3")
```

### Erros comuns

- Esquecer de fechar as aspas ou o parêntese: `print("oi)`.
- Escrever `Print` com P maiúsculo: o Python diferencia maiúsculas de minúsculas.

## Exemplo resolvido

Mostre, em duas linhas: `Nome: Ana` e `Idade: 30`.

1. **Primeira linha com um print**, porque cada print gera uma linha: `print("Nome: Ana")`.
2. **Segunda linha com outro print:** `print("Idade:", 30)`. A vírgula coloca o espaço depois de "Idade:".
3. **Clique em Executar e confira a saída**, porque testar logo evita surpresas.

## Resumo

- Texto vai entre aspas; números e contas, sem aspas.
- Vírgulas mostram vários itens com espaço entre eles.
- Cada print é uma linha; Python diferencia maiúsculas de minúsculas.
