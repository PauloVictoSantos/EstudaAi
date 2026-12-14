---
id: prog-3-02-02
titulo: "SQL: agregações"
objetivos:
  - Resumir dados com COUNT, SUM, AVG, MIN e MAX, agrupar com GROUP BY, filtrar
    grupos com HAVING (distinguindo de WHERE) e prever o efeito de NULL em
    COUNT(*) e COUNT(coluna).
habilidades:
  - prog.sql.joins
minutos: 25
status: publicado
fonte: docs/curriculo/completo-programacao.json (les_prog_064 v2)
revisado_em: 2026-12-14
---

## Objetivo

- Resumir dados com COUNT, SUM, AVG, MIN e MAX, agrupar com GROUP BY, filtrar grupos com HAVING (distinguindo de WHERE) e prever o efeito de NULL em COUNT(*) e COUNT(coluna).

## Por que isso importa

A coordenação não quer ver as 3.000 notas uma a uma: quer saber a média de cada turma, quantos alunos estão abaixo de 6 e qual a maior nota. Agregações transformam muitas linhas num resumo.

## Conhecimentos prévios

- SELECT, WHERE e JOIN (les_prog_061 e 063)

## Explicação

Funções de agregação reduzem várias linhas a um valor: COUNT conta, SUM soma, AVG calcula a média, MIN e MAX pegam o menor e o maior. SELECT AVG(nota) FROM alunos; devolve uma só linha com a média geral.

COUNT(*) conta linhas; COUNT(coluna) conta só as linhas em que a coluna não é NULL. Se 10 alunos existem e 2 não têm e-mail, COUNT(*) = 10 e COUNT(email) = 8. SUM, AVG, MIN e MAX também ignoram NULL.

GROUP BY divide as linhas em grupos e aplica a agregação a cada um: SELECT turma, AVG(nota) FROM alunos GROUP BY turma; devolve uma linha por turma. Toda coluna no SELECT que não esteja numa agregação deve estar no GROUP BY.

WHERE filtra linhas antes de agrupar; HAVING filtra grupos depois de agregar. 'Turmas com média acima de 7' usa HAVING AVG(nota) > 7. 'Média só das notas de 2026' usa WHERE ano = 2026. Não se pode usar AVG dentro de WHERE.

A ordem lógica de uma consulta é: FROM (e JOINs) → WHERE → GROUP BY → HAVING → SELECT → ORDER BY → LIMIT. Isso explica por que HAVING enxerga agregações e WHERE não.

Agregações combinam com JOIN: SELECT c.nome, COUNT(p.id) FROM clientes c LEFT JOIN pedidos p ON p.cliente_id = c.id GROUP BY c.id; conta pedidos por cliente, com 0 para quem não pediu (porque COUNT(p.id) ignora o NULL).

## Na prática

- SELECT COUNT(*) FROM alunos WHERE nota < 6
- SELECT turma, MAX(nota) FROM alunos GROUP BY turma HAVING COUNT(*) >= 5

## Comparações

- WHERE × HAVING: filtra linhas antes × filtra grupos depois.
- COUNT(*) × COUNT(coluna): todas as linhas × só as não nulas.
- Sem GROUP BY × com GROUP BY: um resumo geral × um resumo por grupo.

## Exemplos resolvidos

### Liste as turmas cuja média em 2026 passou de 7, com a média.

1. Filtrar linhas do ano: WHERE ano = 2026 (antes de agrupar).
2. Agrupar: GROUP BY turma.
3. Calcular: AVG(nota) para cada turma.
4. Filtrar grupos: HAVING AVG(nota) > 7.
5. SELECT turma, AVG(nota) FROM notas WHERE ano = 2026 GROUP BY turma HAVING AVG(nota) > 7;

## Prática guiada

Conte quantos alunos há em cada turma.

- Pista 1: a contagem é COUNT(*).
- Pista 2: uma linha por turma pede GROUP BY.
- Pista 3: inclua turma no SELECT.

**Resposta:** SELECT turma, COUNT(*) FROM alunos GROUP BY turma;

## Onde se usa

- Médias por turma
- Vendas por mês
- Ranking de produtos mais vendidos

## Erros comuns

- Usar AVG no WHERE em vez de HAVING.
- Esquecer o GROUP BY e receber um só resumo.
- Achar que COUNT(coluna) conta NULL.
- Pôr no SELECT colunas que não estão no GROUP BY.

## Resumo

- COUNT, SUM, AVG, MIN, MAX ignoram NULL (exceto COUNT(*)).
- GROUP BY: um resultado por grupo.
- WHERE antes; HAVING depois.
- Ordem: FROM, WHERE, GROUP BY, HAVING, SELECT, ORDER BY.

## Referências

- sqlite.org: Aggregate Functions
- SQLBolt, lições 10 e 11
