---
id: prog-1-05-01
titulo: Laço while
objetivos:
  - Usar o laço while em Python para repetir instruções enquanto uma condição
    for verdadeira, controlando contadores, acumuladores, break e evitando laços
    infinitos.
habilidades:
  - prog.py.lacos
minutos: 25
status: publicado
fonte: docs/curriculo/completo-programacao.json (les_prog_007)
revisado_em: 2026-12-14
---

## Objetivo

- Usar o laço while em Python para repetir instruções enquanto uma condição for verdadeira, controlando contadores, acumuladores, break e evitando laços infinitos.

## Por que isso importa

'Enquanto a senha estiver errada, peça de novo.' Repetir até algo acontecer é tarefa do while.

## Conhecimentos prévios

- Condicionais (les_prog_005–006)

## Explicação

while condição: repete o bloco enquanto a condição for True; testa antes de cada volta.

Contador: i = 0; while i < 5: …; i += 1 (sem o incremento → laço infinito).

Acumulador: soma = 0; soma += valor a cada volta.

break sai do laço imediatamente; continue pula para a próxima volta.

Use while quando não se sabe quantas repetições serão necessárias (ex.: validar entrada).

## Exemplos resolvidos

### Mostrar de 1 a 5.

1. i = 1
2. while i <= 5:
3.     print(i)
4.     i += 1

## Prática guiada

Some números digitados até o usuário digitar 0.

- soma = 0; n = int(input())
- while n != 0: soma += n; n = int(input())

**Resposta:** Mostra soma ao final.

## Erros comuns

- Esquecer de atualizar o contador (laço infinito)
- Condição que nunca é verdadeira (laço não executa)

## Resumo

- while repete enquanto True
- contador e acumulador
- break / continue; cuidado com laço infinito
