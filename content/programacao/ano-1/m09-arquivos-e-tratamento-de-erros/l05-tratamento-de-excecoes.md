---
id: prog-1-09-05
titulo: Tratamento de exceções
objetivos:
  - Capturar exceções específicas com try/except, usar else e finally no momento
    certo e levantar erros próprios com raise e uma mensagem clara.
habilidades:
  - prog.py.excecoes
minutos: 25
status: publicado
fonte: docs/curriculo/completo-programacao.json (les_prog_045 v2)
revisado_em: 2026-12-14
---

## Objetivo

- Capturar exceções específicas com try/except, usar else e finally no momento certo e levantar erros próprios com raise e uma mensagem clara.

## Por que isso importa

Um usuário digita 'dez' onde se esperava um número, um arquivo não existe, a internet cai. Sem tratamento, o programa para com uma mensagem técnica. Tratar exceções é decidir o que fazer quando algo sai do esperado, sem esconder o problema.

## Conhecimentos prévios

- Mensagens de erro do Python (ValueError, ZeroDivisionError)
- Funções e condicionais
- Testes com pytest.raises (les_prog_042)

## Explicação

Uma exceção é um erro que acontece durante a execução e interrompe o fluxo normal. Se ninguém a trata, o programa termina e mostra o traceback. int('dez') levanta ValueError; 10 / 0 levanta ZeroDivisionError; abrir um arquivo inexistente levanta FileNotFoundError.

O bloco try/except captura a exceção: o código arriscado vai no try; se o erro acontecer, o Python pula para o except correspondente. Exemplo: try: n = int(texto) except ValueError: print('Digite um número'). Se não houver erro, o except é ignorado.

Capture o tipo ESPECÍFICO de erro que você sabe tratar. Um except: vazio, ou except Exception, captura tudo, inclusive erros de programação como NameError, e esconde bugs. Pode haver vários except, um para cada tipo, e o Python usa o primeiro que combinar.

else roda só se o try terminar sem erro; é o lugar do código que depende do sucesso. finally roda sempre, com erro ou sem, e serve para liberar recursos, como fechar um arquivo ou uma conexão.

Você também pode levantar uma exceção com raise, quando a sua função recebe algo inválido: if idade < 0: raise ValueError('idade não pode ser negativa'). A mensagem explica o que está errado para quem chamou a função.

Use except ValueError as erro para acessar a mensagem do erro (str(erro)). Tratar não é silenciar: registre ou informe o problema. Um except que só faz pass costuma esconder falhas difíceis de achar depois.

## Na prática

- try: n = int(entrada) except ValueError: n = 0
- if valor < 0: raise ValueError('valor negativo')

## Comparações

- except ValueError × except vazio: o primeiro trata um erro conhecido; o segundo engole qualquer erro, até bugs.
- else × finally: else roda só sem erro; finally roda sempre.
- try/except × raise: try/except trata um erro; raise cria um erro para avisar quem chamou.

## Exemplos resolvidos

### Escreva ler_idade(texto) que converte o texto em int e devolve None se não for número.

1. Identifique a linha arriscada: int(texto) pode levantar ValueError.
2. Coloque-a no try: try: return int(texto)
3. Capture só ValueError: except ValueError:
4. No except, devolva None: return None
5. Teste: ler_idade('15') == 15 e ler_idade('quinze') is None.

## Prática guiada

Proteja a divisão a / b para devolver None quando b for zero.

- Pista 1: que erro 10 / 0 levanta?
- Pista 2: coloque a divisão no try.
- Pista 3: no except desse erro, devolva None.

**Resposta:** try: return a / b
except ZeroDivisionError: return None

## Onde se usa

- Validar entradas digitadas pelo usuário
- Ler arquivos que podem não existir
- Chamadas a serviços de internet que podem falhar

## Erros comuns

- Usar except: vazio e esconder bugs.
- Colocar código demais no try, capturando erros que não deveria.
- Silenciar com pass sem registrar nada.
- Levantar erro sem mensagem, o que dificulta entender a causa.

## Resumo

- try: código arriscado; except Tipo: o que fazer se falhar.
- Capture tipos específicos.
- else roda sem erro; finally sempre.
- raise ValueError('mensagem') para avisar entradas inválidas.

## Referências

- Tutorial do Python, cap. 8: Erros e exceções (docs.python.org)
