---
id: prog-3-07-01
titulo: DNS
objetivos:
  - Explicar como o DNS traduz um nome de domínio em endereço IP, descrever os
    passos da resolução (cache, resolvedor, raiz, TLD, servidor autoritativo),
    identificar os registros A, AAAA, CNAME e MX e consultar um nome com
    nslookup ou dig.
habilidades:
  - prog.web.rest
minutos: 25
status: publicado
fonte: docs/curriculo/completo-programacao.json (les_prog_049 v2)
revisado_em: 2026-12-14
---

## Objetivo

- Explicar como o DNS traduz um nome de domínio em endereço IP, descrever os passos da resolução (cache, resolvedor, raiz, TLD, servidor autoritativo), identificar os registros A, AAAA, CNAME e MX e consultar um nome com nslookup ou dig.

## Por que isso importa

Você digita exemplo.com.br e o site abre. Mas os computadores se encontram por números (endereços IP), não por nomes. Quem faz essa tradução, bilhões de vezes por dia, é o DNS, uma espécie de lista telefônica distribuída da internet.

## Conhecimentos prévios

- Noção de endereço IP
- Uso básico do terminal

## Explicação

DNS (Domain Name System) é o sistema que traduz nomes de domínio, como www.exemplo.com, em endereços IP, como 93.184.216.34. Ele existe porque nomes são fáceis de lembrar e endereços podem mudar sem que o nome mude.

Um nome é lido da direita para a esquerda, em níveis: em www.exemplo.com.br, br é o domínio de topo (TLD), com.br e exemplo.com.br são níveis abaixo, e www é um nome dentro do domínio. Acima de todos existe a raiz, representada por um ponto final implícito.

Na resolução, o computador primeiro olha o próprio cache. Se não tiver a resposta, pergunta a um resolvedor (geralmente do provedor ou público, como 1.1.1.1). O resolvedor consulta um servidor raiz, que indica os servidores do TLD (.br); estes indicam o servidor autoritativo do domínio, que tem a resposta definitiva.

As respostas guardam um TTL (time to live), em segundos, que diz por quanto tempo podem ficar em cache. Por isso uma mudança de DNS pode levar algum tempo para aparecer para todos: os caches antigos precisam expirar.

Os tipos de registro mais comuns: A liga um nome a um IPv4; AAAA, a um IPv6; CNAME faz um nome ser apelido de outro nome; MX indica os servidores de e-mail do domínio; TXT guarda textos, usados por exemplo em verificações.

Para consultar, use nslookup exemplo.com ou dig exemplo.com no terminal. Em Python, socket.gethostbyname('exemplo.com') devolve um IPv4. Se o nome não existe, a resposta é NXDOMAIN.

## Na prática

- dig exemplo.com A: pergunta o IPv4.
- CNAME: www.loja.com → loja.com

## Comparações

- A × AAAA: A aponta para IPv4; AAAA, para IPv6.
- CNAME × A: CNAME aponta para outro nome; A aponta para um endereço.
- Resolvedor × autoritativo: o resolvedor busca e guarda em cache; o autoritativo é a fonte oficial do domínio.

## Exemplos resolvidos

### Descreva o caminho da primeira consulta a blog.exemplo.com.br, sem nada em cache.

1. O computador pergunta ao resolvedor configurado.
2. O resolvedor pergunta a um servidor raiz, que responde com os servidores de .br.
3. Os servidores de .br indicam os servidores autoritativos de exemplo.com.br.
4. O autoritativo responde o registro A de blog.exemplo.com.br.
5. O resolvedor guarda em cache pelo TTL e entrega o IP ao computador.

## Prática guiada

Qual tipo de registro faz www.loja.com apontar para loja.com?

- Pista 1: o destino é um nome ou um IP?
- Pista 2: é um nome, ou seja, um apelido.
- Pista 3: qual registro cria apelidos?

**Resposta:** CNAME

## Onde se usa

- Apontar um domínio próprio para um servidor
- Configurar e-mail de um domínio (MX)
- Diagnosticar quando 'o site não abre'

## Erros comuns

- Achar que o DNS hospeda o site; ele só traduz o nome.
- Esperar que uma mudança apareça na hora, ignorando o TTL.
- Confundir A com AAAA.
- Achar que existe um único servidor DNS central.

## Resumo

- DNS traduz nomes em IPs.
- Resolução: cache, resolvedor, raiz, TLD, autoritativo.
- A, AAAA, CNAME, MX, TXT.
- TTL controla o tempo em cache.

## Referências

- RFC 1034 e 1035 (Domain Names)
- MDN Web Docs: What is a domain name?
