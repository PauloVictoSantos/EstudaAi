---
id: qui-4-02-04
titulo: Cinética formal
objetivos:
  - Escrever leis de velocidade, determinar ordens de reação pelo método das
    velocidades iniciais, deduzir as unidades de k, calcular meia-vida de
    primeira ordem, aplicar a equação de Arrhenius qualitativamente e relacionar
    a lei de velocidade à etapa lenta de um mecanismo.
habilidades:
  - qui.fq.termocinetica
minutos: 25
status: rejeitado
fonte: docs/curriculo/completo-qui.json (les_qui_088 v2)
revisado_em: null
---

## Objetivo

- Escrever leis de velocidade, determinar ordens de reação pelo método das velocidades iniciais, deduzir as unidades de k, calcular meia-vida de primeira ordem, aplicar a equação de Arrhenius qualitativamente e relacionar a lei de velocidade à etapa lenta de um mecanismo.

## Por que isso importa

Na indústria farmacêutica, saber exatamente a velocidade de decomposição de um remédio define o prazo de validade. A cinética formal transforma dados de laboratório em leis matemáticas.

## Conhecimentos prévios

- Cinética química (les_qui_048)
- Termodinâmica química (les_qui_087)

## Explicação

Velocidade de reação é a variação da concentração com o tempo.

Lei de velocidade: v = k[A]^m[B]^n, em que m e n são ordens obtidas experimentalmente.

A ordem global é m + n; ordens não precisam coincidir com coeficientes da equação.

Método das velocidades iniciais: variar uma concentração por vez e observar o efeito em v.

Se dobrar [A] dobra v, ordem 1; se quadruplica, ordem 2; se não muda, ordem 0.

Unidades de k: ordem 0, mol/L·s; ordem 1, s⁻¹; ordem 2, L/mol·s.

Primeira ordem: ln[A] = ln[A]₀ − kt e meia-vida t½ = 0,693/k, independente da concentração inicial.

Equação de Arrhenius: k = A·e^(−Ea/RT); maior T ou menor Ea, maior k.

Regra prática: em muitas reações, cada aumento de 10 °C aproximadamente dobra a velocidade.

Mecanismo é a sequência de etapas elementares; a etapa lenta determina a velocidade global.

Para uma etapa elementar, as ordens coincidem com os coeficientes, o que permite testar se um mecanismo proposto é compatível com a lei de velocidade medida em laboratório.

## Na prática

- validade de remédios
- decaimento de primeira ordem
- geladeira
- catalisador automotivo

## Comparações

- Ordem × coeficiente.
- Ordem 0 × 1 × 2.
- Etapa lenta × rápida.

## Exemplos resolvidos

### Dobrando [A], v quadruplica; dobrando [B], v não muda. Qual a lei?

1. A: 2² = 4, ordem 2.
2. B: 2⁰ = 1, ordem 0.
3. v = k[A]².
4. Ordem global 2.
5. v = k[A]².

## Prática guiada

Qual a meia-vida de uma reação de 1ª ordem com k = 0,0693 s⁻¹?

- Pista 1: t½ = 0,693/k.
- Pista 2: 0,693/0,0693.
- Pista 3: divisão simples.

**Resposta:** 10 s

## Onde se usa

- Farmacologia
- Indústria
- Ambiente

## Erros comuns

- Tirar a ordem dos coeficientes.
- Errar unidades de k.
- Achar que t½ de 1ª ordem depende de [A]₀.
- Achar que a etapa rápida manda.

## Resumo

- v = k[A]^m[B]^n.
- Ordem é experimental.
- t½ = 0,693/k.
- Etapa lenta manda.

## Referências

- Atkins, P. Físico-Química
- Castellan, G. Físico-Química
