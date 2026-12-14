---
id: prog-3-07-03
titulo: Métodos HTTP
objetivos:
  - Escolher o método HTTP adequado para cada operação, classificando-o como
    seguro e/ou idempotente, e diferenciar PUT de PATCH e o uso de HEAD e
    OPTIONS.
habilidades:
  - prog.web.rest
minutos: 25
status: publicado
fonte: docs/curriculo/completo-programacao.json (les_prog_051 v2)
revisado_em: 2026-12-14
---

## Objetivo

- Escolher o método HTTP adequado para cada operação, classificando-o como seguro e/ou idempotente, e diferenciar PUT de PATCH e o uso de HEAD e OPTIONS.

## Por que isso importa

Uma API de loja precisa listar produtos, criar pedidos, mudar o endereço de entrega e cancelar compras. Cada operação tem um método certo. Escolher bem evita que um clique duplo crie dois pedidos ou que um robô de busca apague dados.

## Conhecimentos prévios

- Estrutura de requisição e resposta HTTP (les_prog_050)
- Noção de API e recurso

## Explicação

Um método é seguro quando não altera o estado do servidor: GET, HEAD e OPTIONS. Navegadores, caches e robôs podem chamá-los livremente, por isso nunca devem apagar ou mudar nada.

Um método é idempotente quando repetir a mesma requisição várias vezes deixa o servidor no mesmo estado que uma única vez. GET, HEAD, OPTIONS, PUT e DELETE são idempotentes; POST não é: enviar o mesmo POST duas vezes pode criar dois pedidos. PATCH não é idempotente por definição, embora possa ser implementado assim.

PUT substitui o recurso inteiro pela representação enviada: PUT /usuarios/7 com {nome, email} troca tudo; campos omitidos podem ser apagados. PATCH envia só as mudanças: PATCH /usuarios/7 com {email} altera apenas o e-mail.

POST costuma criar um item numa coleção (POST /pedidos), e o servidor escolhe o identificador. PUT pode criar quando o cliente já sabe o endereço exato (PUT /arquivos/foto.png).

HEAD é igual ao GET, mas a resposta vem sem corpo: serve para checar se algo existe, ver o tamanho (Content-Length) ou a data de modificação sem baixar o conteúdo. OPTIONS pergunta quais métodos o recurso aceita (cabeçalho Allow) e é usado pelos navegadores na verificação de CORS.

Idempotência importa em falhas de rede: se a resposta se perde, o cliente pode repetir com segurança um PUT ou DELETE. Para repetir um POST sem duplicar, APIs usam uma chave de idempotência enviada num cabeçalho.

## Na prática

- PATCH /pedidos/12 {"status": "cancelado"}
- HEAD /video.mp4 para ler só o Content-Length

## Comparações

- Seguro × idempotente: seguro não muda nada; idempotente pode mudar, mas repetir dá o mesmo estado (DELETE).
- PUT × PATCH: PUT troca o recurso inteiro; PATCH aplica mudanças parciais.
- GET × HEAD: mesma resposta, mas HEAD não traz corpo.

## Exemplos resolvidos

### Escolha o método para: (1) listar pedidos, (2) criar pedido, (3) trocar só o telefone do cliente 5, (4) apagar o pedido 9.

1. Listar não altera nada: GET /pedidos.
2. Criar um item numa coleção, com id dado pelo servidor: POST /pedidos.
3. Mudar parte de um recurso: PATCH /clientes/5 com {"telefone": ...}.
4. Remover: DELETE /pedidos/9.
5. Confira: só o POST não é idempotente; repetir o DELETE deixa o pedido apagado do mesmo jeito.

## Prática guiada

Classifique DELETE: seguro? idempotente?

- Pista 1: DELETE altera o servidor?
- Pista 2: apagar duas vezes deixa o servidor diferente de apagar uma vez?
- Pista 3: junte as duas respostas.

**Resposta:** Não é seguro, mas é idempotente.

## Onde se usa

- Projetar rotas de uma API REST
- Evitar pedidos duplicados em pagamentos
- Checar se um arquivo grande mudou sem baixá-lo

## Erros comuns

- Achar que idempotente significa 'não altera nada'.
- Usar PUT enviando só um campo e apagar os outros.
- Repetir POST automaticamente após timeout e duplicar pedidos.
- Usar GET para ações que mudam dados.

## Resumo

- Seguros: GET, HEAD, OPTIONS.
- Idempotentes: os seguros mais PUT e DELETE.
- PUT substitui; PATCH altera parte.
- HEAD sem corpo; OPTIONS lista métodos.

## Referências

- RFC 9110, seção 9 (Methods)
- MDN Web Docs: HTTP request methods
