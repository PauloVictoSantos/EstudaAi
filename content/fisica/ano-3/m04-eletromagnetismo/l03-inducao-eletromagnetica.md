---
id: fis-3-04-03
titulo: Indução eletromagnética
objetivos:
  - Calcular o fluxo magnético Φ = B·A·cos θ, aplicar a lei de Faraday ε =
    −ΔΦ/Δt e a lei de Lenz para determinar o sentido da corrente induzida,
    calcular a fem em barra móvel ε = B·L·v e explicar geradores e
    transformadores (U₁/U₂ = N₁/N₂).
habilidades:
  - fis.ele.magnetismo
minutos: 25
status: publicado
fonte: docs/curriculo/completo-fis.json (les_fis_072 v2)
revisado_em: 2026-12-14
---

## Objetivo

- Calcular o fluxo magnético Φ = B·A·cos θ, aplicar a lei de Faraday ε = −ΔΦ/Δt e a lei de Lenz para determinar o sentido da corrente induzida, calcular a fem em barra móvel ε = B·L·v e explicar geradores e transformadores (U₁/U₂ = N₁/N₂).

## Por que isso importa

Toda usina, seja hidrelétrica, eólica ou termelétrica, gera eletricidade do mesmo jeito: girando bobinas perto de ímãs. Faraday descobriu em 1831 que um campo magnético variável cria corrente elétrica.

## Conhecimentos prévios

- Força magnética (les_fis_071)
- Campo magnético (les_fis_070)

## Explicação

Fluxo magnético mede quantas linhas de B atravessam uma área: Φ = B · A · cos θ, com θ entre B e a normal à superfície. Unidade: weber (Wb).

Lei de Faraday: uma variação de fluxo induz uma força eletromotriz: ε = −N·ΔΦ/Δt, com N espiras.

O fluxo pode variar mudando B, a área ou o ângulo (girando a espira).

Lei de Lenz: a corrente induzida tem sentido tal que se opõe à variação de fluxo que a causou (sinal negativo na lei de Faraday).

Barra condutora movendo-se sobre trilhos num campo: ε = B · L · v.

Gerador: uma bobina girando num campo magnético produz corrente alternada.

Transformador: duas bobinas num núcleo de ferro. Só funciona com corrente alternada. U₁/U₂ = N₁/N₂.

Num transformador ideal, a potência se conserva: U₁·i₁ = U₂·i₂. Elevar a tensão reduz a corrente.

Linhas de transmissão usam alta tensão para reduzir perdas por efeito Joule (P = R·i²).

## Na prática

- usina
- transformador de poste
- carregador de celular
- freio magnético

## Comparações

- Fluxo × campo.
- Gerador × motor.
- Elevador × abaixador de tensão.

## Exemplos resolvidos

### Fluxo numa bobina de 100 espiras cai de 0,05 Wb a 0 em 0,1 s. Ache ε.

1. ΔΦ = −0,05 Wb.
2. ε = −N·ΔΦ/Δt.
3. = −100 · (−0,05)/0,1.
4. = 50 V.
5. Lenz define o sentido.

## Prática guiada

Barra de 0,5 m a 4 m/s em B = 0,2 T. fem?

- Pista 1: ε = BLv.
- Pista 2: 0,2 · 0,5 · 4.
- Pista 3: V.

**Resposta:** 0,4 V

## Onde se usa

- Usinas
- Transformadores
- Indução em fogões

## Erros comuns

- Achar que B constante e parado induz corrente.
- Esquecer N na lei de Faraday.
- Usar transformador em corrente contínua.
- Ignorar a lei de Lenz.

## Resumo

- Φ = BA cos θ.
- ε = −NΔΦ/Δt.
- Lenz: opõe-se à variação.
- U₁/U₂ = N₁/N₂.

## Referências

- Halliday, D.; Resnick, R. Fundamentos de Física
- Hewitt, P. Física Conceitual
