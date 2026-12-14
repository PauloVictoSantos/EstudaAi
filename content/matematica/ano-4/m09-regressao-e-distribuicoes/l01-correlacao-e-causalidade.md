---
id: mat-4-09-01
titulo: Correlação e causalidade
objetivos:
  - Interpretar diagramas de dispersão, classificar correlações (positiva,
    negativa, nula; forte ou fraca) e diferenciar correlação de causalidade,
    identificando variáveis de confusão.
habilidades:
  - mat.est.regressao
minutos: 25
status: publicado
fonte: docs/curriculo/completo-matematica.json (les_mat_092 v2)
revisado_em: 2026-12-14
---

## Objetivo

- Interpretar diagramas de dispersão, classificar correlações (positiva, negativa, nula; forte ou fraca) e diferenciar correlação de causalidade, identificando variáveis de confusão.

## Por que isso importa

Notícias dizem que quem toma café vive mais ou que cidades com mais sorveterias têm mais afogamentos. Para não cair em conclusões erradas, é preciso separar duas variáveis que andam juntas de uma que causa a outra.

## Conhecimentos prévios

- Amostragem e inferência básica (les_mat_091)
- Plano cartesiano

## Explicação

Um diagrama de dispersão mostra pares (x, y) como pontos. O formato da nuvem revela a relação entre as variáveis.

Correlação positiva: quando x cresce, y tende a crescer. Negativa: quando x cresce, y tende a diminuir. Nula: sem tendência clara.

Força: pontos próximos de uma reta indicam correlação forte; espalhados, fraca. O coeficiente r vai de −1 a 1; perto de ±1 é forte, perto de 0 é fraca.

Correlação não é causalidade. Duas variáveis podem andar juntas por coincidência ou por causa de uma terceira, a variável de confusão.

Exemplo: venda de sorvete e afogamentos sobem juntos porque ambos aumentam no calor. O calor é a variável de confusão. Para provar causa, usam-se experimentos controlados.

Erros comuns: concluir causa a partir de correlação, achar que r negativo significa relação fraca e ignorar terceiras variáveis. O sinal de r diz o sentido; o tamanho, a força.

## Na prática

- Horas de estudo × nota: positiva
- Preço × procura: negativa

## Comparações

- Positiva × negativa.
- Forte × fraca.
- Correlação × causalidade.

## Exemplos resolvidos

### Cidades com mais bombeiros têm mais incêndios. Bombeiros causam incêndios?

1. Há correlação positiva.
2. Procure uma terceira variável.
3. Cidades maiores têm mais bombeiros.
4. E também mais incêndios.
5. O tamanho da cidade é a variável de confusão.

## Prática guiada

Classifique r = −0,9.

- Pista 1: sinal negativo: relação inversa.
- Pista 2: |r| perto de 1.
- Pista 3: então é forte.

**Resposta:** Negativa forte

## Onde se usa

- Medicina
- Economia
- Jornalismo de dados

## Erros comuns

- Correlação como causa.
- r negativo como fraco.
- Ignorar confusão.
- Ler um ponto isolado.

## Resumo

- Dispersão mostra a relação.
- Sinal: sentido; |r|: força.
- r de −1 a 1.
- Correlação ≠ causalidade.

## Referências

- BNCC, EM13MAT316 (estatística)
