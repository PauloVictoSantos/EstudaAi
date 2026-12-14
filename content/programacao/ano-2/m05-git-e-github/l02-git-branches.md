---
id: prog-2-05-02
titulo: "Git: branches"
objetivos:
  - Criar, listar, alternar e mesclar branches no Git (branch, switch/checkout,
    merge), entender por que trabalhar em branches separadas da main e resolver
    conflitos simples.
habilidades:
  - prog.eng.git
minutos: 25
status: publicado
fonte: docs/curriculo/completo-programacao.json (les_prog_037)
revisado_em: 2026-12-14
---

## Objetivo

- Criar, listar, alternar e mesclar branches no Git (branch, switch/checkout, merge), entender por que trabalhar em branches separadas da main e resolver conflitos simples.

## Por que isso importa

No EstudaAI a regra é 'nunca push direto na main: branch + PR'. Branches permitem desenvolver uma funcionalidade isolada sem quebrar a versão estável.

## Conhecimentos prévios

- Git: commit (les_prog_036)

## Explicação

Branch é uma linha independente de commits; main é a principal (estável).

git branch lista; git switch -c nova-funcao cria e muda; git switch main volta.

Trabalhe e commite na branch; depois integre com git merge nova-funcao (estando na main) ou via Pull Request.

Conflito: mesma linha alterada em duas branches; o Git marca <<<<<<<, =======, >>>>>>>; edite, remova marcas, add e commit.

Boas práticas: nomes descritivos (feat/login, fix/media), branches curtas e atualizadas com a main.

## Exemplos resolvidos

### Criar funcionalidade de ranking.

1. git switch -c feat/ranking
2. editar, git add ., git commit -m 'Adiciona ranking'
3. git switch main; git merge feat/ranking

## Prática guiada

Como ver em qual branch você está?

- status ou branch

**Resposta:** git branch (a atual tem *) ou git status

## Erros comuns

- Commitar direto na main
- Deixar marcas de conflito no código

## Resumo

- branch = linha isolada
- switch -c, merge
- conflitos: editar, add, commit
