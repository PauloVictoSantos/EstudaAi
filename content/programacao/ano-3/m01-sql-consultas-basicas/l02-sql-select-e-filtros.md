---
id: prog-3-01-02
titulo: "SQL: SELECT e filtros"
objetivos:
  - Escrever consultas SELECT que escolhem colunas, filtram linhas com WHERE
    (comparações, AND/OR, IN, BETWEEN, LIKE, IS NULL), ordenam com ORDER BY e
    limitam com LIMIT, passando valores do usuário por parâmetros.
habilidades:
  - prog.sql.consultas
minutos: 25
status: publicado
fonte: docs/curriculo/completo-programacao.json (les_prog_061 v2)
revisado_em: 2026-12-14
---

## Objetivo

- Escrever consultas SELECT que escolhem colunas, filtram linhas com WHERE (comparações, AND/OR, IN, BETWEEN, LIKE, IS NULL), ordenam com ORDER BY e limitam com LIMIT, passando valores do usuário por parâmetros.

## Por que isso importa

Com os dados guardados, o trabalho do dia a dia é perguntar coisas ao banco: quais alunos têm nota abaixo de 6? Quem nasceu em 2010? Quais os 5 produtos mais caros? Cada pergunta vira uma consulta SELECT.

## Conhecimentos prévios

- Tabelas e tipos no SQLite (les_prog_060)
- Operadores lógicos and/or

## Explicação

SELECT nome, nota FROM alunos; traz as colunas nome e nota de todas as linhas. SELECT * traz todas as colunas, mas em código é melhor listar só as necessárias, deixando a consulta mais clara e leve.

WHERE filtra as linhas: SELECT nome FROM alunos WHERE nota < 6; Comparações usam =, <>, <, >, <= e >=. Combine condições com AND (todas verdadeiras) e OR (pelo menos uma); use parênteses para deixar a ordem clara, porque AND é avaliado antes de OR.

Atalhos: turma IN ('A', 'B') equivale a turma = 'A' OR turma = 'B'. nota BETWEEN 6 AND 8 inclui os dois extremos (6 e 8). LIKE busca por padrão em texto: % representa qualquer sequência e _ um único caractere; nome LIKE 'Ana%' pega nomes que começam com Ana.

NULL é ausência de valor e não se compara com =: escreva email IS NULL ou email IS NOT NULL. A expressão email = NULL nunca é verdadeira, por isso não traz nada.

ORDER BY ordena o resultado: ORDER BY nota DESC (decrescente) ou ASC (crescente, o padrão). Pode-se ordenar por várias colunas: ORDER BY turma, nome. LIMIT n restringe a quantidade de linhas: os 5 maiores são ORDER BY nota DESC LIMIT 5.

Valores digitados pelo usuário nunca devem ser colados no texto da consulta. Em Python, use parâmetros: cur.execute('SELECT * FROM alunos WHERE nome = ?', (nome,)). O banco trata o valor como dado, o que impede injeção de SQL.

## Na prática

- SELECT nome FROM alunos WHERE turma = 'A' ORDER BY nome
- SELECT * FROM produtos WHERE preco BETWEEN 10 AND 20

## Comparações

- AND × OR: AND exige todas as condições; OR, pelo menos uma.
- = NULL × IS NULL: o primeiro nunca é verdadeiro; o segundo testa ausência.
- Concatenar × parametrizar: concatenar abre injeção; parâmetros tratam o valor como dado.

## Exemplos resolvidos

### Liste nome e nota dos 3 alunos com maior nota da turma B.

1. Colunas: SELECT nome, nota.
2. Tabela: FROM alunos.
3. Filtro: WHERE turma = 'B'.
4. Ordem: ORDER BY nota DESC.
5. Quantidade: LIMIT 3. Consulta: SELECT nome, nota FROM alunos WHERE turma = 'B' ORDER BY nota DESC LIMIT 3;

## Prática guiada

Selecione os nomes dos alunos sem e-mail cadastrado.

- Pista 1: sem e-mail significa NULL.
- Pista 2: não use =.
- Pista 3: use IS NULL no WHERE.

**Resposta:** SELECT nome FROM alunos WHERE email IS NULL;

## Onde se usa

- Relatórios de notas
- Busca de produtos por faixa de preço
- Telas de pesquisa com filtros

## Erros comuns

- Escrever = NULL em vez de IS NULL.
- Misturar AND e OR sem parênteses.
- Concatenar texto do usuário na consulta.
- Achar que BETWEEN exclui os extremos.

## Resumo

- SELECT colunas FROM tabela WHERE condição.
- AND, OR, IN, BETWEEN (inclusivo), LIKE (% e _).
- IS NULL para ausência.
- ORDER BY ... DESC/ASC, LIMIT n; parâmetros com ?.

## Referências

- sqlite.org: SELECT
- docs.python.org: sqlite3 — placeholders
