---
id: prog-3-07-09
titulo: "APIs: paginação"
objetivos:
  - Implementar e consumir paginação em APIs, comparando limit/offset com
    paginação por cursor, calculando offsets, aplicando um limite máximo por
    página e informando ao cliente como obter a próxima página.
habilidades:
  - prog.web.rest
minutos: 25
status: publicado
fonte: docs/curriculo/completo-programacao.json (les_prog_059 v2)
revisado_em: 2026-12-14
---

## Objetivo

- Implementar e consumir paginação em APIs, comparando limit/offset com paginação por cursor, calculando offsets, aplicando um limite máximo por página e informando ao cliente como obter a próxima página.

## Por que isso importa

Uma loja com 2 milhões de produtos não pode devolver tudo numa resposta: o servidor travaria e o celular do usuário também. A paginação entrega os dados em pedaços, e a forma de dividir esses pedaços muda o desempenho e a consistência do que o usuário vê.

## Conhecimentos prévios

- Desenho de APIs REST (les_prog_056)
- Ordenação de listas

## Explicação

Na paginação por limit/offset, o cliente pede quantos itens quer (limit) e quantos pular (offset). Página n com tamanho t: offset = (n − 1) × t. É simples e permite pular direto para qualquer página.

Problemas do offset: com offsets grandes, o banco ainda precisa percorrer e descartar todos os itens pulados, ficando lento. E se itens forem inseridos ou removidos entre duas requisições, a lista 'desliza': um item pode aparecer duas vezes ou ser pulado.

Na paginação por cursor, a resposta traz um marcador do último item visto (por exemplo, o id ou a data dele, codificado num texto opaco). A próxima requisição pede 'os próximos depois deste cursor': WHERE id > 120 ORDER BY id LIMIT 20. É rápido com índices e estável com inserções, mas não permite pular para a página 50.

A ordenação precisa ser estável e única: ordenar só por data pode empatar; acrescente o id como desempate (ORDER BY criado_em, id). Sem isso, itens com o mesmo valor podem trocar de lugar entre páginas.

Imponha um limite máximo por página (por exemplo, 100). Se o cliente pedir limit=100000, o servidor usa o máximo ou responde 422. Isso protege o serviço de abusos.

Informe como continuar: um campo next com a URL ou o cursor da próxima página (null quando acabar), ou o cabeçalho Link. O total de itens é útil para mostrar 'página 3 de 12', mas contar tudo custa caro em tabelas enormes; muitas APIs o tornam opcional.

## Na prática

- GET /produtos?limit=20&offset=40
- GET /produtos?limit=20&cursor=eyJpZCI6MTIwfQ

## Comparações

- Offset × cursor: offset permite pular páginas, mas fica lento e desliza com inserções; cursor é rápido e estável, mas só avança em sequência.
- Total × next: total permite mostrar contagem; next basta para rolagem infinita.
- Ordenação estável × instável: com desempate pelo id, cada item tem uma posição fixa.

## Exemplos resolvidos

### Uma API usa limit=25. Qual offset traz a página 5, e quantas páginas há para 230 itens?

1. Fórmula: offset = (página − 1) × limit.
2. (5 − 1) × 25 = 100.
3. Total de páginas = 230 ÷ 25 = 9,2.
4. Arredonde para cima: 10 páginas.
5. A página 10 terá só 5 itens (230 − 225).

## Prática guiada

Com limit=10, qual offset traz a página 3?

- Pista 1: use (página − 1) × limit.
- Pista 2: página − 1 = 2.
- Pista 3: multiplique por 10.

**Resposta:** 20

## Onde se usa

- Listas com rolagem infinita
- Tabelas administrativas com números de página
- Exportação de muitos registros em partes

## Erros comuns

- Calcular offset como página × limit e pular a primeira página.
- Aceitar qualquer limit enviado pelo cliente.
- Ordenar sem desempate e ver itens repetidos.
- Usar offset enorme em tabelas gigantes e deixar a API lenta.

## Resumo

- offset = (página − 1) × limit.
- Cursor: rápido e estável; offset: flexível, mas desliza.
- Ordenação única (desempate por id).
- Limite máximo e campo next.

## Referências

- Use The Index, Luke: paginação (use-the-index-luke.com)
- MDN Web Docs: cabeçalho Link
