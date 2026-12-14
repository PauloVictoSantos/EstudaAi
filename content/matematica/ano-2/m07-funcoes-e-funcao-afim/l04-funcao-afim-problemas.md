---
id: mat-2-07-04
titulo: "Função afim: problemas"
objetivos:
  - Modelar situações com taxa constante usando funções afins, interpretar
    coeficientes no contexto e resolver problemas de custo, receita, lucro,
    consumo e comparação de planos.
habilidades:
  - mat.fun.afim
minutos: 25
status: publicado
fonte: docs/curriculo/completo-matematica.json (les_mat_055 v2)
revisado_em: 2026-12-14
---

## Objetivo

- Modelar situações com taxa constante usando funções afins, interpretar coeficientes no contexto e resolver problemas de custo, receita, lucro, consumo e comparação de planos.

## Por que isso importa

Uma barraca de pastel tem gasto fixo com aluguel e um custo por pastel; cada venda traz receita. Quantos pastéis precisa vender para não ter prejuízo? Funções afins respondem isso e muitas outras decisões do dia a dia.

## Conhecimentos prévios

- Função afim: gráfico e coeficientes (les_mat_054)
- Equações do 1º grau

## Explicação

Para modelar, identifique o valor fixo (b, o que existe quando x = 0) e a taxa constante (a, quanto muda por unidade). A lei fica f(x) = ax + b.

Custo: C(x) = custo fixo + custo unitário · x. Receita: R(x) = preço · x. Lucro: L(x) = R(x) − C(x).

O ponto de equilíbrio é onde R(x) = C(x), ou seja, lucro zero. Abaixo dele há prejuízo; acima, lucro.

Para comparar planos, iguale as duas funções e descubra o x em que custam o mesmo. Antes dele um plano é mais barato; depois, o outro.

Sempre interprete: a é 'reais por km', 'litros por hora'; b é 'taxa inicial', 'nível inicial'. As unidades ajudam a conferir o modelo.

Erros comuns: trocar o fixo pela taxa, esquecer de subtrair o custo no lucro e responder x quando a pergunta pede o valor em reais.

## Na prática

- Táxi: P(k) = 6 + 2,5k
- Lucro: L(x) = 8x − (200 + 3x)

## Comparações

- Fixo (b) × taxa (a).
- Receita × lucro.
- Antes × depois do ponto de equilíbrio.

## Exemplos resolvidos

### Uma barraca tem custo fixo de R\$ 200 e gasta R\$ 3 por pastel, vendido a R\$ 8. Quantos pastéis precisa vender para empatar?

1. Receita: R(x) = 8x.
2. Custo: C(x) = 200 + 3x.
3. Equilíbrio: 8x = 200 + 3x.
4. 5x = 200, logo x = 40.
5. Precisa vender 40 pastéis.

## Prática guiada

Um carro tem 50 L e gasta 5 L por hora. Quanto resta após 4 horas?

- Pista 1: V(t) = 50 − 5t.
- Pista 2: t = 4.
- Pista 3: 50 − 20.

**Resposta:** 30 L

## Onde se usa

- Pequenos negócios
- Planos de celular e internet
- Consumo de combustível

## Erros comuns

- Trocar fixo e taxa.
- Lucro sem subtrair custo.
- Responder x em vez do valor.
- Ignorar unidades.

## Resumo

- Fixo = b; taxa = a.
- L = R − C.
- Equilíbrio: R = C.
- Comparar planos: iguale.

## Referências

- BNCC, EF09MA06 (problemas com função afim)
