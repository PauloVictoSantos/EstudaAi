---
id: qui-5-02-04
titulo: "Analítica: erro e validação"
objetivos:
  - Distinguir exatidão de precisão e erros sistemáticos de aleatórios, calcular
    média, desvio-padrão e desvio relativo, aplicar algarismos significativos,
    usar o teste Q para rejeitar valores, construir e interpretar curvas de
    calibração e reconhecer parâmetros de validação de métodos.
habilidades:
  - qui.av.analitica
minutos: 25
status: publicado
fonte: docs/curriculo/completo-qui.json (les_qui_096 v2)
revisado_em: 2026-12-14
---

## Objetivo

- Distinguir exatidão de precisão e erros sistemáticos de aleatórios, calcular média, desvio-padrão e desvio relativo, aplicar algarismos significativos, usar o teste Q para rejeitar valores, construir e interpretar curvas de calibração e reconhecer parâmetros de validação de métodos.

## Por que isso importa

Um laudo diz que a água tem 9 μg/L de chumbo, abaixo do limite de 10. Mas qual é a incerteza dessa medida? A química analítica responde quanto se pode confiar em um número.

## Conhecimentos prévios

- Soluções e tampões em laboratório (les_qui_080)
- Estatística descritiva

## Explicação

Exatidão é a proximidade do valor verdadeiro; precisão é a concordância entre medidas repetidas.

Erro sistemático desloca todas as medidas no mesmo sentido (instrumento descalibrado) e afeta a exatidão.

Erro aleatório espalha as medidas em torno da média e afeta a precisão.

Média: soma dos valores dividida pelo número de medidas.

Desvio-padrão mede a dispersão; desvio-padrão relativo (DPR) = s/média × 100%.

Algarismos significativos expressam a confiabilidade: 2,50 g tem três; na multiplicação, o resultado segue o fator com menos significativos.

Teste Q: Q = |suspeito − vizinho| / amplitude; se Q calculado > Q tabelado, o valor pode ser rejeitado.

Curva de calibração: padrões de concentração conhecida geram uma reta sinal × concentração usada para medir amostras.

O coeficiente de determinação R² próximo de 1 indica boa linearidade.

Limite de detecção é a menor concentração distinguível do branco; limite de quantificação é a menor medida com precisão aceitável.

Validar um método significa demonstrar com dados que ele é adequado ao uso, avaliando seletividade, linearidade, exatidão, precisão, limites e robustez, exigência de órgãos como Anvisa e Inmetro para laboratórios acreditados.

## Na prática

- alvo e dardos
- laudo de água
- curva de calibração
- balança descalibrada

## Comparações

- Exatidão × precisão.
- Sistemático × aleatório.
- LD × LQ.

## Exemplos resolvidos

### Medidas: 10,1; 10,3; 10,2 mg. Qual a média?

1. Somar: 30,6.
2. n = 3.
3. 30,6/3.
4. = 10,2.
5. Média 10,2 mg.

## Prática guiada

Quantos algarismos significativos tem 0,00450?

- Pista 1: zeros à esquerda não contam.
- Pista 2: 4 e 5 contam.
- Pista 3: zero final após vírgula conta.

**Resposta:** 3

## Onde se usa

- Controle de qualidade
- Laudos ambientais
- Indústria farmacêutica

## Erros comuns

- Confundir exatidão e precisão.
- Contar zeros à esquerda.
- Descartar valor sem teste.
- Extrapolar além da curva.

## Resumo

- Exato: perto do real.
- Preciso: repetível.
- DPR = s/média.
- R² ≈ 1.

## Referências

- Harris, D. Análise Química Quantitativa
- Skoog, D. Fundamentos de Química Analítica
