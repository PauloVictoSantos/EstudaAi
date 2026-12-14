---
id: prog-3-03-01
titulo: "SQL: chaves"
objetivos:
  - Relacionar tabelas com chave primária e chave estrangeira (REFERENCES),
    modelar uma relação 1:N, prever o efeito da integridade referencial e de ON
    DELETE, e ativar a verificação no SQLite com PRAGMA foreign_keys = ON.
habilidades:
  - prog.sql.modelagem
minutos: 25
status: publicado
fonte: docs/curriculo/completo-programacao.json (les_prog_062 v2)
revisado_em: 2026-12-14
---

## Objetivo

- Relacionar tabelas com chave primária e chave estrangeira (REFERENCES), modelar uma relação 1:N, prever o efeito da integridade referencial e de ON DELETE, e ativar a verificação no SQLite com PRAGMA foreign_keys = ON.

## Por que isso importa

Uma turma tem muitos alunos. Em vez de repetir o nome da turma em cada aluno, guardamos a turma uma vez e, no aluno, só o id dela. As chaves ligam as tabelas e impedem que um aluno aponte para uma turma que não existe.

## Conhecimentos prévios

- CREATE TABLE e restrições (les_prog_060)
- SELECT e WHERE (les_prog_061)

## Explicação

A chave primária (PRIMARY KEY) identifica cada linha da própria tabela: turmas.id. A chave estrangeira é uma coluna que guarda a chave primária de outra tabela: alunos.turma_id aponta para turmas.id.

Declara-se assim: CREATE TABLE alunos (id INTEGER PRIMARY KEY, nome TEXT NOT NULL, turma_id INTEGER REFERENCES turmas(id)); Isso cria uma relação 1:N (um para muitos): uma turma tem muitos alunos; cada aluno está em uma turma.

Integridade referencial: com a verificação ativa, o banco recusa um aluno com turma_id = 99 se a turma 99 não existir, e recusa apagar uma turma que ainda tem alunos. Assim não surgem registros órfãos.

ON DELETE define o que acontece com os filhos quando o pai é apagado: RESTRICT ou NO ACTION (o padrão) impede a exclusão; CASCADE apaga os filhos junto; SET NULL deixa a chave estrangeira dos filhos como NULL. Escolha com cuidado: CASCADE pode apagar muitos dados de uma vez.

No SQLite, a verificação de chaves estrangeiras vem desligada por padrão, por compatibilidade. É preciso rodar PRAGMA foreign_keys = ON; em cada conexão. Sem isso, o REFERENCES é aceito na criação, mas não é aplicado.

Relações N:N (muitos para muitos), como alunos e disciplinas, usam uma tabela intermediária com duas chaves estrangeiras: matriculas(aluno_id, disciplina_id). Isso será aprofundado com JOINs.

## Na prática

- turma_id INTEGER REFERENCES turmas(id) ON DELETE CASCADE
- PRAGMA foreign_keys = ON;

## Comparações

- Chave primária × estrangeira: identifica a própria linha × aponta para a linha de outra tabela.
- CASCADE × RESTRICT × SET NULL: apaga filhos × impede × desliga filhos.
- 1:N × N:N: coluna estrangeira no lado N × tabela intermediária.

## Exemplos resolvidos

### Modele pedidos de clientes: um cliente faz muitos pedidos, e não se deve apagar cliente com pedidos.

1. Tabela pai: clientes (id INTEGER PRIMARY KEY, nome TEXT NOT NULL).
2. Tabela filha: pedidos (id INTEGER PRIMARY KEY, cliente_id INTEGER NOT NULL REFERENCES clientes(id) ON DELETE RESTRICT, total_centavos INTEGER).
3. NOT NULL em cliente_id: todo pedido tem dono.
4. RESTRICT impede apagar cliente com pedidos.
5. Ative PRAGMA foreign_keys = ON ao abrir a conexão.

## Prática guiada

Escreva a coluna autor_id de posts que aponta para usuarios(id).

- Pista 1: o tipo é igual ao da chave primária: INTEGER.
- Pista 2: use REFERENCES.
- Pista 3: indique tabela e coluna.

**Resposta:** autor_id INTEGER REFERENCES usuarios(id)

## Onde se usa

- Turmas e alunos
- Clientes e pedidos
- Posts e comentários

## Erros comuns

- Esquecer o PRAGMA no SQLite e achar que as chaves são verificadas.
- Usar CASCADE sem perceber o efeito em massa.
- Repetir dados da tabela pai em vez de guardar só o id.
- Colocar a chave estrangeira no lado errado da relação 1:N.

## Resumo

- PK identifica; FK aponta (REFERENCES).
- 1:N: a FK fica na tabela do lado N.
- ON DELETE: RESTRICT, CASCADE, SET NULL.
- SQLite: PRAGMA foreign_keys = ON.

## Referências

- sqlite.org: SQLite Foreign Key Support
- docs.python.org: sqlite3
