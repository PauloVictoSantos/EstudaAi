---
id: mat-4-05-01
titulo: Números complexos
objetivos:
  - Operar números complexos na forma algébrica (soma, produto, conjugado,
    divisão), calcular potências de i, módulo e representar no plano de
    Argand-Gauss.
habilidades:
  - mat.cpx.operacoes
minutos: 25
status: publicado
fonte: docs/curriculo/completo-matematica.json (les_mat_090 v2)
revisado_em: 2026-12-14
---

## Objetivo

- Operar números complexos na forma algébrica (soma, produto, conjugado, divisão), calcular potências de i, módulo e representar no plano de Argand-Gauss.

## Por que isso importa

A equação x² + 1 = 0 não tem solução real. Os números complexos resolvem isso e hoje são usados em engenharia elétrica, processamento de sinais e na física de ondas.

## Conhecimentos prévios

- Polinômios (les_mat_089)
- Equações do 2º grau

## Explicação

A unidade imaginária i satisfaz i² = −1. Um complexo na forma algébrica é z = a + bi, com parte real a e parte imaginária b.

Soma: somam-se partes reais e imaginárias separadamente. Produto: aplica-se a distributiva e troca-se i² por −1.

O conjugado de z = a + bi é a − bi. Para dividir, multiplica-se numerador e denominador pelo conjugado do denominador.

Potências de i se repetem de 4 em 4: i⁰ = 1, i¹ = i, i² = −1, i³ = −i. Para iⁿ, use o resto de n por 4.

No plano de Argand-Gauss, z = a + bi é o ponto (a, b). O módulo |z| = √(a² + b²) é a distância à origem.

Erros comuns: esquecer que i² = −1 no produto, trocar o sinal da parte real no conjugado e calcular o módulo sem a raiz quadrada. Revise cada passo trocando i² por −1 com cuidado.

## Na prática

- (2 + 3i) + (1 − i) = 3 + 2i
- |3 + 4i| = 5

## Comparações

- Parte real × parte imaginária.
- z × conjugado.
- Módulo × parte real.

## Exemplos resolvidos

### Calcule (2 + i)(3 − i).

1. Distributiva: 6 − 2i + 3i − i².
2. Junte: 6 + i − i².
3. i² = −1, então −i² = 1.
4. 6 + 1 + i.
5. Resultado: 7 + i.

## Prática guiada

Calcule i¹⁰.

- Pista 1: 10 ÷ 4 deixa resto 2.
- Pista 2: i¹⁰ = i².
- Pista 3: i² = −1.

**Resposta:** −1

## Onde se usa

- Circuitos de corrente alternada
- Sinais e áudio
- Fractais

## Erros comuns

- Esquecer i² = −1.
- Conjugar a parte real.
- Módulo sem raiz.
- Ciclo de i errado.

## Resumo

- i² = −1.
- z = a + bi.
- Conjugado: a − bi.
- |z| = √(a² + b²).

## Referências

- Currículo do Ensino Médio, números complexos
