---
id: prog-3-07-07
titulo: "APIs: validação de entrada"
objetivos:
  - Validar no servidor os dados recebidos por uma API (presença, tipo, formato,
    limites e regras de negócio), rejeitando entradas inválidas com 422 e
    mensagens por campo, inclusive usando um modelo pydantic.
habilidades:
  - prog.web.rest
minutos: 25
status: publicado
fonte: docs/curriculo/completo-programacao.json (les_prog_057 v2)
revisado_em: 2026-12-14
---

## Objetivo

- Validar no servidor os dados recebidos por uma API (presença, tipo, formato, limites e regras de negócio), rejeitando entradas inválidas com 422 e mensagens por campo, inclusive usando um modelo pydantic.

## Por que isso importa

Uma API recebe dados de qualquer lugar: do seu app, de scripts, de curiosos e de atacantes. Uma idade de -5, um e-mail sem @ ou um texto com um milhão de caracteres não podem chegar ao banco de dados. Validar a entrada é a primeira linha de defesa.

## Conhecimentos prévios

- Desenho de APIs REST (les_prog_056)
- Status 400 e 422 (les_prog_052)
- Exceções em Python

## Explicação

Nunca confie no cliente. A validação no formulário do navegador melhora a experiência, mas qualquer pessoa pode enviar uma requisição direto com curl, sem passar pelo formulário. A validação que protege é a do servidor.

Verifique em camadas: presença (campos obrigatórios), tipo (número, texto, booleano), formato (e-mail, data ISO, CEP), limites (idade entre 0 e 130, nome com até 100 caracteres, lista com até 50 itens) e regras de negócio (data de fim depois da de início, estoque suficiente).

Prefira listas do que é permitido (allowlist) a listas do que é proibido: aceite só os valores 'ativo', 'inativo' e 'pendente' em vez de tentar barrar todos os valores ruins. Campos desconhecidos também podem ser rejeitados ou ignorados de propósito.

Em Python, o pydantic declara o formato esperado como uma classe: class Aluno(BaseModel): nome: str = Field(min_length=1, max_length=100); idade: int = Field(ge=0, le=130). Aluno(**dados) valida e converte; se falhar, levanta ValidationError com a lista de campos e motivos. Frameworks como FastAPI fazem isso automaticamente e respondem 422.

Responda com 422 (ou 400) e diga quais campos falharam e por quê, para que o cliente consiga corrigir. Valide o mais cedo possível, antes de qualquer gravação, para não deixar dados pela metade.

Validar não substitui outras proteções: consultas ao banco devem usar parâmetros (nunca concatenar texto do usuário em SQL), e textos exibidos em páginas devem ser escapados.

## Na prática

- idade: int = Field(ge=0, le=130)
- status: Literal['ativo', 'inativo']

## Comparações

- Validação no cliente × no servidor: a primeira ajuda o usuário; a segunda protege o sistema.
- Allowlist × denylist: aceitar o conhecido × barrar o conhecido ruim.
- Tipo × regra de negócio: 'é número?' × 'o estoque é suficiente?'.

## Exemplos resolvidos

### Valide o cadastro {"nome": "", "idade": "vinte"}.

1. Presença: nome existe, mas está vazio; com min_length=1, falha.
2. Tipo: idade deveria ser inteiro; 'vinte' não converte, falha.
3. Junte os erros por campo: nome (mínimo 1 caractere), idade (deve ser inteiro).
4. Responda 422 com a lista de erros.
5. Nada é gravado no banco.

## Prática guiada

Declare no pydantic um campo nota inteiro entre 0 e 10.

- Pista 1: o tipo é int.
- Pista 2: use Field.
- Pista 3: ge é 'maior ou igual'; le é 'menor ou igual'.

**Resposta:** nota: int = Field(ge=0, le=10)

## Onde se usa

- Cadastros e formulários
- APIs públicas
- Importação de planilhas

## Erros comuns

- Validar só no front-end.
- Aceitar qualquer tamanho de texto ou lista.
- Devolver só 'dados inválidos', sem dizer o campo.
- Gravar parte dos dados antes de validar tudo.

## Resumo

- Valide no servidor, sempre.
- Presença, tipo, formato, limites, regra de negócio.
- Prefira allowlist.
- 422 com erros por campo; pydantic ajuda.

## Referências

- OWASP Input Validation Cheat Sheet
- docs.pydantic.dev
