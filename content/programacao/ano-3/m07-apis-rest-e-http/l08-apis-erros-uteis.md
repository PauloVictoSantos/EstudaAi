---
id: prog-3-07-08
titulo: "APIs: erros úteis"
objetivos:
  - Projetar respostas de erro com status correto, formato JSON padronizado,
    código de erro estável, mensagem acionável e indicação do campo, sem expor
    detalhes internos, e registrar o erro no servidor com um id de correlação.
habilidades:
  - prog.web.rest
minutos: 25
status: publicado
fonte: docs/curriculo/completo-programacao.json (les_prog_058 v2)
revisado_em: 2026-12-14
---

## Objetivo

- Projetar respostas de erro com status correto, formato JSON padronizado, código de erro estável, mensagem acionável e indicação do campo, sem expor detalhes internos, e registrar o erro no servidor com um id de correlação.

## Por que isso importa

'Erro desconhecido' não ajuda ninguém. Uma boa mensagem de erro diz o que deu errado e como resolver, permite que o app reaja automaticamente e deixa o suporte achar o problema nos logs, tudo sem entregar segredos do servidor a um atacante.

## Conhecimentos prévios

- Validação de entrada (les_prog_057)
- Status codes (les_prog_052)
- Exceções e logs

## Explicação

Um erro útil tem quatro partes: status HTTP correto (4xx para o cliente, 5xx para o servidor), um código de erro estável para programas (como 'email_ja_cadastrado'), uma mensagem para humanos e, quando couber, o campo relacionado.

Formato padronizado: todas as rotas devolvem o mesmo formato, por exemplo {"erro": {"codigo": "...", "mensagem": "...", "campos": [...], "id": "..."}}. Existe também um padrão oficial, o Problem Details (RFC 9457), com tipo application/problem+json.

Mensagens acionáveis dizem o que fazer: 'A senha precisa ter pelo menos 8 caracteres' é melhor que 'senha inválida'. O código, e não a mensagem, é o que o app deve comparar, porque a mensagem pode mudar ou ser traduzida.

Nunca mostre ao cliente stack traces, consultas SQL, caminhos de arquivos ou versões de bibliotecas. Isso ajuda atacantes. Em produção, um erro inesperado vira 500 com mensagem genérica.

O detalhe completo vai para o log do servidor, junto com um id de correlação (request id) gerado para cada requisição. O mesmo id aparece na resposta; quando o usuário relata o problema, o suporte busca esse id nos logs.

Em erros temporários (429, 503), informe quando tentar de novo (Retry-After). Em erros de autenticação, seja cuidadoso: 'e-mail ou senha inválidos' em vez de revelar qual dos dois falhou.

## Na prática

- {"erro": {"codigo": "estoque_insuficiente", "mensagem": "Só restam 2 unidades."}}
- X-Request-Id: 7f3c...

## Comparações

- Código × mensagem: o código é para o programa; a mensagem, para a pessoa.
- Log × resposta: o log guarda detalhes internos; a resposta só o necessário.
- Erro do cliente × do servidor: 4xx pede correção do pedido; 5xx é falha interna.

## Exemplos resolvidos

### Um cadastro falha porque o e-mail já existe. Monte a resposta.

1. Status: 409 Conflict (conflito com dado existente).
2. Código estável: 'email_ja_cadastrado'.
3. Mensagem acionável: 'Este e-mail já tem conta. Faça login ou recupere a senha.'
4. Campo: 'email'.
5. Inclua o id da requisição para suporte, sem detalhes internos.

## Prática guiada

Reescreva a mensagem 'Erro 1047' para o caso de CPF com dígitos faltando.

- Pista 1: diga qual campo.
- Pista 2: diga o que está errado.
- Pista 3: diga como corrigir.

**Resposta:** O CPF deve ter 11 dígitos; confira o número digitado.

## Onde se usa

- Mostrar o erro no campo certo do formulário
- Atendimento ao usuário com id de correlação
- Integrações que reagem a códigos de erro

## Erros comuns

- Mostrar stack trace em produção.
- Comparar mensagens de texto no app em vez de códigos.
- Usar formatos diferentes de erro em cada rota.
- Não registrar o erro com um id rastreável.

## Resumo

- Status certo + código estável + mensagem acionável + campo.
- Formato único (ou Problem Details).
- Nada de detalhes internos na resposta.
- Log completo com id de correlação.

## Referências

- RFC 9457 (Problem Details for HTTP APIs)
- OWASP Error Handling Cheat Sheet
