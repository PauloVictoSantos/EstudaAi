---
id: prog-2-05-05
titulo: "Git: repositório remoto"
objetivos:
  - Clonar um repositório remoto, enviar commits com git push, trazer mudanças
    com git fetch e git pull, e explicar o papel de origin e da branch de
    rastreamento.
habilidades:
  - prog.eng.git
minutos: 25
status: publicado
fonte: docs/curriculo/completo-programacao.json (les_prog_040 v2)
revisado_em: 2026-12-14
---

## Objetivo

- Clonar um repositório remoto, enviar commits com git push, trazer mudanças com git fetch e git pull, e explicar o papel de origin e da branch de rastreamento.

## Por que isso importa

Até aqui o repositório estava só no seu computador. Para trabalhar em equipe, ou só para ter um backup, existe uma cópia em um servidor como GitHub ou GitLab. O Git sincroniza as duas cópias com poucos comandos.

## Conhecimentos prévios

- Fazer commits locais
- Criar branches e fazer merge (les_prog_039)

## Explicação

Um repositório remoto é outra cópia completa do mesmo projeto, guardada em outro lugar (normalmente um servidor). Seu repositório local guarda os endereços dos remotos com um apelido. Quando você clona, o apelido criado automaticamente é origin. git remote -v lista os remotos e seus endereços.

git clone <url> baixa o repositório inteiro, com todo o histórico, cria a pasta, configura o remoto origin e faz o checkout da branch principal. É o comando para começar a trabalhar num projeto que já existe no servidor.

git push origin main envia para o remoto os commits da sua branch main que ele ainda não tem. Só commits viajam: mudanças não commitadas ficam no seu computador. Na primeira vez numa branch nova, git push -u origin nome liga a branch local à remota (upstream); depois basta git push.

Para receber o trabalho dos outros há dois comandos. git fetch baixa os commits novos do remoto e atualiza as branches de rastreamento, como origin/main, sem mexer nos seus arquivos nem na sua main. git pull faz o fetch e em seguida integra origin/main na sua branch atual (por merge, ou por rebase se configurado).

origin/main é a lembrança local de onde a main do servidor estava na última vez que você conversou com ele. Ela só muda com fetch, pull ou push. Por isso git status pode dizer 'Your branch is behind origin/main by 2 commits': ele compara sua main com essa lembrança.

Se alguém enviou commits que você não tem, seu push é rejeitado ('rejected, fetch first' ou 'non-fast-forward'). O remoto não aceita perder commits. A solução é git pull, resolver eventuais conflitos e então git push. Forçar com --force sobrescreve o trabalho alheio e não deve ser o reflexo.

## Na prática

- git clone https://github.com/usuario/site.git: cria a pasta site com o projeto.
- git push -u origin cadastro: publica a branch cadastro e liga as duas.

## Comparações

- git fetch × git pull: fetch só baixa e atualiza origin/main; pull baixa e integra na sua branch.
- main × origin/main: main é sua branch; origin/main é o registro local da branch do servidor.
- git clone × git pull: clone cria o repositório local do zero; pull atualiza um que já existe.

## Exemplos resolvidos

### Você fez um commit na main e o git push foi rejeitado com 'fetch first'. Resolva.

1. Entenda a mensagem: o remoto tem commits que sua main não tem.
2. Rode git pull para trazer e integrar esses commits na sua main.
3. Se houver conflito, resolva como na lição anterior (editar, git add, git commit).
4. Rode git push de novo: agora sua main contém tudo que o remoto tem e mais o seu commit, então o envio é aceito.

## Prática guiada

Você criou a branch perfil e quer publicá-la pela primeira vez já ligando ao remoto. Qual comando?

- Pista 1: o comando de enviar é push.
- Pista 2: diga para qual remoto e qual branch.
- Pista 3: há uma opção que liga a branch local à remota na primeira vez.

**Resposta:** git push -u origin perfil

## Onde se usa

- Publicar um projeto no GitHub como portfólio
- Trabalhar em equipe no mesmo código
- Ter backup do histórico fora do seu computador

## Erros comuns

- Achar que git push envia arquivos alterados sem commit.
- Achar que git fetch atualiza os arquivos da pasta.
- Usar git push --force para 'resolver' uma rejeição e apagar commits de colegas.
- Pensar que origin/main se atualiza sozinha em tempo real.

## Resumo

- clone copia o remoto e cria origin.
- push envia commits; pull = fetch + integrar.
- origin/main é a última foto local da main remota.
- Push rejeitado: pull, resolver, push.

## Referências

- Pro Git, cap. 2.5 (Trabalhando com remotos)
- git-scm.com/docs/git-push
