---
id: mat-5-09-01
titulo: Amostragem e inferência básica
objetivos:
  - Distinguir população e amostra, reconhecer tipos de amostragem e vieses,
    estimar proporções da população a partir de amostras e interpretar margem de
    erro.
habilidades:
  - mat.est.inferencia
minutos: 25
status: publicado
fonte: docs/curriculo/completo-matematica.json (les_mat_091 v2)
revisado_em: 2026-12-14
---

## Objetivo

- Distinguir população e amostra, reconhecer tipos de amostragem e vieses, estimar proporções da população a partir de amostras e interpretar margem de erro.

## Por que isso importa

Antes de uma eleição, institutos entrevistam cerca de duas mil pessoas e estimam a intenção de voto de milhões. Isso só funciona se a amostra for bem escolhida e se soubermos ler a margem de erro.

## Conhecimentos prévios

- Números complexos (les_mat_090)
- Porcentagem e médias

## Explicação

População é o conjunto inteiro que se quer estudar; amostra é a parte dela que de fato é observada. Censo é quando se observa toda a população.

Amostragem aleatória simples: todos têm a mesma chance de ser sorteados. Sistemática: escolhe-se de k em k. Estratificada: divide-se a população em grupos e sorteia-se em cada um, na proporção do grupo.

Viés é um erro sistemático na escolha. Exemplos: perguntar só a quem passa num shopping ou só a voluntários de uma enquete online.

Estimativa de proporção: se 30 de 200 entrevistados preferem algo, estima-se 15% na população. Para uma população de 10 000, isso dá cerca de 1 500 pessoas.

Margem de erro: 40% com margem de 3 pontos significa que o valor real deve estar entre 37% e 43%, com certo nível de confiança. Amostras maiores reduzem a margem.

Erros comuns: achar que amostra grande corrige viés, somar a margem só para um lado e confundir população com amostra. Uma amostra enviesada continua enviesada, mesmo com milhares de respostas.

## Na prática

- Pesquisa eleitoral com 2 000 eleitores
- Controle de qualidade por lote

## Comparações

- População × amostra.
- Censo × amostragem.
- Aleatória × estratificada.

## Exemplos resolvidos

### Numa amostra de 400 alunos, 120 usam ônibus. Estime quantos dos 5 000 alunos da rede usam ônibus.

1. Proporção na amostra: 120 ÷ 400.
2. 120 ÷ 400 = 0,3.
3. Ou seja, 30%.
4. 30% de 5 000.
5. Cerca de 1 500 alunos.

## Prática guiada

Um candidato tem 45% com margem de 2 pontos. Qual o intervalo?

- Pista 1: subtraia a margem: 43.
- Pista 2: some a margem: 47.
- Pista 3: escreva o intervalo.

**Resposta:** De 43% a 47%

## Onde se usa

- Pesquisas eleitorais
- Controle de qualidade
- Saúde pública

## Erros comuns

- Achar que tamanho corrige viés.
- Margem para um lado só.
- Confundir população e amostra.
- Generalizar de amostra pequena.

## Resumo

- Amostra representa a população.
- Aleatoriedade evita viés.
- Proporção da amostra estima a população.
- Margem dá um intervalo.

## Referências

- BNCC, EM13MAT406 (pesquisa amostral)
