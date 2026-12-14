---
id: prog-4-01-01
titulo: Nomes, comentários e legibilidade
objetivos:
  - "Escrever código legível em Python: escolher nomes descritivos (snake_case),
    usar constantes em MAIÚSCULAS, comentar o 'porquê' (não o óbvio), escrever
    docstrings e seguir convenções básicas da PEP 8."
habilidades:
  - prog.eng.codigo-limpo
minutos: 25
status: publicado
fonte: docs/curriculo/completo-programacao.json (les_prog_017)
revisado_em: 2026-12-14
---

## Objetivo

- Escrever código legível em Python: escolher nomes descritivos (snake_case), usar constantes em MAIÚSCULAS, comentar o 'porquê' (não o óbvio), escrever docstrings e seguir convenções básicas da PEP 8.

## Por que isso importa

Código é lido muito mais vezes do que escrito — por colegas e por você mesmo daqui a um mês. Nomes claros e comentários úteis economizam horas.

## Conhecimentos prévios

- Depuração (les_prog_015–016)
- Funções (les_prog_010)

## Explicação

Nomes descritivos: media_turma em vez de m; funções com verbos: calcular_media().

Convenções PEP 8: snake_case para variáveis e funções; MAIÚSCULAS para constantes (NOTA_MINIMA = 6); 4 espaços de indentação; linhas curtas.

Comentários explicam o PORQUÊ (regra de negócio, decisão), não repetem o código (x += 1 # soma 1 é inútil).

Docstring: texto entre aspas triplas logo após o def, descrevendo o que a função faz, parâmetros e retorno.

Evite números mágicos: troque if nota >= 6 por if nota >= NOTA_MINIMA.

## Exemplos resolvidos

### Melhore: def f(a, b): return a*b/2

1. nome: area_triangulo
2. parâmetros: base, altura
3. docstring: """Calcula a área de um triângulo."""
4. def area_triangulo(base, altura): return base * altura / 2

## Prática guiada

Remova o número mágico: if idade >= 18:

- constante em maiúsculas

**Resposta:** IDADE_MINIMA = 18
if idade >= IDADE_MINIMA:

## Erros comuns

- Comentários que repetem o código
- Nomes de uma letra fora de laços curtos

## Resumo

- nomes descritivos, snake_case
- constantes MAIÚSCULAS
- comentar o porquê; docstrings
