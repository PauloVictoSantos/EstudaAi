---
id: prog-1-09-04
titulo: JSON
objetivos:
  - Ler e escrever dados estruturados em JSON com o módulo json do Python (dump,
    load, dumps, loads), mapear tipos Python ↔ JSON e usar ensure_ascii e
    indent.
habilidades:
  - prog.py.arquivos
minutos: 25
status: publicado
fonte: docs/curriculo/completo-programacao.json (les_prog_034)
revisado_em: 2026-12-14
---

## Objetivo

- Ler e escrever dados estruturados em JSON com o módulo json do Python (dump, load, dumps, loads), mapear tipos Python ↔ JSON e usar ensure_ascii e indent.

## Por que isso importa

Este próprio currículo está salvo em JSON! JSON é o formato padrão para trocar dados entre apps, APIs e configurações.

## Conhecimentos prévios

- Leitura e escrita de arquivos (les_prog_033)
- Dicionários (les_prog_022)

## Explicação

JSON: texto com objetos {"chave": valor}, listas [...], strings em aspas duplas, números, true/false, null.

Python ↔ JSON: dict ↔ objeto; list ↔ array; str ↔ string; True/False ↔ true/false; None ↔ null.

Arquivo: json.dump(dados, f, ensure_ascii=False, indent=2); dados = json.load(f).

String: json.dumps(dados) → str; json.loads(texto) → objeto Python.

Erros: JSONDecodeError se o texto for inválido (aspas simples, vírgula sobrando).

## Exemplos resolvidos

### Salvar e carregar um aluno.

1. aluno = {'nome': 'Ana', 'notas': [9, 8]}
2. with open('a.json', 'w', encoding='utf-8') as f: json.dump(aluno, f, ensure_ascii=False)
3. with open('a.json', encoding='utf-8') as f: print(json.load(f)['nome']) → Ana

## Prática guiada

Converta o texto '{"x": 1}' para dicionário.

- json.loads

**Resposta:** json.loads('{"x": 1}') → {'x': 1}

## Erros comuns

- Aspas simples no JSON
- Confundir dump (arquivo) com dumps (string)

## Resumo

- dict/list ↔ JSON
- dump/load (arquivo), dumps/loads (string)
- ensure_ascii=False, indent
