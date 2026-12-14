---
id: prog-2-04-02
titulo: "Testes: casos vazios"
objetivos:
  - Identificar a entrada vazia de uma função (lista, string, dicionário ou zero
    itens), decidir o resultado esperado para ela e escrever o teste
    correspondente com assert ou pytest.raises.
habilidades:
  - prog.eng.testes
minutos: 25
status: publicado
fonte: docs/curriculo/completo-programacao.json (les_prog_042 v2)
revisado_em: 2026-12-14
---

## Objetivo

- Identificar a entrada vazia de uma função (lista, string, dicionário ou zero itens), decidir o resultado esperado para ela e escrever o teste correspondente com assert ou pytest.raises.

## Por que isso importa

Um carrinho sem produtos, uma busca sem resultados, um formulário com o campo em branco. Entradas vazias aparecem o tempo todo em programas reais e são onde muitos erros se escondem, como a divisão por zero numa média sem notas.

## Conhecimentos prévios

- Escrever testes de casos normais com assert (les_prog_041)
- Listas, strings e dicionários em Python
- Tratamento de erros com try/except

## Explicação

Caso vazio é a entrada sem conteúdo: lista vazia [], string vazia '', dicionário vazio {}, ou uma contagem de zero itens. Para cada parâmetro que é uma coleção, pergunte: e se ela vier vazia?

Antes de testar, é preciso DECIDIR o que a função deve fazer com o vazio. Há três respostas comuns: devolver um valor neutro (soma de [] é 0, junção de [] é ''), devolver um valor que indica ausência (None), ou levantar um erro claro (ValueError com mensagem). A decisão vem da regra do problema, não do código atual.

O valor neutro é aquele que não muda o resultado quando combinado: 0 para soma, 1 para produto, '' para concatenação, [] para listas de resultados. sum([]) já devolve 0 no Python, e é por isso que total de um carrinho vazio deve dar 0.

Algumas operações não têm resposta sensata para o vazio. A média de nenhuma nota exigiria dividir por zero: len([]) é 0, e sum([]) / 0 levanta ZeroDivisionError. max([]) também levanta ValueError. Aqui a função deve decidir: devolver None ou levantar um erro com mensagem clara.

Para testar que um erro é levantado, use pytest.raises: with pytest.raises(ValueError): media([]). O teste passa se o erro acontecer e falha se a função devolver qualquer valor sem erro.

Atenção: string com espaços '  ' não é vazia (len é 2), e lista com um elemento vazio [''] também não é vazia (len é 1). Decida se a regra trata essas entradas como vazias; se tratar, o código precisa limpá-las antes (por exemplo com strip()).

## Na prática

- assert total([]) == 0
- with pytest.raises(ValueError): media([])

## Comparações

- Valor neutro × erro: o neutro serve quando o vazio tem resposta natural (soma = 0); o erro serve quando não tem (média de nada).
- '' × '  ': a primeira é vazia; a segunda tem espaços e len 2.
- None × 0: None indica 'sem resultado'; 0 é um resultado numérico válido.

## Exemplos resolvidos

### A função iniciais(nomes) devolve uma string com a primeira letra de cada nome. Escreva o teste do caso vazio.

1. Identifique o parâmetro coleção: nomes, uma lista.
2. Pense na entrada vazia: iniciais([]).
3. Decida o esperado: sem nomes, não há letras; o neutro da concatenação é ''.
4. Escreva: assert iniciais([]) == ''.
5. Rode: se o código fizer nomes[0], vai dar IndexError, e o teste revela o problema.

## Prática guiada

Escreva o teste do caso vazio de contar_palavras(texto).

- Pista 1: qual é a entrada vazia de um texto?
- Pista 2: quantas palavras há num texto vazio?
- Pista 3: monte o assert.

**Resposta:** assert contar_palavras('') == 0

## Onde se usa

- Carrinho de compras sem itens
- Busca que não encontra nada
- Campo de formulário deixado em branco

## Erros comuns

- Esquecer o caso vazio e só descobrir o erro em produção.
- Acessar lista[0] sem verificar se a lista tem itens (IndexError).
- Calcular média com sum/len sem tratar len == 0 (ZeroDivisionError).
- Considerar '  ' vazia sem usar strip().

## Resumo

- Para cada coleção, teste a versão vazia.
- Decida o esperado: neutro, None ou erro.
- Erro esperado: with pytest.raises(Erro).

## Referências

- docs.pytest.org: pytest.raises
- Documentação do Python: sum, max, len
