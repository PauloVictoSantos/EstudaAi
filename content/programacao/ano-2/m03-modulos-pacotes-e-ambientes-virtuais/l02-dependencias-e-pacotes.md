---
id: prog-2-03-02
titulo: Dependências e pacotes
objetivos:
  - Criar um ambiente virtual, instalar pacotes com pip, registrar as
    dependências em requirements.txt com versões e reinstalá-las em outra
    máquina.
habilidades:
  - prog.py.modulos
minutos: 25
status: publicado
fonte: docs/curriculo/completo-programacao.json (les_prog_047 v2)
revisado_em: 2026-12-14
---

## Objetivo

- Criar um ambiente virtual, instalar pacotes com pip, registrar as dependências em requirements.txt com versões e reinstalá-las em outra máquina.

## Por que isso importa

Nem tudo precisa ser escrito do zero: há milhares de pacotes prontos para gráficos, planilhas e acesso a sites. Mas cada projeto precisa das versões certas desses pacotes, e o que funciona no seu computador tem de funcionar no do colega. Gerenciar dependências resolve isso.

## Conhecimentos prévios

- Módulos e import (les_prog_046)
- Uso básico do terminal

## Explicação

Uma dependência é um pacote externo que o seu código usa, como requests (acesso à web) ou pandas (tabelas). Os pacotes do Python ficam publicados no PyPI e são instalados com o pip: pip install requests.

Se você instala tudo no Python do sistema, projetos diferentes brigam por versões: um precisa de pandas 1.5, outro de pandas 2.2. O ambiente virtual (venv) é uma pasta com um Python isolado para cada projeto. Cria-se com python -m venv .venv e ativa-se com source .venv/bin/activate (Linux e macOS) ou .venv\Scripts\activate (Windows).

Com o ambiente ativo, pip install instala só nele. pip list mostra o que está instalado; pip uninstall nome remove um pacote.

Para que outra pessoa reproduza o ambiente, registre as dependências num arquivo, por convenção requirements.txt, com uma linha por pacote: requests==2.32.3. pip freeze > requirements.txt gera essa lista a partir do ambiente atual, e pip install -r requirements.txt instala tudo o que ela contém.

Fixar a versão com == garante que todos usem exatamente a mesma. >= aceita versões mais novas, o que traz correções, mas também pode trazer mudanças que quebram o código. Projetos que precisam de reprodutibilidade costumam fixar versões.

A pasta .venv não vai para o Git: ela é grande e específica de cada máquina. Coloque .venv/ no .gitignore e envie só o requirements.txt. Quem clonar cria o próprio ambiente e roda pip install -r requirements.txt.

## Na prática

- python -m venv .venv
- pip install -r requirements.txt

## Comparações

- pip install pacote × pip install -r requirements.txt: o primeiro instala um pacote; o segundo, a lista inteira.
- == × >=: == fixa a versão exata; >= aceita a mínima e as mais novas.
- Python do sistema × venv: o primeiro é compartilhado; o venv é isolado por projeto.

## Exemplos resolvidos

### Você clonou um projeto que tem requirements.txt. Prepare o ambiente para rodá-lo.

1. Crie o ambiente: python -m venv .venv.
2. Ative-o: source .venv/bin/activate (ou .venv\Scripts\activate no Windows).
3. Instale as dependências: pip install -r requirements.txt.
4. Confira com pip list que os pacotes estão lá.
5. Rode o projeto ou os testes (pytest).

## Prática guiada

Gere o arquivo com as dependências instaladas no ambiente atual.

- Pista 1: qual comando do pip lista os pacotes com versões?
- Pista 2: redirecione a saída para um arquivo.
- Pista 3: o nome convencional é requirements.txt.

**Resposta:** pip freeze > requirements.txt

## Onde se usa

- Reproduzir o ambiente de um projeto em outro computador
- Evitar conflitos de versão entre projetos
- Preparar o servidor para rodar a aplicação

## Erros comuns

- Instalar pacotes sem ativar o venv e depois não encontrá-los.
- Enviar a pasta .venv para o Git.
- Esquecer de atualizar o requirements.txt depois de instalar um pacote novo.
- Não fixar versões e ter o código quebrado por uma atualização.

## Resumo

- venv isola os pacotes por projeto.
- pip install instala; pip freeze lista com versões.
- requirements.txt registra; pip install -r reinstala.
- .venv fica fora do Git.

## Referências

- docs.python.org: venv
- pip.pypa.io: User Guide
