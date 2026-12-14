---
id: prog-2-04-04
titulo: Testes com asserts e frameworks
objetivos:
  - Organizar testes em arquivos test_*.py, executá-los com pytest, ler o
    relatório de falhas e usar mensagens no assert e @pytest.mark.parametrize
    para testar vários casos.
habilidades:
  - prog.eng.testes
minutos: 25
status: publicado
fonte: docs/curriculo/completo-programacao.json (les_prog_044 v2)
revisado_em: 2026-12-14
---

## Objetivo

- Organizar testes em arquivos test_*.py, executá-los com pytest, ler o relatório de falhas e usar mensagens no assert e @pytest.mark.parametrize para testar vários casos.

## Por que isso importa

Com poucos testes, dá para rodar tudo à mão. Com dezenas, é preciso uma ferramenta que encontre os testes, rode todos, conte quantos passaram e mostre exatamente onde algo falhou. Em Python, a mais usada é o pytest.

## Conhecimentos prévios

- assert e casos normais, vazios e de borda (les_prog_041 a 043)
- Funções e importação de módulos

## Explicação

Um framework de testes é uma ferramenta que descobre, executa e relata testes. O pytest procura arquivos chamados test_*.py (ou *_test.py) e, dentro deles, funções que começam com test_. Basta rodar pytest no terminal, na pasta do projeto.

Cada função de teste roda separada. Se um assert falha, aquela função para, é marcada como falha (F), e o pytest segue para a próxima. No final, ele mostra um resumo como '5 passed, 1 failed'.

Na falha, o pytest mostra a linha do assert e os valores comparados, por exemplo assert 7 == 10, onde 7 = soma_ate(4). Isso diz o que a função devolveu (obtido) e o que se esperava.

O assert aceita uma mensagem depois da vírgula: assert media([4, 6]) == 5, 'média de dois números'. A mensagem aparece quando o teste falha e ajuda a entender o caso.

Para testar muitos casos da mesma função sem repetir código, use @pytest.mark.parametrize. Exemplo: @pytest.mark.parametrize('n, esperado', [(2, 4), (3, 6), (0, 0)]) em cima de def test_dobro(n, esperado): assert dobro(n) == esperado. O pytest roda a função uma vez para cada tupla, e cada uma conta como um teste.

O arquivo de teste importa o código testado: from calculos import dobro. Opções úteis: pytest -v lista cada teste; pytest -k nome roda só os testes cujo nome contém 'nome'; pytest -x para na primeira falha.

## Na prática

- pytest -v: mostra cada teste com PASSED ou FAILED.
- @pytest.mark.parametrize('a, b, s', [(1, 2, 3), (0, 0, 0)])

## Comparações

- assert solto × pytest: o assert solto para o programa na primeira falha; o pytest roda todos e relata.
- Vários asserts numa função × parametrize: com vários asserts, a primeira falha esconde as outras; com parametrize, cada caso é um teste separado.
- pytest × pytest -v: o primeiro mostra pontos e resumo; -v mostra o nome e o resultado de cada teste.

## Exemplos resolvidos

### Organize testes da função frete(peso) do arquivo loja.py.

1. Crie o arquivo test_loja.py na mesma pasta.
2. Na primeira linha: from loja import frete (e import pytest se for usar parametrize).
3. Escreva @pytest.mark.parametrize('peso, esperado', [(1, 12), (4, 18), (0, 10)]).
4. Abaixo: def test_frete(peso, esperado): assert frete(peso) == esperado.
5. Rode pytest -v: aparecem 3 testes, um para cada tupla.

## Prática guiada

Seu arquivo se chama verificar_notas.py e o pytest diz 'no tests ran'. O que mudar?

- Pista 1: como o pytest acha os arquivos?
- Pista 2: o nome precisa começar com um prefixo.
- Pista 3: renomeie mantendo o resto.

**Resposta:** Renomear para test_notas.py (ou test_verificar_notas.py)

## Onde se usa

- Rodar todos os testes antes de um commit
- Testar uma tabela de casos de uma regra de negócio
- Integração contínua: rodar pytest a cada push

## Erros comuns

- Nomear o arquivo sem o prefixo test_ e o pytest não achar nada.
- Esquecer de importar a função testada (NameError).
- Pôr vários casos numa função só e achar que todos foram verificados quando o primeiro falhou.
- Esquecer os parênteses da tupla em parametrize.

## Resumo

- pytest acha test_*.py e funções test_.
- Falha mostra obtido × esperado; use mensagem no assert.
- parametrize transforma uma tabela de casos em vários testes.

## Referências

- docs.pytest.org: Get Started
- docs.pytest.org: How to parametrize fixtures and test functions
