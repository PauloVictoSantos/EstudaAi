---
id: prog-2-04-01
titulo: "Testes: casos normais"
objetivos:
  - Escrever testes com assert para os casos normais de uma função em Python,
    escolhendo entradas típicas e calculando o resultado esperado antes de rodar
    o código.
habilidades:
  - prog.eng.testes
minutos: 25
status: publicado
fonte: docs/curriculo/completo-programacao.json (les_prog_041 v2)
revisado_em: 2026-12-14
---

## Objetivo

- Escrever testes com assert para os casos normais de uma função em Python, escolhendo entradas típicas e calculando o resultado esperado antes de rodar o código.

## Por que isso importa

Toda vez que você muda um programa, algo que funcionava pode quebrar sem aviso. Testar à mão depois de cada mudança cansa e é fácil esquecer. Um teste automático é um pequeno código que chama sua função e confere a resposta sozinho, quantas vezes você quiser.

## Conhecimentos prévios

- Definir funções com def e return
- Usar operadores de comparação (==, <, >)
- Ler mensagens de erro do Python

## Explicação

Um teste compara o resultado obtido com o resultado esperado. Em Python, o jeito mais simples é assert: assert dobro(3) == 6. Se a comparação for verdadeira, nada acontece; se for falsa, o Python para com AssertionError, avisando que algo está errado.

Caso normal é a entrada típica, a que a função vai receber na maior parte do tempo: um preço comum, uma lista com alguns elementos, um nome comum. É por eles que se começa, porque se o caso normal falha, a função está errada no essencial.

O resultado esperado deve ser calculado por você, à mão, ANTES de rodar a função. Se você roda a função e copia o que ela devolveu para o assert, o teste só confirma o que o código já faz, inclusive o erro.

Um bom conjunto de casos normais usa entradas diferentes entre si. Testar soma(2, 2) == 4 não distingue soma de multiplicação (2*2 também dá 4). Já soma(2, 3) == 5 distingue. Escolha valores que um erro provável faria dar diferente.

Organize os testes numa função cujo nome começa com test_, como def test_dobro():. Ferramentas como o pytest procuram essas funções, executam todas e mostram quais passaram e quais falharam, com o valor obtido e o esperado.

Um teste que passa não prova que a função está certa para todas as entradas; prova que ela está certa para aquelas. Por isso, nas próximas lições, você vai acrescentar casos vazios e casos de borda aos casos normais.

## Na prática

- assert media([4, 6]) == 5
- assert maior(3, 9) == 9

## Comparações

- Resultado esperado × resultado obtido: o esperado vem do seu raciocínio; o obtido vem da função.
- assert × print: print mostra o valor e você precisa olhar; assert confere sozinho e para se estiver errado.
- Caso normal × caso de borda: o normal é o uso típico; a borda fica no limite do que a função aceita (próximas lições).

## Exemplos resolvidos

### Escreva dois testes de caso normal para preco_com_desconto(preco, pct), que aplica um desconto percentual.

1. Escolha uma entrada típica: preço 100 e desconto 10%.
2. Calcule à mão: 10% de 100 é 10; 100 − 10 = 90.
3. Escreva: assert preco_com_desconto(100, 10) == 90.
4. Escolha outra entrada que pegaria um erro diferente: preço 80, desconto 25%. 25% de 80 é 20; esperado 60.
5. Escreva: assert preco_com_desconto(80, 25) == 60. Junte os dois em def test_desconto():.

## Prática guiada

Escreva um assert de caso normal para area_retangulo(base, altura).

- Pista 1: escolha base e altura diferentes entre si, por exemplo 3 e 5.
- Pista 2: calcule à mão a área: base × altura.
- Pista 3: monte assert função(entradas) == esperado.

**Resposta:** assert area_retangulo(3, 5) == 15

## Onde se usa

- Garantir que uma função de cálculo de nota continua certa depois de mudanças
- Conferir funções de preço e desconto numa loja
- Rodar todos os testes antes de enviar código com git push

## Erros comuns

- Copiar a saída da função para o assert sem conferir à mão.
- Usar entradas que não diferenciam erros, como 2 e 2 para soma.
- Escrever assert dobro(3) = 6 (com um só =), o que é erro de sintaxe.
- Achar que um teste que passou prova que a função está sempre certa.

## Resumo

- Teste = comparar obtido com esperado; em Python, assert.
- Comece pelos casos normais, com entradas típicas e variadas.
- Calcule o esperado à mão antes de rodar.

## Referências

- Documentação do Python: instrução assert (docs.python.org)
- Documentação do pytest: docs.pytest.org
