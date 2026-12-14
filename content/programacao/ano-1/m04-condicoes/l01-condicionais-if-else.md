---
id: prog-1-04-01
titulo: Condicionais if/else
objetivos:
  - Escrever decisões em Python com if, elif e else, usando condições booleanas
    e indentação correta, e prever qual bloco será executado.
habilidades:
  - prog.py.condicoes
minutos: 25
status: publicado
fonte: docs/curriculo/completo-programacao.json (les_prog_005)
revisado_em: 2026-12-14
---

## Objetivo

- Escrever decisões em Python com if, elif e else, usando condições booleanas e indentação correta, e prever qual bloco será executado.

## Por que isso importa

'Se a nota for maior ou igual a 6, aprovado; senão, recuperação.' Programas tomam decisões o tempo todo, e o if é a ferramenta para isso.

## Conhecimentos prévios

- Operadores (les_prog_004)

## Explicação

if condição: executa o bloco indentado se a condição for True.

else: executa quando a condição for False (opcional).

elif: testa outra condição se as anteriores forem falsas; só o primeiro bloco verdadeiro roda.

Indentação (4 espaços) define o bloco; os dois-pontos (:) são obrigatórios.

Condições usam relacionais e lógicos: if idade >= 18 and tem_cnh:

## Exemplos resolvidos

### Classificar nota: ≥ 9 'Excelente', ≥ 6 'Aprovado', senão 'Recuperação'.

1. if nota >= 9: print('Excelente')
2. elif nota >= 6: print('Aprovado')
3. else: print('Recuperação')

## Prática guiada

Mostre 'Par' ou 'Ímpar' para n.

- n % 2 == 0

**Resposta:** if n % 2 == 0: print('Par')
else: print('Ímpar')

## Erros comuns

- Esquecer os dois-pontos
- Indentação inconsistente (IndentationError)

## Resumo

- if / elif / else
- dois-pontos e indentação
- só o primeiro bloco verdadeiro executa
