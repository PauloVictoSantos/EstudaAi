---
id: prog-3-07-06
titulo: "APIs REST: desenho"
objetivos:
  - Desenhar as rotas de uma API REST usando substantivos no plural, métodos
    HTTP adequados, recursos aninhados, paginação e filtros por query string,
    versionamento e respostas de erro padronizadas em JSON.
habilidades:
  - prog.web.rest
minutos: 25
status: publicado
fonte: docs/curriculo/completo-programacao.json (les_prog_056 v2)
revisado_em: 2026-12-14
---

## Objetivo

- Desenhar as rotas de uma API REST usando substantivos no plural, métodos HTTP adequados, recursos aninhados, paginação e filtros por query string, versionamento e respostas de erro padronizadas em JSON.

## Por que isso importa

Uma API bem desenhada é previsível: quem viu GET /alunos adivinha que GET /alunos/7 traz um aluno e DELETE /alunos/7 o remove. Isso reduz documentação, erros e retrabalho no app que a consome.

## Conhecimentos prévios

- Métodos HTTP (les_prog_051)
- Status codes (les_prog_052)
- JSON

## Explicação

Em REST, a API expõe recursos, identificados por URLs com substantivos, de preferência no plural: /alunos, /turmas. A ação vem do método HTTP, não da URL: GET /alunos lista, POST /alunos cria; evite /criarAluno ou /alunos/apagar.

Coleção e item: /alunos é a coleção; /alunos/7 é um item. Relações de pertencimento podem ser aninhadas: /turmas/3/alunos lista os alunos da turma 3. Evite aninhar em muitos níveis; dois costuma bastar.

Filtros, ordenação e busca ficam na query string: /alunos?turma=3&ordem=nome. Paginação também: ?pagina=2&por_pagina=20 ou ?limit=20&offset=20. A resposta pode incluir o total e links para a próxima página.

Versionamento evita quebrar clientes antigos quando a API muda de forma incompatível: /v1/alunos e /v2/alunos, ou um cabeçalho de versão. Mudanças compatíveis, como adicionar um campo, não exigem versão nova.

Respostas usam JSON e status corretos: 201 com o recurso criado (e o cabeçalho Location), 204 após excluir, 404 se o item não existe, 422 se a validação falhar. Erros devem ter formato consistente, como {"erro": {"codigo": "email_invalido", "mensagem": "..."}}.

Consistência vale mais que preferência: escolha snake_case ou camelCase para os campos e use em toda a API; use sempre o mesmo formato de datas (ISO 8601, 2026-12-10T14:00:00Z).

## Na prática

- GET /v1/turmas/3/alunos?pagina=2
- POST /v1/alunos → 201 + Location: /v1/alunos/42

## Comparações

- /alunos/apagar/7 × DELETE /alunos/7: verbo na URL × verbo no método.
- Aninhar × filtrar: /turmas/3/alunos para pertencimento; /alunos?turma=3 para filtrar.
- Mudança compatível × incompatível: adicionar campo não quebra; renomear ou remover quebra e pede versão nova.

## Exemplos resolvidos

### Desenhe as rotas para listar, criar, ler, alterar parte e excluir livros de uma biblioteca.

1. Recurso no plural: /livros.
2. Listar: GET /livros; criar: POST /livros (responde 201 com Location).
3. Ler um: GET /livros/{id} (404 se não existir).
4. Alterar parte: PATCH /livros/{id}; excluir: DELETE /livros/{id} (204).
5. Filtros na query: GET /livros?autor=Machado&pagina=1.

## Prática guiada

Qual rota lista os comentários do post 9?

- Pista 1: comentários pertencem a um post.
- Pista 2: comece pela coleção de posts e o item 9.
- Pista 3: acrescente a subcoleção.

**Resposta:** GET /posts/9/comentarios

## Onde se usa

- API de um app escolar
- Back-end para aplicativo móvel
- Integrações entre sistemas

## Erros comuns

- Pôr verbos na URL (/getAlunos).
- Misturar singular e plural (/aluno e /turmas).
- Devolver 200 com erro no corpo.
- Mudar o formato de um campo sem versionar.

## Resumo

- Substantivos no plural; ação no método.
- Coleção /recursos; item /recursos/{id}; aninhar pouco.
- Filtros e paginação na query.
- Versão na URL; erros em JSON consistente com status certo.

## Referências

- Microsoft REST API Guidelines
- Roy Fielding, dissertação (2000), cap. 5
