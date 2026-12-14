---
id: prog-4-04-02
titulo: "Segurança básica: segredos"
objetivos:
  - Guardar segredos (senhas, chaves de API, tokens) fora do código usando
    variáveis de ambiente e arquivo .env ignorado pelo Git, e reagir
    corretamente a um vazamento revogando e rotacionando a chave.
habilidades:
  - prog.seg.owasp
minutos: 25
status: publicado
fonte: docs/curriculo/completo-programacao.json (les_prog_055 v2)
revisado_em: 2026-12-14
---

## Objetivo

- Guardar segredos (senhas, chaves de API, tokens) fora do código usando variáveis de ambiente e arquivo .env ignorado pelo Git, e reagir corretamente a um vazamento revogando e rotacionando a chave.

## Por que isso importa

Uma chave de API colada no código parece inofensiva até o repositório ficar público. Robôs varrem o GitHub o tempo todo atrás de chaves e, em minutos, podem gastar o crédito da sua conta de nuvem. Segredos precisam ficar fora do código.

## Conhecimentos prévios

- Git e .gitignore (les_prog_036 a 040)
- Autenticação com tokens (les_prog_054)

## Explicação

Segredo é qualquer dado que dá acesso a algo: senha do banco, chave de API, token, chave privada. Quem tem o segredo age como você. Por isso ele não deve aparecer no código-fonte, em prints, em logs nem em mensagens de commit.

A forma comum é ler o segredo de uma variável de ambiente: em Python, os.environ['API_KEY'] (que dá erro se faltar) ou os.getenv('API_KEY') (que devolve None). O valor é definido fora do código: no terminal, no painel do serviço de hospedagem ou num arquivo .env.

O arquivo .env guarda linhas como API_KEY=abc123 e é carregado por bibliotecas como python-dotenv. Ele entra no .gitignore. No repositório vai um .env.example com os nomes das variáveis e valores falsos, para que outras pessoas saibam o que configurar.

Se um segredo foi commitado, apagá-lo num novo commit não basta: ele continua no histórico e em clones e forks. A ação correta é revogar a chave no serviço e gerar uma nova (rotação) imediatamente. Limpar o histórico é um passo extra, não substitui a revogação.

Menor privilégio: cada chave deve ter só as permissões necessárias. Uma chave que apenas lê dados causa menos estrago se vazar do que uma chave de administrador. Também ajuda usar chaves diferentes para desenvolvimento e produção.

Variáveis com prefixo público em front-ends (como as embutidas no JavaScript do navegador) são visíveis a qualquer visitante. Segredos de verdade ficam só no servidor.

## Na prática

- os.environ['DB_PASSWORD']
- .env no .gitignore e .env.example no repositório

## Comparações

- .env × .env.example: o primeiro tem valores reais e fica fora do Git; o segundo tem nomes e valores falsos e vai para o Git.
- os.environ[] × os.getenv(): o primeiro falha se faltar; o segundo devolve None.
- Apagar do código × revogar: apagar não invalida a chave; revogar sim.

## Exemplos resolvidos

### Você percebe que a chave da API de pagamentos foi para um commit já enviado ao GitHub. O que fazer?

1. Revogue a chave no painel do serviço de pagamentos imediatamente.
2. Gere uma nova chave com as permissões mínimas.
3. Coloque a nova chave no .env (fora do Git) e no painel de produção.
4. Altere o código para ler a chave de os.environ.
5. Confira que .env está no .gitignore; opcionalmente, limpe o histórico.

## Prática guiada

Leia a variável SECRET_KEY do ambiente em Python, falhando se não existir.

- Pista 1: o módulo é os.
- Pista 2: o dicionário de variáveis é environ.
- Pista 3: use colchetes para falhar se faltar.

**Resposta:** os.environ['SECRET_KEY']

## Onde se usa

- Configurar a senha do banco em produção
- Compartilhar um projeto sem expor chaves
- Responder a um vazamento

## Erros comuns

- Colar a chave no código 'só para testar'.
- Commitar o .env.
- Achar que apagar o arquivo resolve um vazamento.
- Usar a mesma chave de administrador em todo lugar.

## Resumo

- Segredos fora do código: variáveis de ambiente.
- .env no .gitignore; .env.example no Git.
- Vazou: revogue e gere outra.
- Menor privilégio e chaves separadas por ambiente.

## Referências

- OWASP Secrets Management Cheat Sheet
- The Twelve-Factor App: III. Config
