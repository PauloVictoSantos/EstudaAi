---
id: prog-2-04-03
titulo: "Testes: bordas"
objetivos:
  - Identificar os valores de borda de uma regra (o limite, logo abaixo e logo
    acima) e escrever testes que verifiquem o comportamento exato da função
    nesses pontos.
habilidades:
  - prog.eng.testes
minutos: 25
status: publicado
fonte: docs/curriculo/completo-programacao.json (les_prog_043 v2)
revisado_em: 2026-12-14
---

## Objetivo

- Identificar os valores de borda de uma regra (o limite, logo abaixo e logo acima) e escrever testes que verifiquem o comportamento exato da função nesses pontos.

## Por que isso importa

Uma regra diz 'meia-entrada até 12 anos'. Uma criança de 12 anos paga meia ou inteira? Uma loja dá frete grátis 'a partir de 200 reais': e com 199,99? A maior parte dos erros de programação mora exatamente nesses limites, onde trocar < por <= muda o resultado.

## Conhecimentos prévios

- Testes de casos normais e vazios (les_prog_041 e 042)
- Operadores <, <=, >, >=
- Índices de listas e fatias

## Explicação

Borda é o ponto em que o comportamento da função muda. Se a regra é 'idade >= 18 pode votar como obrigatório', a borda é 18. Os testes mais valiosos ficam no limite (18), logo abaixo (17) e logo acima (19).

O erro mais comum nas bordas é o 'erro por um' (off-by-one): usar < no lugar de <=, ou contar uma posição a mais ou a menos. Um caso normal, como 30 anos, não revela esse erro; só o valor exato do limite revela.

Para achar as bordas, leia a regra procurando palavras como 'até', 'a partir de', 'mais de', 'menos de', 'entre'. 'Até 12' inclui o 12; 'mais de 12' não inclui. Antes de testar, escreva qual resultado a regra exige no próprio limite.

Coleções também têm bordas: lista com um só elemento, primeiro e último índice, fatias que começam ou terminam no extremo. Para uma função que pega os 3 maiores, teste uma lista com exatamente 3 itens e uma com 2.

Números têm bordas próprias: zero, negativos, o maior valor aceito. Strings também: uma letra só, o tamanho máximo de um campo. Em cada caso, pergunte onde o comportamento muda e teste dos dois lados.

Um conjunto de testes bom combina os três tipos: normais (uso típico), vazios (nada) e bordas (limites). Com eles, a maioria dos erros comuns é pega antes de chegar ao usuário.

## Na prática

- Regra 'frete grátis a partir de 200': testar 199, 200 e 201.
- Regra 'senha com no mínimo 8 caracteres': testar 7, 8 e 9 caracteres.

## Comparações

- < × <=: idade < 12 exclui o 12; idade <= 12 inclui. Só o teste com 12 mostra a diferença.
- Caso normal × borda: o normal mostra que a regra funciona em geral; a borda mostra que o limite está no lugar certo.
- 'até' × 'menos de': 'até 12' inclui o 12; 'menos de 12' não inclui.

## Exemplos resolvidos

### meia_entrada(idade) devolve True para idades até 12 anos (inclusive). Escreva os testes de borda.

1. Ache o limite: 'até 12' muda de comportamento entre 12 e 13.
2. Decida o resultado no limite: 12 está incluído, então True.
3. Teste logo acima: 13 já não tem meia, False.
4. Teste logo abaixo: 11, True (confirma o lado de dentro).
5. Escreva: assert meia_entrada(12) is True; assert meia_entrada(13) is False; assert meia_entrada(11) is True.

## Prática guiada

aprovado(media) é True quando media >= 6. Quais três valores testar na borda?

- Pista 1: onde o resultado muda?
- Pista 2: teste o limite exato.
- Pista 3: teste um pouco abaixo e um pouco acima.

**Resposta:** 5.9, 6 e 6.1 (ou 5, 6 e 7)

## Onde se usa

- Faixas de preço, desconto e frete
- Validação de tamanho de senha e de campos
- Notas de aprovação (média mínima)

## Erros comuns

- Testar só valores longe do limite, como 2 e 10, e não pegar o erro de < por <=.
- Não decidir antes o que a regra exige no limite exato.
- Esquecer listas com um elemento ou índices do último item.
- Confundir 'até' com 'menos de'.

## Resumo

- Borda é onde o comportamento muda.
- Teste o limite, logo abaixo e logo acima.
- Erro por um só aparece no valor exato do limite.

## Referências

- Glenford Myers, The Art of Software Testing: análise de valor limite
- docs.pytest.org
