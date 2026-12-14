---
id: prog-4-05-01
titulo: "Terminal: navegação"
objetivos:
  - Navegar no sistema de arquivos pelo terminal (bash/zsh) usando pwd, ls (com
    -l, -a), cd (caminhos absolutos e relativos, ., .., ~) e entender a
    estrutura de diretórios.
habilidades:
  - prog.ops.linux
minutos: 25
status: publicado
fonte: docs/curriculo/completo-programacao.json (les_prog_031)
revisado_em: 2026-12-14
---

## Objetivo

- Navegar no sistema de arquivos pelo terminal (bash/zsh) usando pwd, ls (com -l, -a), cd (caminhos absolutos e relativos, ., .., ~) e entender a estrutura de diretórios.

## Por que isso importa

Programadores usam o terminal o tempo todo: rodar scripts, usar git, instalar pacotes. Saber se mover entre pastas é o primeiro passo.

## Conhecimentos prévios

- Projeto de console (les_prog_020)

## Explicação

pwd mostra o diretório atual (print working directory).

ls lista arquivos; ls -l mostra detalhes; ls -a inclui ocultos (que começam com .).

cd pasta entra; cd .. sobe um nível; cd ~ ou cd vai para a pasta pessoal; cd - volta à anterior.

Caminho absoluto começa na raiz (/home/ana/projetos); relativo parte do atual (projetos/app).

. é a pasta atual; .. é a pasta-pai. Tab completa nomes; setas ↑/↓ percorrem o histórico.

## Exemplos resolvidos

### Você está em /home/ana e quer ir para /home/ana/projetos/estuda.

1. cd projetos/estuda (relativo)
2. ou cd /home/ana/projetos/estuda (absoluto)
3. pwd → /home/ana/projetos/estuda

## Prática guiada

De /home/ana/projetos/estuda, volte para /home/ana.

- subir dois níveis

**Resposta:** cd ../.. (ou cd ~)

## Erros comuns

- Esquecer que nomes diferenciam maiúsculas
- Espaços em nomes sem aspas

## Resumo

- pwd, ls, cd
- absoluto × relativo; . e ..
- Tab e histórico
