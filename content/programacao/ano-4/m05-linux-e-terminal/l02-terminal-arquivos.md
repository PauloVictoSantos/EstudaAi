---
id: prog-4-05-02
titulo: "Terminal: arquivos"
objetivos:
  - Criar, copiar, mover, renomear, visualizar e apagar arquivos e pastas pelo
    terminal (mkdir, touch, cp, mv, rm, cat, less, head, tail), usar curingas
    (*) e redirecionamento (>, >>, |) com segurança.
habilidades:
  - prog.ops.linux
minutos: 25
status: publicado
fonte: docs/curriculo/completo-programacao.json (les_prog_032)
revisado_em: 2026-12-14
---

## Objetivo

- Criar, copiar, mover, renomear, visualizar e apagar arquivos e pastas pelo terminal (mkdir, touch, cp, mv, rm, cat, less, head, tail), usar curingas (*) e redirecionamento (>, >>, |) com segurança.

## Por que isso importa

Organizar um projeto, copiar arquivos de configuração, ver o fim de um log de erro: tudo isso é mais rápido no terminal — mas exige cuidado, porque o rm não tem lixeira.

## Conhecimentos prévios

- Terminal: navegação (les_prog_031)

## Explicação

mkdir pasta cria pasta (-p cria intermediárias); touch arq.txt cria arquivo vazio.

cp origem destino copia (-r para pastas); mv origem destino move ou renomeia.

rm arquivo apaga (sem lixeira!); rm -r pasta apaga pasta e conteúdo — use com muito cuidado.

cat mostra conteúdo; less pagina; head/tail mostram início/fim (tail -f acompanha um log).

Curinga: *.py = todos os .py. Redirecionar: > sobrescreve, >> acrescenta; | passa a saída para outro comando (ls | grep py).

## Exemplos resolvidos

### Criar projeto com pasta src e arquivo main.py.

1. mkdir -p projeto/src
2. touch projeto/src/main.py
3. ls projeto/src → main.py

## Prática guiada

Renomeie notas.txt para notas_2026.txt.

- mv renomeia

**Resposta:** mv notas.txt notas_2026.txt

## Erros comuns

- rm -r no lugar errado
- Usar > e apagar o conteúdo anterior sem querer

## Resumo

- mkdir, touch, cp, mv, rm
- cat, less, head, tail
- *, >, >>, |
