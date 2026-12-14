---
id: prog-2-05-01
titulo: "Git: commit"
objetivos:
  - "Usar o Git para versionar um projeto: init, status, add, commit com
    mensagens claras, log e diff, entendendo working directory, staging area e
    repositório."
habilidades:
  - prog.eng.git
minutos: 25
status: publicado
fonte: docs/curriculo/completo-programacao.json (les_prog_036)
revisado_em: 2026-12-14
---

## Objetivo

- Usar o Git para versionar um projeto: init, status, add, commit com mensagens claras, log e diff, entendendo working directory, staging area e repositório.

## Por que isso importa

'trabalho_final_v2_AGORA_VAI.py'? O Git guarda o histórico de cada mudança com data, autor e motivo, e permite voltar a qualquer versão.

## Conhecimentos prévios

- Terminal (les_prog_031–032)
- Variáveis de ambiente (les_prog_035)

## Explicação

git init cria um repositório na pasta; git status mostra o estado dos arquivos.

Três áreas: diretório de trabalho (edições) → staging (git add) → repositório (git commit).

git add arquivo (ou git add .) prepara; git commit -m 'mensagem' registra um snapshot.

Mensagens claras no imperativo: 'Adiciona cálculo de média' (não 'mudanças').

git log mostra o histórico; git diff mostra o que mudou e ainda não foi preparado; .gitignore exclui arquivos (ex.: .env).

## Exemplos resolvidos

### Versionar um novo projeto.

1. git init
2. git add main.py
3. git commit -m 'Cria menu inicial'
4. git log --oneline → 1 commit

## Prática guiada

Você editou main.py. Como ver o que mudou antes de preparar?

- diff

**Resposta:** git diff

## Erros comuns

- Mensagens vagas ('update', 'asd')
- Commitar arquivos de segredo ou gigantes

## Resumo

- init, status, add, commit
- trabalho → staging → repositório
- mensagens claras; log, diff, .gitignore
