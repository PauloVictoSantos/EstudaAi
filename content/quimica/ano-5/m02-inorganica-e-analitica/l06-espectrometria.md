---
id: qui-5-02-06
titulo: Espectrometria
objetivos:
  - Explicar os princípios da absorção atômica com chama e forno de grafite, da
    emissão em plasma (ICP-OES) e do ICP-MS, escolher a técnica pelo limite de
    detecção necessário, construir calibrações com padrão interno, reconhecer
    interferências e calcular concentrações de metais traço.
habilidades:
  - qui.av.analitica
minutos: 25
status: publicado
fonte: docs/curriculo/completo-qui.json (les_qui_098 v2)
revisado_em: 2026-12-14
---

## Objetivo

- Explicar os princípios da absorção atômica com chama e forno de grafite, da emissão em plasma (ICP-OES) e do ICP-MS, escolher a técnica pelo limite de detecção necessário, construir calibrações com padrão interno, reconhecer interferências e calcular concentrações de metais traço.

## Por que isso importa

Quanto chumbo há na água da escola? Quanto mercúrio num peixe do rio? Medir metais em partes por bilhão exige transformar a amostra em átomos livres e contar a luz ou os íons que eles produzem.

## Conhecimentos prévios

- Espectroscopia (les_qui_093)
- Analítica: erro e validação (les_qui_096)

## Explicação

Espectrometria atômica mede elementos, não moléculas: a amostra é atomizada antes da medida.

Absorção atômica (AAS): átomos no estado fundamental absorvem luz de uma lâmpada específica do elemento.

Na AAS por chama, a amostra é nebulizada numa chama; no forno de grafite, aquecida eletricamente, com limites mais baixos.

A absorbância segue uma relação tipo Beer: proporcional à concentração do elemento.

ICP-OES: o plasma de argônio, a cerca de 8000 K, excita os átomos, que emitem luz em comprimentos característicos.

ICP-OES mede vários elementos ao mesmo tempo, ao contrário da AAS, que mede um por vez.

ICP-MS: o plasma ioniza os átomos e um espectrômetro de massas separa os íons pela razão massa/carga, atingindo partes por trilhão.

Padrão interno é um elemento adicionado em quantidade fixa a todas as soluções para corrigir variações do instrumento.

Interferências espectrais (sobreposição de sinais) e de matriz (sais, viscosidade) podem distorcer o resultado.

Ordem típica de sensibilidade: AAS-chama < forno de grafite ≈ ICP-OES < ICP-MS.

A escolha da técnica considera o limite exigido pela legislação, o número de elementos, o custo e o tipo de amostra, e o preparo costuma incluir digestão ácida para dissolver toda a matéria orgânica.

## Na prática

- chumbo na água
- mercúrio em peixe
- metais em solo
- ferro em suplemento

## Comparações

- AAS × ICP-OES.
- Chama × forno.
- Absorção × emissão.

## Exemplos resolvidos

### Um padrão de 2 mg/L de Cu dá A = 0,10; a amostra dá A = 0,25. Qual a concentração?

1. Relação linear.
2. 0,25/0,10 = 2,5.
3. 2,5 × 2 mg/L.
4. = 5 mg/L.
5. 5 mg/L de Cu.

## Prática guiada

Uma amostra foi diluída 10 vezes e deu 0,3 mg/L. Qual a concentração original?

- Pista 1: diluição reduz.
- Pista 2: multiplique pelo fator.
- Pista 3: 0,3 × 10.

**Resposta:** 3 mg/L

## Onde se usa

- Ambiental
- Alimentos
- Clínica

## Erros comuns

- Achar que AAS mede moléculas.
- Esquecer o fator de diluição.
- Achar que ICP-OES mede um elemento por vez.
- Ignorar interferências de matriz.

## Resumo

- Atomizar antes.
- AAS absorve, ICP emite.
- ICP-MS: ppt.
- Padrão interno corrige.

## Referências

- Skoog, D. Princípios de Análise Instrumental
- Harris, D. Análise Química Quantitativa
