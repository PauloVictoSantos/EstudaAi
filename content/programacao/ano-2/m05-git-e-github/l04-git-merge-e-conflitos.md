---
id: prog-2-05-04
titulo: "Git: merge e conflitos"
objetivos:
  - Integrar uma branch na atual com git merge, distinguir merge fast-forward de
    merge com commit, e resolver um conflito editando os marcadores e concluindo
    com add e commit.
habilidades:
  - prog.eng.git
minutos: 25
status: publicado
fonte: docs/curriculo/completo-programacao.json (les_prog_039 v2)
revisado_em: 2026-12-14
---

## Objetivo

- Integrar uma branch na atual com git merge, distinguir merge fast-forward de merge com commit, e resolver um conflito editando os marcadores e concluindo com add e commit.

## Por que isso importa

Duas pessoas trabalham no mesmo projeto: uma corrige um bug numa branch, a outra cria uma tela nova em outra. Em algum momento esse trabalho precisa voltar para a main. Juntar histórias diferentes é o merge; quando as duas mexeram na mesma linha, o Git pede que um humano decida, e isso é o conflito.

## Conhecimentos prévios

- Criar e trocar de branch (git switch / git checkout)
- Fazer commits com git add e git commit
- Ler a saída de git status e git diff

## Explicação

git merge <branch> traz para a branch ATUAL os commits da branch indicada. Por isso a ordem importa: para levar a branch 'login' para a main, primeiro você vai para a main (git switch main) e depois roda git merge login. A branch 'login' continua existindo e não é alterada.

Se a main não recebeu nenhum commit novo desde que 'login' foi criada, o Git só precisa avançar o ponteiro da main até o último commit de 'login'. Isso é o fast-forward: nenhum commit novo é criado, o histórico fica em linha reta.

Se as duas branches receberam commits depois de se separarem, o Git compara três versões: o ancestral comum, a ponta da main e a ponta de 'login'. Ele combina as mudanças e cria um commit de merge, que tem dois pais. A opção --no-ff força esse commit mesmo quando o fast-forward seria possível, para registrar que houve uma integração.

O conflito acontece quando as duas branches alteraram o mesmo trecho de um arquivo de formas diferentes (ou uma apagou um arquivo que a outra editou). O Git não adivinha qual versão vale: ele para o merge, marca o arquivo como 'both modified' no git status e escreve os dois lados no arquivo entre marcadores.

Os marcadores são: <<<<<<< HEAD (início da sua versão, a da branch atual), ======= (separador) e >>>>>>> login (fim da versão que está chegando). Resolver é editar o arquivo até ele ficar com o conteúdo final correto, que pode ser um lado, o outro ou uma combinação, e APAGAR os três marcadores.

Depois de editar, você avisa ao Git que resolveu com git add <arquivo> e conclui com git commit. Se quiser desistir e voltar ao estado de antes do merge, use git merge --abort. Mudanças em linhas diferentes do mesmo arquivo normalmente não geram conflito: o Git junta as duas sozinho.

## Na prática

- git switch main && git merge correcao-bug: integra a correção na main.
- git merge --no-ff feature-x: cria um commit de merge mesmo podendo avançar em linha reta.

## Comparações

- Fast-forward × commit de merge: no fast-forward só o ponteiro anda e não surge commit novo; no merge de três vias surge um commit com dois pais.
- HEAD × branch que chega: nos marcadores, HEAD é a branch em que você está; o nome depois de >>>>>>> é a branch que você está trazendo.
- git merge --abort × resolver: abortar desfaz a tentativa inteira; resolver mantém o merge e exige add + commit.

## Exemplos resolvidos

### Na main, git merge cores gerou conflito em estilo.css. O arquivo mostra: <<<<<<< HEAD / color: blue; / ======= / color: green; / >>>>>>> cores. A equipe decidiu usar verde. Conclua o merge.

1. Leia os lados: entre <<<<<<< HEAD e ======= está a versão da main (blue); entre ======= e >>>>>>> cores está a versão que chega (green).
2. Edite o arquivo deixando só a linha decidida: color: green;
3. Apague as três linhas de marcadores. Confira que não sobrou <<<, === ou >>>.
4. Rode git add estilo.css para marcar como resolvido.
5. Rode git commit para criar o commit de merge. git status deve mostrar a árvore limpa.

## Prática guiada

Você está na branch 'menu' e quer trazer as mudanças da main para ela. Qual comando roda?

- Pista 1: o merge traz commits PARA a branch atual.
- Pista 2: em que branch você está agora? E de onde vêm os commits?
- Pista 3: basta nomear a branch de origem.

**Resposta:** git merge main

## Onde se usa

- Levar uma correção de bug para a branch principal
- Juntar o trabalho de colegas que editaram o mesmo arquivo
- Atualizar sua branch de feature com as novidades da main antes de abrir um pull request

## Erros comuns

- Rodar git merge main estando na feature quando a intenção era levar a feature para a main: a direção fica invertida.
- Deixar os marcadores <<<<<<< e >>>>>>> no arquivo e fazer commit: o código quebra.
- Esquecer o git add depois de editar: o Git continua considerando o arquivo em conflito.
- Achar que o merge apaga a branch de origem: ela continua lá até ser removida com git branch -d.

## Resumo

- git merge X traz X para a branch atual.
- Sem commits novos no destino: fast-forward; com histórias divergentes: commit de merge com dois pais.
- Conflito: mesma região alterada dos dois lados; edite, apague marcadores, git add, git commit (ou git merge --abort).

## Referências

- Documentação oficial: git-scm.com/docs/git-merge
- Pro Git, cap. 3.2 (Branching e Merging)
