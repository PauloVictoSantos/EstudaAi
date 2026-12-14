---
id: prog-4-05-03
titulo: Variáveis de ambiente
objetivos:
  - Entender variáveis de ambiente, defini-las e lê-las no terminal (export,
    echo $VAR) e em Python (os.environ, os.getenv), usá-las para segredos e
    configurações e protegê-las com .env e .gitignore.
habilidades:
  - prog.ops.linux
minutos: 25
status: publicado
fonte: docs/curriculo/completo-programacao.json (les_prog_035)
revisado_em: 2026-12-14
---

## Objetivo

- Entender variáveis de ambiente, defini-las e lê-las no terminal (export, echo \$VAR) e em Python (os.environ, os.getenv), usá-las para segredos e configurações e protegê-las com .env e .gitignore.

## Por que isso importa

A chave da API do Gemini no EstudaAI não pode ficar escrita no código que vai para o GitHub. Variáveis de ambiente guardam segredos e configurações fora do código.

## Conhecimentos prévios

- Terminal (les_prog_031–032)
- JSON (les_prog_034)

## Explicação

Variável de ambiente: par NOME=valor disponível para os programas do sistema (ex.: PATH, HOME).

Terminal (bash): export API_KEY=abc; echo \$API_KEY. No Windows PowerShell: \$env:API_KEY='abc'.

Python: import os; os.environ['API_KEY'] (erro se não existir) ou os.getenv('API_KEY', 'padrão').

Arquivo .env guarda variáveis locais; bibliotecas como python-dotenv carregam; .env deve estar no .gitignore.

Nunca faça commit de segredos; use configurações diferentes para desenvolvimento e produção.

## Exemplos resolvidos

### Ler a porta do servidor com padrão 8000.

1. import os
2. porta = int(os.getenv('PORT', '8000'))
3. se PORT não existir → 8000

## Prática guiada

No terminal, defina DEBUG=1 e mostre o valor.

- export
- echo \$

**Resposta:** export DEBUG=1; echo \$DEBUG

## Erros comuns

- Commitar .env com chaves
- Esquecer que os valores são sempre strings

## Resumo

- NOME=valor fora do código
- export / os.getenv
- segredos no .env + .gitignore
