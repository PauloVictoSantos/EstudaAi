---
id: prog-1-10-02
titulo: "Projeto: CLI com arquivos e testes"
objetivos:
  - Construir um programa de linha de comando que lê argumentos com argparse, lê
    e grava um arquivo de texto ou JSON, trata erros de arquivo e tem testes com
    pytest para a lógica principal.
habilidades:
  - prog.py.projeto
minutos: 25
status: publicado
fonte: docs/curriculo/completo-programacao.json (les_prog_048 v2)
revisado_em: 2026-12-14
---

## Objetivo

- Construir um programa de linha de comando que lê argumentos com argparse, lê e grava um arquivo de texto ou JSON, trata erros de arquivo e tem testes com pytest para a lógica principal.

## Por que isso importa

Muitas ferramentas do dia a dia, como git e pip, são programas de linha de comando (CLI). Neste projeto você constrói uma lista de tarefas de terminal: python tarefas.py add 'estudar' guarda a tarefa num arquivo, e python tarefas.py list mostra todas. É o momento de juntar tudo o que foi visto.

## Conhecimentos prévios

- Arquivos (open, with)
- Exceções (les_prog_045)
- Módulos e __main__ (les_prog_046)
- pytest (les_prog_044)

## Explicação

Separe lógica e interface. As funções que mexem nos dados (adicionar, listar, carregar, salvar) ficam num módulo testável, como tarefas_core.py. O arquivo tarefas.py só lê os argumentos e chama essas funções, dentro de if __name__ == '__main__':.

O módulo argparse lê os argumentos do terminal. parser = argparse.ArgumentParser(); parser.add_argument('acao'); parser.add_argument('texto', nargs='?'); args = parser.parse_args(). Depois, args.acao vale 'add' ou 'list'. O argparse gera sozinho a ajuda (-h) e mensagens de uso.

Para guardar os dados, use JSON: json.dump(lista, arquivo) grava e json.load(arquivo) lê. Abra arquivos com with open('tarefas.json', 'w', encoding='utf-8') as f:, que fecha o arquivo mesmo se ocorrer erro.

Na primeira execução, o arquivo ainda não existe. carregar() deve capturar FileNotFoundError e devolver uma lista vazia, em vez de quebrar. Um arquivo corrompido gera json.JSONDecodeError, que também deve ser tratado com uma mensagem clara.

Teste a lógica, não o terminal. Funções puras, como adicionar(lista, texto) que devolve uma nova lista, são fáceis de testar. Para funções que usam arquivos, o pytest oferece a fixture tmp_path, uma pasta temporária criada para cada teste: assim os testes não mexem nos seus dados reais.

Feche o ciclo: crie requirements.txt (pytest), .gitignore (.venv/), um README com exemplos de uso e faça commits pequenos a cada funcionalidade. Esse é o formato de um projeto pequeno, mas profissional.

## Na prática

- python tarefas.py add 'comprar pão'
- def test_adicionar(): assert adicionar([], 'x') == ['x']

## Comparações

- Lógica × interface: a lógica é testada com pytest; a interface só traduz argumentos em chamadas.
- 'w' × 'a': 'w' recria o arquivo; 'a' acrescenta no fim.
- json.dump × json.dumps: dump grava num arquivo; dumps devolve uma string.

## Exemplos resolvidos

### Implemente carregar(caminho) que devolve a lista do arquivo JSON ou [] se o arquivo não existir.

1. Abra o arquivo com with open(caminho, encoding='utf-8') as f: dentro de um try.
2. Devolva json.load(f).
3. Capture except FileNotFoundError: e devolva [].
4. Teste: def test_carregar_inexistente(tmp_path): assert carregar(tmp_path / 'x.json') == [].
5. Teste o caso normal gravando um JSON em tmp_path e carregando-o.

## Prática guiada

Escreva o teste de adicionar(lista, texto) para uma lista vazia.

- Pista 1: qual a entrada vazia?
- Pista 2: depois de adicionar 'ler', o que a lista contém?
- Pista 3: monte o assert.

**Resposta:** assert adicionar([], 'ler') == ['ler']

## Onde se usa

- Ferramentas de automação pessoal
- Scripts de manutenção em servidores
- Base para uma futura API ou interface gráfica

## Erros comuns

- Misturar input/print com a lógica e não conseguir testar.
- Quebrar na primeira execução porque o arquivo não existe.
- Abrir com 'w' quando a intenção era acrescentar, apagando os dados.
- Testar escrevendo no arquivo real em vez de tmp_path.

## Resumo

- argparse lê argumentos; lógica fica num módulo separado.
- JSON com json.dump/json.load e with open.
- Trate FileNotFoundError e JSONDecodeError.
- Teste a lógica com pytest e tmp_path.

## Referências

- docs.python.org: argparse — Tutorial
- docs.pytest.org: tmp_path
