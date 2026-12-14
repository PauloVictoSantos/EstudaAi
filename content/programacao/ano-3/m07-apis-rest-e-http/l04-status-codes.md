---
id: prog-3-07-04
titulo: Status codes
objetivos:
  - Escolher e interpretar códigos de status HTTP específicos (204, 301, 302,
    304, 409, 422, 429, 502, 503), justificando a escolha pela situação e
    decidindo a reação do cliente.
habilidades:
  - prog.web.rest
minutos: 25
status: publicado
fonte: docs/curriculo/completo-programacao.json (les_prog_052 v2)
revisado_em: 2026-12-14
---

## Objetivo

- Escolher e interpretar códigos de status HTTP específicos (204, 301, 302, 304, 409, 422, 429, 502, 503), justificando a escolha pela situação e decidindo a reação do cliente.

## Por que isso importa

Saber que 4xx é 'erro do cliente' já ajuda, mas um app de verdade precisa reagir diferente a cada código: tentar de novo mais tarde, mostrar uma mensagem de validação, seguir um redirecionamento ou usar a cópia do cache.

## Conhecimentos prévios

- Faixas 2xx a 5xx e códigos 200, 201, 400, 401, 403, 404, 500 (les_prog_050)
- Métodos HTTP (les_prog_051)

## Explicação

204 No Content indica sucesso sem corpo: comum em DELETE ou em PUT que não devolve o recurso. O cliente não deve tentar ler JSON da resposta.

301 Moved Permanently diz que o recurso mudou de endereço para sempre; navegadores e buscadores atualizam o link. 302 Found é um redirecionamento temporário: o endereço original continua valendo. Ambos trazem o novo endereço no cabeçalho Location. 307 e 308 são versões que garantem que o método não muda.

304 Not Modified responde a um GET condicional: o cliente envia If-None-Match (com um ETag) ou If-Modified-Since, e o servidor diz que nada mudou. O cliente usa a cópia que tem em cache, economizando banda.

409 Conflict indica que o pedido conflita com o estado atual, como cadastrar um e-mail já usado ou editar uma versão desatualizada. 422 Unprocessable Content indica que o formato está certo (JSON válido), mas os dados não passam na validação, como uma idade negativa. 400 fica para pedidos malformados.

429 Too Many Requests indica que o cliente passou do limite de requisições; o cabeçalho Retry-After diz quanto esperar. O cliente deve aguardar e tentar de novo, de preferência com espera crescente.

502 Bad Gateway significa que um servidor intermediário (proxy, gateway) recebeu uma resposta inválida do servidor de trás. 503 Service Unavailable significa que o serviço está temporariamente fora, por sobrecarga ou manutenção, também podendo trazer Retry-After. 504 Gateway Timeout é quando o intermediário esperou demais.

## Na prática

- DELETE /fotos/3 → 204 No Content
- POST /usuarios com e-mail repetido → 409 Conflict

## Comparações

- 301 × 302: permanente × temporário.
- 400 × 422: malformado × válido mas reprovado na regra.
- 502 × 503: resposta ruim do servidor de trás × serviço indisponível no momento.

## Exemplos resolvidos

### Um cadastro chega com JSON válido, mas com idade = -3. Qual status devolver e por quê?

1. O JSON é válido, então não é um pedido malformado (400).
2. Não há conflito com dados existentes (409).
3. Os dados não passam numa regra de validação.
4. O código adequado é 422 Unprocessable Content.
5. O corpo deve dizer qual campo falhou: {"erro": "idade deve ser >= 0"}.

## Prática guiada

Uma API responde 429 com Retry-After: 30. O que o cliente deve fazer?

- Pista 1: 429 é excesso de requisições.
- Pista 2: o cabeçalho diz um tempo em segundos.
- Pista 3: respeite esse tempo antes de tentar de novo.

**Resposta:** Esperar 30 segundos e então repetir a requisição.

## Onde se usa

- Mostrar mensagens de erro úteis em formulários
- Implementar novas tentativas automáticas com espera
- Reduzir tráfego com cache HTTP

## Erros comuns

- Devolver 200 com {"erro": ...} no corpo, escondendo a falha.
- Usar 301 numa mudança temporária e ficar preso no cache dos navegadores.
- Tentar ler JSON de uma resposta 204.
- Repetir imediatamente após 429 ou 503, piorando a sobrecarga.

## Resumo

- 204 sucesso sem corpo; 304 use o cache.
- 301 permanente; 302 temporário; ver Location.
- 409 conflito; 422 validação; 429 limite.
- 502 resposta ruim de trás; 503 indisponível.

## Referências

- RFC 9110, seção 15 (Status Codes)
- MDN Web Docs: HTTP response status codes
