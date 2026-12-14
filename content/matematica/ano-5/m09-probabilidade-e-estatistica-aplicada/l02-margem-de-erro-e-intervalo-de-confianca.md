---
id: mat-5-09-02
titulo: Margem de erro e intervalo de confiança
objetivos:
  - Construir e interpretar intervalos de confiança para média e proporção com
    IC = estimativa ± z·(erro padrão), entendendo o efeito do tamanho da amostra
    e do nível de confiança.
habilidades:
  - mat.est.inferencia
minutos: 25
status: publicado
fonte: docs/curriculo/completo-matematica.json (les_mat_093 v2)
revisado_em: 2026-12-14
---

## Objetivo

- Construir e interpretar intervalos de confiança para média e proporção com IC = estimativa ± z·(erro padrão), entendendo o efeito do tamanho da amostra e do nível de confiança.

## Por que isso importa

Uma fábrica mede o peso de 100 pacotes de arroz e quer garantir, com segurança, que o peso médio de toda a produção está perto de 1 kg. O intervalo de confiança traduz essa segurança em números.

## Conhecimentos prévios

- Amostragem e inferência básica (les_mat_091)
- Desvio padrão e raiz quadrada

## Explicação

Um intervalo de confiança (IC) é uma faixa de valores que provavelmente contém o parâmetro da população. Forma geral: IC = estimativa ± z · EP.

Para a média: EP = s ÷ √n, em que s é o desvio padrão da amostra e n o tamanho. Para a proporção: EP = √(p(1 − p) ÷ n).

O valor z depende do nível de confiança: cerca de 1,64 para 90%, 1,96 para 95% e 2,58 para 99%. A margem de erro é z · EP.

Aumentar n diminui o EP e estreita o intervalo. Para cortar a margem pela metade, é preciso quadruplicar a amostra, porque n está dentro da raiz.

Aumentar o nível de confiança aumenta z e alarga o intervalo: mais segurança custa menos precisão.

Erros comuns: esquecer a raiz de n, achar que 95% de confiança significa 95% dos dados dentro do intervalo e usar z de 99% para 95%. O nível descreve o método, não os dados individuais.

## Na prática

- Média 50, margem 2: IC de 48 a 52
- p = 0,5 e n = 100: EP = 0,05

## Comparações

- Margem × erro padrão.
- 90% × 99% de confiança.
- n pequeno × n grande.

## Exemplos resolvidos

### Amostra de 100 pacotes com média 1 000 g e s = 20 g. Monte o IC de 95% (z ≈ 2).

1. EP = 20 ÷ √100.
2. EP = 20 ÷ 10 = 2.
3. Margem = 2 · 2 = 4.
4. 1 000 − 4 = 996.
5. IC: de 996 g a 1 004 g.

## Prática guiada

Com s = 30 e n = 900, qual o EP da média?

- Pista 1: √900 = 30.
- Pista 2: EP = s ÷ √n.
- Pista 3: 30 ÷ 30.

**Resposta:** 1

## Onde se usa

- Pesquisas eleitorais
- Controle de qualidade
- Ensaios médicos

## Erros comuns

- Esquecer a raiz de n.
- Ler 95% como dados.
- z trocado.
- Margem para um lado só.

## Resumo

- IC = estimativa ± z · EP.
- EP média = s/√n.
- n maior: IC menor.
- Confiança maior: IC maior.

## Referências

- BNCC, EM13MAT406 (inferência)
