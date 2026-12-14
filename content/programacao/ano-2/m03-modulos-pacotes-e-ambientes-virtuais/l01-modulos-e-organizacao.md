---
id: prog-2-03-01
titulo: Módulos e organização
objetivos:
  - Separar código em módulos .py, importá-los com import e from ... import,
    usar if __name__ == '__main__' e organizar um pequeno projeto em pastas.
habilidades:
  - prog.py.modulos
minutos: 25
status: publicado
fonte: docs/curriculo/completo-programacao.json (les_prog_046 v2)
revisado_em: 2026-12-14
---

## Objetivo

- Separar código em módulos .py, importá-los com import e from ... import, usar if __name__ == '__main__' e organizar um pequeno projeto em pastas.

## Por que isso importa

Um programa de 50 linhas cabe num arquivo. Um de 2.000 não: fica difícil achar as coisas e reaproveitar funções. Dividir o código em módulos, cada um com um assunto, deixa o projeto legível, testável e fácil de trabalhar em equipe.

## Conhecimentos prévios

- Funções em Python
- Testes em arquivos test_*.py (les_prog_044)

## Explicação

Um módulo é simplesmente um arquivo .py. Se você tem calculos.py com a função media, outro arquivo pode usá-la com import calculos e chamar calculos.media([4, 6]). O nome do módulo é o nome do arquivo sem o .py.

Com from calculos import media você traz só o nome media e o chama diretamente: media([4, 6]). from calculos import media as m dá um apelido. Evite from calculos import *, que traz tudo e pode sobrescrever nomes sem você perceber.

Quando um módulo é importado, o Python executa o arquivo inteiro uma vez. Por isso código solto, como um print ou um input, roda na importação. Para que um trecho só rode quando o arquivo é executado diretamente, coloque-o sob if __name__ == '__main__':.

__name__ vale '__main__' quando o arquivo é o programa principal (python calculos.py) e vale o nome do módulo ('calculos') quando é importado. Esse teste separa o uso como biblioteca do uso como programa.

Uma pasta com módulos forma um pacote. Exemplo: loja/precos.py é importado com from loja.precos import desconto. A organização típica separa regras (loja/), testes (tests/) e o ponto de entrada (main.py).

Cada módulo deve ter um assunto: precos, estoque, relatorios. Isso evita arquivos gigantes, facilita os testes (test_precos.py testa precos.py) e reduz conflitos quando várias pessoas editam o projeto.

## Na prática

- import math; math.sqrt(16)
- from loja.precos import desconto

## Comparações

- import modulo × from modulo import nome: o primeiro exige modulo.nome; o segundo usa nome direto.
- Arquivo executado × arquivo importado: __name__ é '__main__' no primeiro e o nome do módulo no segundo.
- Módulo × pacote: módulo é um arquivo; pacote é uma pasta de módulos.

## Exemplos resolvidos

### O arquivo app.py tem funções de cálculo e o menu do programa juntos. Organize.

1. Mova as funções de cálculo para calculos.py.
2. Em app.py, escreva from calculos import media, total.
3. Deixe em app.py só o menu, dentro de if __name__ == '__main__':.
4. Crie test_calculos.py importando de calculos.
5. Rode pytest: os testes importam calculos sem disparar o menu.

## Prática guiada

Importe apenas a função sqrt do módulo math.

- Pista 1: use a forma from ... import ...
- Pista 2: o módulo é math.
- Pista 3: o nome é sqrt.

**Resposta:** from math import sqrt

## Onde se usa

- Reaproveitar funções em vários programas
- Separar regras de negócio da interface
- Facilitar testes por módulo

## Erros comuns

- Escrever import calculos.py (com extensão).
- Deixar input ou print solto no módulo e vê-lo rodar ao importar.
- Usar from x import * e sobrescrever nomes.
- Dar ao seu arquivo o mesmo nome de um módulo padrão, como random.py.

## Resumo

- Módulo = arquivo .py; pacote = pasta de módulos.
- import m usa m.nome; from m import nome usa nome.
- if __name__ == '__main__': protege o código de execução direta.

## Referências

- Tutorial do Python, cap. 6: Módulos (docs.python.org)
