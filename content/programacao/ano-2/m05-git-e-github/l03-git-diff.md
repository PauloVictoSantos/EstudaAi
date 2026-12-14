---
id: prog-2-05-03
titulo: "Git: diff"
objetivos:
  - Ler e usar git diff para comparar estados (trabalho × staging, staging ×
    último commit, entre commits e branches), interpretar o formato unificado
    (+, -, @@) e revisar mudanças antes de commitar.
habilidades:
  - prog.eng.git
minutos: 25
status: publicado
fonte: docs/curriculo/completo-programacao.json (les_prog_038)
revisado_em: 2026-12-14
---

## Objetivo

- Ler e usar git diff para comparar estados (trabalho × staging, staging × último commit, entre commits e branches), interpretar o formato unificado (+, -, @@) e revisar mudanças antes de commitar.

## Por que isso importa

Antes de enviar um PR, você precisa ver exatamente o que mudou. O diff é a 'lupa' do Git — e é o que os revisores leem.

## Conhecimentos prévios

- Git: branches (les_prog_037)

## Explicação

git diff: mudanças no diretório de trabalho ainda não preparadas.

git diff --staged: o que vai no próximo commit.

git diff main..feat (ou main feat): diferença entre branches; git diff abc123 def456 entre commits.

Formato: linhas com - foram removidas, com + adicionadas; @@ -10,3 +10,4 @@ indica a região.

git diff --stat resume arquivos e quantidade de linhas; revise sempre antes de commitar.

## Exemplos resolvidos

### Interpretar:
- media = soma / 2
+ media = soma / len(notas)

1. linha antiga removida (divisão fixa por 2)
2. linha nova adicionada (divisão pelo tamanho)
3. correção de bug na média

## Prática guiada

Como ver só o resumo das mudanças da sua branch em relação à main?

- --stat

**Resposta:** git diff --stat main

## Erros comuns

- Commitar sem revisar o diff
- Confundir diff com diff --staged

## Resumo

- diff, diff --staged, entre branches
- - removido, + adicionado, @@ região
- revisar antes de commitar
