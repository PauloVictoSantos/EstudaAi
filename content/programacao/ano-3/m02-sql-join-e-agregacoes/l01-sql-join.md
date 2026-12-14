---
id: prog-3-02-01
titulo: "SQL: JOIN"
objetivos:
  - Combinar tabelas relacionadas com INNER JOIN e LEFT JOIN usando a condição
    ON, usar aliases, prever quais linhas aparecem (inclusive com NULL) e
    consultar relações N:N pela tabela intermediária.
habilidades:
  - prog.sql.joins
minutos: 25
status: publicado
fonte: docs/curriculo/completo-programacao.json (les_prog_063 v2)
revisado_em: 2026-12-14
---

## Objetivo

- Combinar tabelas relacionadas com INNER JOIN e LEFT JOIN usando a condição ON, usar aliases, prever quais linhas aparecem (inclusive com NULL) e consultar relações N:N pela tabela intermediária.

## Por que isso importa

Os dados estão separados em tabelas para não repetir informação: alunos guardam só o turma_id. Mas o relatório precisa mostrar o nome do aluno ao lado do nome da turma. O JOIN junta as tabelas na hora da consulta, seguindo as chaves.

## Conhecimentos prévios

- Chaves primárias e estrangeiras (les_prog_062)
- SELECT e WHERE (les_prog_061)

## Explicação

JOIN combina linhas de duas tabelas segundo uma condição. SELECT a.nome, t.nome FROM alunos a JOIN turmas t ON a.turma_id = t.id; Para cada aluno, o banco encontra a turma cujo id é igual ao turma_id e monta uma linha com dados das duas.

a e t são aliases (apelidos) das tabelas; deixam a consulta curta e evitam ambiguidade quando as duas tabelas têm colunas com o mesmo nome, como nome e id. Escreva a.nome e t.nome para dizer de qual tabela é cada coluna.

INNER JOIN (ou só JOIN) mantém apenas as combinações que satisfazem o ON. Um aluno sem turma (turma_id NULL) ou uma turma sem alunos não aparece no resultado.

LEFT JOIN mantém todas as linhas da tabela da esquerda, mesmo sem correspondência; as colunas da direita vêm NULL. turmas t LEFT JOIN alunos a ON a.turma_id = t.id lista todas as turmas, inclusive as vazias. Para achar só as sem alunos, acrescente WHERE a.id IS NULL.

Se o ON for esquecido (ou estiver sempre verdadeiro), cada linha de uma tabela se combina com cada linha da outra: o produto cartesiano. 30 alunos × 4 turmas = 120 linhas sem sentido.

Em relações N:N, junte as três tabelas: alunos a JOIN matriculas m ON m.aluno_id = a.id JOIN disciplinas d ON d.id = m.disciplina_id. Cada JOIN segue uma chave estrangeira.

## Na prática

- SELECT p.id, c.nome FROM pedidos p JOIN clientes c ON c.id = p.cliente_id
- turmas t LEFT JOIN alunos a ON a.turma_id = t.id

## Comparações

- INNER × LEFT: só pares que combinam × todas as linhas da esquerda, com NULL quando falta par.
- ON × WHERE: ON diz como combinar; WHERE filtra o resultado.
- Com ON × sem ON: combinação correta × produto cartesiano.

## Exemplos resolvidos

### Liste o nome de cada aluno e o nome da sua turma, incluindo alunos ainda sem turma.

1. Tabela principal, da qual não se pode perder nenhuma linha: alunos (à esquerda).
2. Junte turmas com LEFT JOIN para não perder alunos sem turma.
3. Condição: ON t.id = a.turma_id.
4. Colunas: a.nome, t.nome (a turma vem NULL para quem não tem).
5. SELECT a.nome, t.nome FROM alunos a LEFT JOIN turmas t ON t.id = a.turma_id;

## Prática guiada

Liste as turmas que não têm nenhum aluno.

- Pista 1: você precisa de todas as turmas: LEFT JOIN a partir de turmas.
- Pista 2: turmas sem aluno vêm com colunas de alunos NULL.
- Pista 3: filtre com IS NULL.

**Resposta:** SELECT t.nome FROM turmas t LEFT JOIN alunos a ON a.turma_id = t.id WHERE a.id IS NULL;

## Onde se usa

- Relatórios com nomes em vez de ids
- Achar clientes sem pedidos
- Listar disciplinas de cada aluno

## Erros comuns

- Esquecer o ON e gerar produto cartesiano.
- Usar INNER JOIN quando é preciso manter linhas sem par.
- Escrever nome sozinho quando as duas tabelas têm nome (ambiguidade).
- Inverter o lado do LEFT JOIN e perder as linhas desejadas.

## Resumo

- JOIN ... ON liga pelas chaves.
- INNER: só pares; LEFT: todas da esquerda + NULL.
- Aliases evitam ambiguidade.
- N:N: dois JOINs pela tabela intermediária.

## Referências

- sqlite.org: SELECT — join-operator
- SQLBolt, lições 6 e 7
