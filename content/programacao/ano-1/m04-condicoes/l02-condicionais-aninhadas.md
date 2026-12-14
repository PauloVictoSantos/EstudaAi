---
id: prog-1-04-02
titulo: Condicionais aninhadas
objetivos:
  - Escrever e ler condicionais aninhadas (if dentro de if), comparar com elif e
    operadores lógicos, e simplificar aninhamentos excessivos.
habilidades:
  - prog.py.condicoes
minutos: 25
status: publicado
fonte: docs/curriculo/completo-programacao.json (les_prog_006)
revisado_em: 2026-12-14
---

## Objetivo

- Escrever e ler condicionais aninhadas (if dentro de if), comparar com elif e operadores lógicos, e simplificar aninhamentos excessivos.

## Por que isso importa

Num jogo: se o jogador tem a chave, verifica se a porta está trancada; se estiver, abre. Algumas decisões dependem de outras, formando níveis.

## Conhecimentos prévios

- Condicionais if/else (les_prog_005)

## Explicação

Aninhar = colocar um if dentro do bloco de outro; cada nível aumenta a indentação.

O if interno só é avaliado se o externo for True.

Muitas vezes and substitui aninhamento: if a: if b: … equivale a if a and b: …

elif é melhor que aninhar else: if… para condições exclusivas.

Evite mais de 2–3 níveis: dificulta leitura; use retorno antecipado ou funções.

## Exemplos resolvidos

### Login: se usuário existe, verificar senha.

1. if usuario == 'ana':
2.     if senha == '123': print('Bem-vinda')
3.     else: print('Senha errada')
4. else: print('Usuário não encontrado')

## Prática guiada

Simplifique: if idade >= 18:
    if tem_cnh: print('Pode dirigir')

- junte com and

**Resposta:** if idade >= 18 and tem_cnh: print('Pode dirigir')

## Erros comuns

- Indentar o else no nível errado
- Aninhar demais em vez de usar and/elif

## Resumo

- if dentro de if
- indentação define o nível
- simplifique com and/elif
