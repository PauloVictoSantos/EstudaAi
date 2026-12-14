---
id: prog-3-07-05
titulo: Cabeçalhos
objetivos:
  - Ler e escrever os cabeçalhos HTTP mais usados (Content-Type, Accept,
    Authorization, Cache-Control, Set-Cookie/Cookie, User-Agent e os de CORS),
    explicando o efeito de cada um na requisição ou na resposta.
habilidades:
  - prog.web.rest
minutos: 25
status: publicado
fonte: docs/curriculo/completo-programacao.json (les_prog_053 v2)
revisado_em: 2026-12-14
---

## Objetivo

- Ler e escrever os cabeçalhos HTTP mais usados (Content-Type, Accept, Authorization, Cache-Control, Set-Cookie/Cookie, User-Agent e os de CORS), explicando o efeito de cada um na requisição ou na resposta.

## Por que isso importa

O corpo de uma mensagem HTTP traz os dados, mas são os cabeçalhos que dizem como interpretá-los: em que formato estão, quem está pedindo, por quanto tempo guardar em cache e se o navegador pode entregar a resposta a um script de outro site.

## Conhecimentos prévios

- Requisição e resposta HTTP (les_prog_050)
- Métodos e status (les_prog_051 e 052)

## Explicação

Cabeçalhos são pares nome: valor enviados antes do corpo, um por linha. Os nomes não diferenciam maiúsculas de minúsculas (content-type e Content-Type são o mesmo). Alguns aparecem na requisição, outros na resposta, alguns nas duas.

Content-Type diz o formato do corpo que está sendo enviado: application/json, text/html; charset=utf-8, multipart/form-data para upload. Accept, na requisição, diz quais formatos o cliente prefere receber; o servidor escolhe um e informa no Content-Type da resposta.

Authorization leva a credencial do cliente, por exemplo Authorization: Bearer <token>. Sem ela, ou com ela inválida, o servidor responde 401. User-Agent identifica o programa cliente (navegador, curl, app).

Cache-Control controla o cache: max-age=3600 permite guardar por uma hora; no-cache obriga a revalidar com o servidor antes de usar a cópia; no-store proíbe guardar. ETag é um identificador de versão usado na revalidação (If-None-Match e 304).

Set-Cookie, na resposta, pede ao navegador que guarde um cookie; nas próximas requisições ao mesmo site o navegador o envia no cabeçalho Cookie. Atributos importantes: HttpOnly (JavaScript não lê), Secure (só via HTTPS), SameSite (limita envio entre sites) e Max-Age/Expires.

CORS: por padrão, o navegador não entrega a um script de site A a resposta de uma API do site B. O servidor B libera com Access-Control-Allow-Origin: https://site-a.com (e, para métodos ou cabeçalhos especiais, Access-Control-Allow-Methods e Allow-Headers, respondendo ao preflight OPTIONS). CORS é proteção do navegador; curl e servidores não a aplicam.

## Na prática

- Content-Type: application/json
- Cache-Control: max-age=600

## Comparações

- Content-Type × Accept: o primeiro descreve o que está sendo enviado; o segundo, o que se quer receber.
- Set-Cookie × Cookie: o servidor manda guardar; o navegador devolve.
- no-cache × no-store: no-cache guarda, mas revalida; no-store não guarda.

## Exemplos resolvidos

### Monte os cabeçalhos de um POST que envia JSON e quer receber JSON, autenticado com o token abc123.

1. O corpo é JSON: Content-Type: application/json.
2. A resposta desejada é JSON: Accept: application/json.
3. A credencial vai em Authorization.
4. Esquema de token: Authorization: Bearer abc123.
5. Revise: nenhum cabeçalho de cache é necessário num POST.

## Prática guiada

Um arquivo CSS pode ficar em cache por um dia. Qual valor de Cache-Control usar?

- Pista 1: a diretiva de tempo é max-age.
- Pista 2: o tempo é em segundos.
- Pista 3: 24 × 3600.

**Resposta:** Cache-Control: max-age=86400

## Onde se usa

- Consumir APIs com token
- Configurar cache de imagens e CSS
- Liberar o front-end para chamar a API de outro domínio

## Erros comuns

- Enviar JSON sem Content-Type e o servidor não entender o corpo.
- Achar que CORS protege a API de chamadas por curl.
- Guardar tokens em cookie sem HttpOnly e Secure.
- Confundir no-cache com no-store.

## Resumo

- Content-Type: formato do corpo; Accept: formato desejado.
- Authorization: credencial.
- Cache-Control: max-age, no-cache, no-store.
- Set-Cookie/Cookie; CORS com Access-Control-Allow-Origin.

## Referências

- MDN Web Docs: HTTP headers
- MDN Web Docs: CORS
