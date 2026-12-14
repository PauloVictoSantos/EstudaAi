---
id: prog-4-04-01
titulo: "Autenticação: sessões e tokens"
objetivos:
  - Explicar como um servidor reconhece um usuário entre requisições usando
    sessões com cookie ou tokens (como JWT), guardar senhas com hash e sal, e
    aplicar expiração e logout com segurança.
habilidades:
  - prog.seg.owasp
minutos: 25
status: publicado
fonte: docs/curriculo/completo-programacao.json (les_prog_054 v2)
revisado_em: 2026-12-14
---

## Objetivo

- Explicar como um servidor reconhece um usuário entre requisições usando sessões com cookie ou tokens (como JWT), guardar senhas com hash e sal, e aplicar expiração e logout com segurança.

## Por que isso importa

O HTTP não lembra quem você é entre um pedido e outro. Ainda assim, depois do login, o site sabe que é você. Isso acontece porque o navegador ou o app envia a cada requisição uma prova de identidade: um identificador de sessão ou um token.

## Conhecimentos prévios

- Cabeçalhos Authorization e Cookie (les_prog_053)
- Status 401 e 403

## Explicação

Autenticação é verificar quem é o usuário (login). Autorização é decidir o que ele pode fazer. Falhar na primeira dá 401; na segunda, 403.

Senhas nunca são guardadas em texto. O servidor guarda um hash feito por um algoritmo lento e próprio para senhas (bcrypt, scrypt ou Argon2), com um sal aleatório por usuário. No login, ele calcula o hash da senha digitada e compara. O sal impede que senhas iguais tenham o mesmo hash e atrapalha tabelas pré-calculadas.

Na sessão, após o login o servidor cria um registro (id aleatório, usuário, validade) e envia o id num cookie HttpOnly e Secure. A cada pedido, o navegador manda o cookie e o servidor busca a sessão. Logout é apagar o registro: o id deixa de valer na hora.

No token, o servidor entrega um texto que o cliente envia em Authorization: Bearer. O JWT tem três partes separadas por pontos (cabeçalho.payload.assinatura), em Base64URL. O payload é legível por qualquer um, então não deve conter segredos; a assinatura, feita com uma chave do servidor, impede que seja alterado sem ser descoberto.

Como o servidor não guarda o JWT, revogar um antes do prazo é difícil. Por isso tokens de acesso têm expiração curta (claim exp, por exemplo 15 minutos) e um refresh token, guardado com cuidado, serve para obter um novo.

Boas práticas: sempre HTTPS; limitar tentativas de login; não revelar se o erro foi no usuário ou na senha; guardar tokens no navegador de forma que scripts não leiam (cookie HttpOnly) quando possível.

## Na prática

- Cookie: sid=8f3a… (sessão)
- Authorization: Bearer eyJhbGciOi… (JWT)

## Comparações

- Sessão × JWT: a sessão fica no servidor e é revogada na hora; o JWT é verificado pela assinatura e vale até expirar.
- Hash × criptografia: o hash não se desfaz; criptografia pode ser revertida com a chave.
- Autenticação × autorização: quem é você × o que você pode fazer.

## Exemplos resolvidos

### Descreva o login e uma requisição seguinte com sessão.

1. O usuário envia e-mail e senha por HTTPS (POST /login).
2. O servidor busca o usuário, calcula o hash da senha com o sal guardado e compara.
3. Se bater, cria uma sessão com id aleatório e validade e responde Set-Cookie: sid=...; HttpOnly; Secure.
4. Na próxima requisição, o navegador envia Cookie: sid=....
5. O servidor encontra a sessão válida e sabe quem é o usuário; se não encontrar, responde 401.

## Prática guiada

Quantas partes separadas por ponto tem um JWT?

- Pista 1: há uma parte com o algoritmo.
- Pista 2: outra com os dados (claims).
- Pista 3: e a última que garante a integridade.

**Resposta:** 3 (cabeçalho, payload e assinatura)

## Onde se usa

- Login em sites e apps
- APIs consumidas por aplicativos móveis
- Proteger áreas administrativas

## Erros comuns

- Guardar senhas em texto ou com hash rápido sem sal.
- Colocar dados sensíveis no payload do JWT achando que está cifrado.
- Tokens sem expiração.
- Mensagens de login que revelam se o e-mail existe.

## Resumo

- Senha: hash lento com sal.
- Sessão: id em cookie, estado no servidor.
- JWT: assinado, legível, com exp curta.
- 401 autenticação; 403 autorização.

## Referências

- OWASP Cheat Sheet: Password Storage
- RFC 7519 (JSON Web Token)
