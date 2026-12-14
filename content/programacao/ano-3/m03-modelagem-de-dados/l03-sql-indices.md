---
id: prog-3-03-03
titulo: "SQL: índices"
objetivos:
  - Criar índices com CREATE INDEX, explicar por que aceleram buscas e quanto
    custam na escrita, escolher colunas e a ordem de um índice composto, e
    verificar com EXPLAIN QUERY PLAN se a consulta usa o índice.
habilidades:
  - prog.sql.modelagem
minutos: 25
status: publicado
fonte: docs/curriculo/completo-programacao.json (les_prog_066 v2)
revisado_em: 2026-12-14
---

## Objetivo

- Criar índices com CREATE INDEX, explicar por que aceleram buscas e quanto custam na escrita, escolher colunas e a ordem de um índice composto, e verificar com EXPLAIN QUERY PLAN se a consulta usa o índice.

## Por que isso importa

Com 10 alunos, qualquer consulta é instantânea. Com 5 milhões de pedidos, procurar os pedidos de um cliente sem ajuda obriga o banco a ler a tabela inteira. Um índice funciona como o índice remissivo de um livro: leva direto às páginas certas.

## Conhecimentos prévios

- SELECT, WHERE e ORDER BY (les_prog_061)
- Chaves e UNIQUE (les_prog_060 e 062)

## Explicação

Sem índice, uma busca como WHERE email = 'ana@x.com' faz uma varredura completa (full scan): o banco lê linha por linha. Com um índice na coluna email, o banco usa uma estrutura ordenada (uma árvore B) e encontra o valor em poucos passos, mesmo com milhões de linhas.

Cria-se com CREATE INDEX idx_alunos_email ON alunos(email); A chave primária já tem índice automaticamente, e restrições UNIQUE também criam um. CREATE UNIQUE INDEX cria um índice que, além de acelerar, proíbe repetições.

Índices têm custo: ocupam espaço e cada INSERT, UPDATE ou DELETE precisa atualizá-los, deixando a escrita um pouco mais lenta. Por isso, crie índices para as colunas usadas com frequência em WHERE, JOIN e ORDER BY, não para todas.

Índice composto cobre várias colunas: CREATE INDEX idx ON pedidos(cliente_id, data); A ordem importa: ele serve para buscas por cliente_id, e por cliente_id junto com data, mas não ajuda uma busca só por data, assim como uma lista telefônica ordenada por sobrenome e nome não ajuda a achar todos os 'João'.

Índices ajudam pouco em colunas com poucos valores distintos (como ativo 0/1) e não ajudam em padrões que começam com curinga, como LIKE '%ana'. Funções aplicadas à coluna (lower(email)) também impedem o uso do índice comum.

Para verificar, use EXPLAIN QUERY PLAN antes da consulta. No SQLite, 'SCAN alunos' indica varredura completa; 'SEARCH alunos USING INDEX idx_alunos_email' indica uso do índice.

## Na prática

- CREATE INDEX idx_pedidos_cliente ON pedidos(cliente_id);
- EXPLAIN QUERY PLAN SELECT * FROM alunos WHERE email = ?;

## Comparações

- SCAN × SEARCH: ler tudo × ir direto pelo índice.
- Índice × sem índice: leitura rápida e escrita mais cara × leitura lenta e escrita barata.
- (a, b) × (b, a): serve para buscas por a × serve para buscas por b.

## Exemplos resolvidos

### A tela 'meus pedidos' faz WHERE cliente_id = ? ORDER BY data e está lenta. Proponha o índice e como verificar.

1. Identifique as colunas filtradas e ordenadas: cliente_id (filtro) e data (ordem).
2. Crie o índice composto na ordem filtro, ordem: CREATE INDEX idx_ped_cli_data ON pedidos(cliente_id, data);
3. Rode EXPLAIN QUERY PLAN com a consulta.
4. Confira que aparece SEARCH ... USING INDEX idx_ped_cli_data.
5. Lembre que inserções em pedidos ficarão um pouco mais lentas.

## Prática guiada

Crie um índice chamado idx_livros_isbn na coluna isbn da tabela livros.

- Pista 1: o comando começa com CREATE INDEX.
- Pista 2: depois vem o nome do índice.
- Pista 3: ON tabela(coluna).

**Resposta:** CREATE INDEX idx_livros_isbn ON livros(isbn);

## Onde se usa

- Login por e-mail
- Listar pedidos de um cliente
- Relatórios filtrados por data

## Erros comuns

- Criar índice em todas as colunas e deixar a escrita lenta.
- Inverter a ordem do índice composto.
- Esperar que LIKE '%texto' use o índice.
- Não verificar o plano com EXPLAIN QUERY PLAN.

## Resumo

- Índice = busca rápida, escrita mais cara.
- PK e UNIQUE já têm índice.
- Composto: a ordem importa (prefixo).
- EXPLAIN QUERY PLAN: SCAN × SEARCH USING INDEX.

## Referências

- sqlite.org: Query Planning
- Use The Index, Luke (use-the-index-luke.com)
