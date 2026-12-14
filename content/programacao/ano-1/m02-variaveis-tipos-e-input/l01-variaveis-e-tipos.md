---
id: prog-1-02-01
titulo: Variáveis e tipos
objetivos:
  - Criar variáveis em Python com nomes válidos, atribuir valores dos tipos int,
    float, str e bool, identificar o tipo com type() e converter entre tipos com
    int(), float() e str().
habilidades:
  - prog.py.variaveis
minutos: 25
status: publicado
fonte: docs/curriculo/completo-programacao.json (les_prog_002)
revisado_em: 2026-12-14
---

## Objetivo

- Criar variáveis em Python com nomes válidos, atribuir valores dos tipos int, float, str e bool, identificar o tipo com type() e converter entre tipos com int(), float() e str().

## Por que isso importa

Um jogo precisa guardar a pontuação, o nome do jogador e se ele está vivo. Variáveis são 'caixas com etiqueta' que guardam esses dados.

## Conhecimentos prévios

- O que é um programa (les_prog_001)

## Explicação

Atribuição: nome = valor (pontos = 10). O = guarda; não é igualdade matemática.

Tipos básicos: int (inteiro: 10), float (decimal: 3.5), str (texto: 'Ana'), bool (True/False).

type(x) mostra o tipo: type(3.5) → <class 'float'>.

Nomes: letras, números e _; não começam com número; sem espaços; sensíveis a maiúsculas; use nomes claros (idade, nota_final).

Conversões: int('5') → 5; str(10) → '10'; float('2.5') → 2.5. '5' + 5 dá erro; '5' + '5' = '55'.

## Exemplos resolvidos

### Guardar nome e idade e mostrar.

1. nome = 'Ana'
2. idade = 15
3. print(nome, idade) → Ana 15

## Prática guiada

Some 1 à variável idade = 15.

- idade = idade + 1

**Resposta:** idade passa a valer 16.

## Erros comuns

- Nome com espaço: nota final = 7
- Somar texto com número: '5' + 5

## Resumo

- nome = valor
- int, float, str, bool
- type() e conversões
