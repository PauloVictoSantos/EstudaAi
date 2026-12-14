---
id: prog-1-09-03
titulo: Leitura e escrita de arquivos
objetivos:
  - Ler e escrever arquivos de texto em Python com open() e with, escolher o
    modo correto ('r', 'w', 'a'), percorrer linhas, usar encoding='utf-8' e
    tratar FileNotFoundError.
habilidades:
  - prog.py.arquivos
minutos: 25
status: publicado
fonte: docs/curriculo/completo-programacao.json (les_prog_033)
revisado_em: 2026-12-14
---

## Objetivo

- Ler e escrever arquivos de texto em Python com open() e with, escolher o modo correto ('r', 'w', 'a'), percorrer linhas, usar encoding='utf-8' e tratar FileNotFoundError.

## Por que isso importa

No projeto de tarefas, os dados sumiam ao fechar o programa. Salvar e carregar de arquivos faz os dados persistirem.

## Conhecimentos prévios

- Terminal: arquivos (les_prog_032)
- Projeto de console (les_prog_020)

## Explicação

with open('arq.txt', 'r', encoding='utf-8') as f: — o with fecha o arquivo automaticamente.

Modos: 'r' ler (erro se não existe), 'w' escrever (apaga o conteúdo!), 'a' acrescentar ao fim.

Ler: f.read() (tudo), f.readlines() (lista), for linha in f: (linha a linha); use linha.strip() para tirar o \n.

Escrever: f.write('texto\n') — write não adiciona quebra de linha.

Erros: FileNotFoundError ao ler arquivo inexistente; trate com try/except.

## Exemplos resolvidos

### Salvar e ler tarefas.

1. with open('tarefas.txt', 'w', encoding='utf-8') as f: f.write('Estudar\n')
2. with open('tarefas.txt', encoding='utf-8') as f: print([l.strip() for l in f])
3. → ['Estudar']

## Prática guiada

Acrescente 'Ler' ao arquivo sem apagar o resto.

- modo 'a'

**Resposta:** with open('tarefas.txt', 'a', encoding='utf-8') as f: f.write('Ler\n')

## Erros comuns

- Usar 'w' e apagar dados
- Esquecer o \n ao escrever linhas

## Resumo

- with open(...) as f
- 'r', 'w', 'a'; utf-8
- strip; FileNotFoundError
