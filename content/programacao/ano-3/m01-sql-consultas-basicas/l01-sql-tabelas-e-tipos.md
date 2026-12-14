---
id: prog-3-01-01
titulo: "SQL: tabelas e tipos"
objetivos:
  - Criar tabelas com CREATE TABLE no SQLite, escolher tipos adequados para cada
    coluna e aplicar as restrições PRIMARY KEY, NOT NULL, UNIQUE e DEFAULT,
    prevendo quais inserções serão aceitas ou recusadas.
habilidades:
  - prog.sql.consultas
minutos: 25
status: publicado
fonte: docs/curriculo/completo-programacao.json (les_prog_060 v2)
revisado_em: 2026-12-14
---

## Objetivo

- Criar tabelas com CREATE TABLE no SQLite, escolher tipos adequados para cada coluna e aplicar as restrições PRIMARY KEY, NOT NULL, UNIQUE e DEFAULT, prevendo quais inserções serão aceitas ou recusadas.

## Por que isso importa

Listas e arquivos JSON funcionam para poucos dados. Quando há milhares de alunos, notas e turmas, e várias pessoas consultando ao mesmo tempo, usa-se um banco de dados relacional. Tudo começa com tabelas bem definidas: o que cada coluna guarda e quais regras ela obedece.

## Conhecimentos prévios

- Noção de tabela com linhas e colunas
- Tipos de dados em Python

## Explicação

Um banco relacional guarda dados em tabelas: cada linha é um registro (um aluno) e cada coluna é um atributo (nome, idade). O SQL é a linguagem para criar tabelas e consultar dados. O SQLite é um banco em um único arquivo, que já vem com o Python (módulo sqlite3).

CREATE TABLE alunos (id INTEGER PRIMARY KEY, nome TEXT NOT NULL, email TEXT UNIQUE, nota REAL, ativo INTEGER DEFAULT 1); cria a tabela com cinco colunas. Cada coluna tem um nome, um tipo e, opcionalmente, restrições.

Tipos no SQLite: INTEGER para inteiros, REAL para números com casas decimais, TEXT para texto, BLOB para bytes. O SQLite não tem tipos próprios para data nem para booleano: datas costumam ser guardadas como TEXT no formato ISO ('2026-12-10'), e booleanos como INTEGER 0 ou 1. Outros bancos, como PostgreSQL, têm DATE e BOOLEAN de verdade.

PRIMARY KEY identifica cada linha de forma única. No SQLite, uma coluna INTEGER PRIMARY KEY recebe um número automaticamente se você não informar. NOT NULL proíbe deixar a coluna vazia. UNIQUE proíbe valores repetidos nessa coluna. DEFAULT define o valor usado quando a inserção não informa a coluna.

As restrições são a última barreira contra dados ruins: se um INSERT viola NOT NULL ou UNIQUE, o banco recusa com erro (IntegrityError, no Python). Elas complementam a validação feita na API.

Para valores de dinheiro, evite REAL quando exatidão importa, porque números de ponto flutuante têm arredondamentos; guarde em centavos como INTEGER. Nomes de tabelas costumam ser no plural e em minúsculas.

## Na prática

- CREATE TABLE turmas (id INTEGER PRIMARY KEY, nome TEXT NOT NULL)
- preco_centavos INTEGER NOT NULL

## Comparações

- NOT NULL × UNIQUE: o primeiro exige valor; o segundo proíbe repetição.
- REAL × INTEGER em centavos: o REAL pode arredondar; centavos inteiros são exatos.
- SQLite × PostgreSQL: o SQLite guarda datas e booleanos como TEXT/INTEGER; o PostgreSQL tem DATE e BOOLEAN.

## Exemplos resolvidos

### Crie a tabela livros com id, título obrigatório, ISBN sem repetição, preço em centavos e disponível com padrão verdadeiro.

1. id: INTEGER PRIMARY KEY (número gerado automaticamente).
2. titulo: TEXT NOT NULL.
3. isbn: TEXT UNIQUE.
4. preco_centavos: INTEGER, para evitar arredondamentos.
5. disponivel: INTEGER DEFAULT 1 (1 = verdadeiro no SQLite).
6. Resultado: CREATE TABLE livros (id INTEGER PRIMARY KEY, titulo TEXT NOT NULL, isbn TEXT UNIQUE, preco_centavos INTEGER, disponivel INTEGER DEFAULT 1);

## Prática guiada

Escreva a coluna email que é obrigatória e não pode se repetir.

- Pista 1: o tipo é texto.
- Pista 2: obrigatória pede NOT NULL.
- Pista 3: sem repetição pede UNIQUE.

**Resposta:** email TEXT NOT NULL UNIQUE

## Onde se usa

- Guardar cadastro de alunos e notas
- Base de dados de um app pequeno
- Prototipar antes de usar um banco maior

## Erros comuns

- Guardar dinheiro em REAL e ter centavos errados.
- Esquecer a chave primária.
- Achar que o SQLite tem tipo BOOLEAN nativo.
- Guardar datas em formato '10/12/2026', que não ordena corretamente.

## Resumo

- CREATE TABLE nome (coluna TIPO restrições, ...).
- Tipos SQLite: INTEGER, REAL, TEXT, BLOB.
- PRIMARY KEY, NOT NULL, UNIQUE, DEFAULT.
- Datas em TEXT ISO; booleanos em 0/1; dinheiro em centavos.

## Referências

- sqlite.org: Datatypes In SQLite
- docs.python.org: sqlite3
