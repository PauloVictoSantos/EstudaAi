---
id: prog-1-06-01
titulo: "Funções: parâmetros e retorno"
objetivos:
  - Definir funções em Python com def, parâmetros e return, chamar funções com
    argumentos, diferenciar print de return e reutilizar código.
habilidades:
  - prog.py.funcoes
minutos: 25
status: publicado
fonte: docs/curriculo/completo-programacao.json (les_prog_010)
revisado_em: 2026-12-14
---

## Objetivo

- Definir funções em Python com def, parâmetros e return, chamar funções com argumentos, diferenciar print de return e reutilizar código.

## Por que isso importa

Calcular a média aparece em vários lugares do app? Em vez de repetir o código, crie uma função media(notas) e chame quando precisar.

## Conhecimentos prévios

- Laços aninhados (les_prog_009)

## Explicação

def nome(parametros): bloco — define a função; nada roda até ser chamada.

Chamada: nome(argumentos). Parâmetros recebem os valores dos argumentos.

return devolve um valor para quem chamou e encerra a função; sem return a função devolve None.

print mostra na tela; return entrega o valor para ser usado (guardar, somar, comparar).

Parâmetros com valor padrão: def saudacao(nome='aluno'). Variáveis criadas dentro da função são locais.

## Exemplos resolvidos

### Função que calcula a área de um retângulo.

1. def area(base, altura):
2.     return base * altura
3. a = area(3, 4)  # a = 12

## Prática guiada

Crie eh_par(n) que devolve True se n for par.

- return n % 2 == 0

**Resposta:** def eh_par(n):
    return n % 2 == 0

## Erros comuns

- Usar print em vez de return e tentar usar o resultado
- Esquecer os parênteses na chamada

## Resumo

- def, parâmetros, return
- print ≠ return
- reutilização e variáveis locais
