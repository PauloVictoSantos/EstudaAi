---
id: prog-3-07-02
titulo: "HTTP: requisições e respostas"
objetivos:
  - Descrever a estrutura de uma requisição e de uma resposta HTTP, escolher o
    método adequado (GET, POST, PUT, DELETE), interpretar códigos de status
    (2xx, 3xx, 4xx, 5xx) e cabeçalhos comuns, e fazer uma requisição com curl ou
    Python.
habilidades:
  - prog.web.rest
minutos: 25
status: publicado
fonte: docs/curriculo/completo-programacao.json (les_prog_050 v2)
revisado_em: 2026-12-14
---

## Objetivo

- Descrever a estrutura de uma requisição e de uma resposta HTTP, escolher o método adequado (GET, POST, PUT, DELETE), interpretar códigos de status (2xx, 3xx, 4xx, 5xx) e cabeçalhos comuns, e fazer uma requisição com curl ou Python.

## Por que isso importa

Depois que o DNS acha o IP, o navegador precisa pedir a página. Essa conversa segue um protocolo: o HTTP. Toda vez que você abre um site, envia um formulário ou um app busca dados, há uma requisição e uma resposta HTTP.

## Conhecimentos prévios

- DNS (les_prog_049)
- JSON (les_prog_048)

## Explicação

HTTP é um protocolo de pedido e resposta. O cliente (navegador, app, script) envia uma requisição; o servidor devolve uma resposta. Cada par é independente: o servidor não lembra das requisições anteriores sem ajuda, como cookies ou tokens.

Uma requisição tem: método, caminho e versão na primeira linha (GET /produtos HTTP/1.1), cabeçalhos (Host, Accept, Content-Type, Authorization) e, às vezes, um corpo com dados, como um JSON.

Os métodos indicam a intenção: GET busca dados e não deve alterar nada; POST cria ou envia dados; PUT substitui um recurso; PATCH altera parte dele; DELETE remove. Parâmetros de busca vão na URL depois de ?, como /produtos?cor=azul.

A resposta tem uma linha de status (HTTP/1.1 200 OK), cabeçalhos (Content-Type, Content-Length, Set-Cookie) e o corpo, como o HTML da página ou um JSON.

O código de status resume o resultado. 2xx é sucesso (200 OK, 201 Created, 204 No Content); 3xx é redirecionamento (301, 302, 304); 4xx é erro do cliente (400 pedido malformado, 401 sem autenticação, 403 proibido, 404 não encontrado); 5xx é erro do servidor (500 erro interno, 503 indisponível).

Para experimentar: curl -i https://exemplo.com mostra status, cabeçalhos e corpo. Em Python, com o pacote requests: r = requests.get(url); r.status_code; r.json(). HTTPS é o mesmo HTTP dentro de uma conexão criptografada (TLS).

## Na prática

- GET /usuarios/7 HTTP/1.1
- HTTP/1.1 404 Not Found

## Comparações

- GET × POST: GET busca e não altera; POST envia dados para criar ou processar.
- 4xx × 5xx: 4xx indica erro no pedido do cliente; 5xx, falha no servidor.
- 401 × 403: 401 é 'não sei quem você é'; 403 é 'sei, mas você não pode'.

## Exemplos resolvidos

### Monte a requisição para criar o produto {"nome": "caneta"} em /produtos e diga o status esperado.

1. Criar dados é POST.
2. Linha inicial: POST /produtos HTTP/1.1.
3. Cabeçalho Content-Type: application/json, porque o corpo é JSON.
4. Corpo: {"nome": "caneta"}.
5. Se der certo, o servidor responde 201 Created.

## Prática guiada

Você pede /pagina-que-nao-existe. Qual status espera?

- Pista 1: o erro é seu (cliente) ou do servidor?
- Pista 2: erros do cliente começam com 4.
- Pista 3: qual 4xx significa 'não encontrado'?

**Resposta:** 404

## Onde se usa

- Consumir APIs públicas
- Depurar por que uma página não carrega
- Construir o back-end de um app

## Erros comuns

- Usar GET para apagar ou alterar dados.
- Achar que todo erro é 500.
- Esquecer o Content-Type ao enviar JSON.
- Confundir 401 com 403.

## Resumo

- Requisição: método, caminho, cabeçalhos, corpo.
- Resposta: status, cabeçalhos, corpo.
- GET busca; POST cria; PUT/PATCH alteram; DELETE remove.
- 2xx ok, 3xx redireciona, 4xx erro do cliente, 5xx erro do servidor.

## Referências

- MDN Web Docs: Visão geral do HTTP
- RFC 9110 (HTTP Semantics)
