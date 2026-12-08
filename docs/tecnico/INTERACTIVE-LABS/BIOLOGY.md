# LAB-007 — Laboratório de biologia

## 1. Objetivo
Exercícios com diagramas, identificação de estruturas, classificação, associação, genética, ecologia e interpretação científica.

## 2. Status atual
PROPOSTA DE ARQUITETURA. DS: regra "identificação de estruturas por região e compreensão de conceitos". Trilha "Ciência" existe no DS sem conteúdo detalhado.

## 3. Tipos
| Competência | Tipo | Correção |
|---|---|---|
| Diagramas / identificação | `diagram_label` (arrastar rótulos para pontos) e `diagram_hotspot` (tocar na região pedida) | região correta |
| Classificação | `categorize` (arrastar itens para grupos: ex. vertebrados/invertebrados) | por item; parcial |
| Associação | `matching` | pares |
| Genética | `punnett_square` (preencher quadro) + `math_problem` (proporções) | célula a célula; proporção como fração equivalente |
| Ecologia | `food_web` (ligar organismos por setas) + interpretação | arestas esperadas (direção conta) |
| Interpretação científica | `data_interpretation` (gráfico/tabela + itens) | objetiva / rubrica |

## 4. Modelos
```ts
type Diagram = { image_path: string; width: number; height: number; alt: string;
  regions: { id: string; shape: 'polygon'|'circle'; points: number[]; label: string }[] };   // coordenadas normalizadas 0–1
type DiagramLabelContent = ContentBase & { diagram: Diagram; labels: string[]; targets: string[] /* region ids */ };
type DiagramLabelKey = { mapping: Record<string /*region*/, string /*label*/> };
type DiagramHotspotKey = { region_ids: string[] };       // tocar em qualquer uma conta; ponto testado com point-in-polygon
type CategorizeKey = { groups: Record<string, string[]> };
type PunnettContent = ContentBase & { parent1: string /* "Aa" */; parent2: string; size: 2|4 };
type PunnettKey = { cells: string[][] };                 // normalizado: alelo dominante primeiro ("aA" ≡ "Aa")
type FoodWebKey = { edges: [string, string][] };        // presa → predador
```
Regiões do diagrama não são enviadas como `label` ao cliente (só `id` e forma para destaque após resposta).

## 5. Regras
| ID | Regra |
|---|---|
| BR-LAB-033 | Diagramas com texto alternativo e descrição longa; versão acessível de `diagram_hotspot` = escolha entre nomes das regiões. |
| BR-LAB-034 | Genótipos normalizados (ordem dos alelos não importa); fenótipos por lista aceita. |
| BR-LAB-035 | Imagens com licença compatível (CC BY/CC0 ou próprias) e crédito. |

## 6. Dados
`diagrams` (biblioteca reutilizável) em DB-002 [LAB-SUBJ].

## 7. Dependências
LAB-001, QBK-001/002, LAB-002 (drag), Storage.

## 8. Critérios de aceitação
- Célula animal com 6 regiões: rotular 5/6 certo → score 0,83, incorreto.
- Punnett Aa × Aa aceita "aA" como "Aa" e calcula 3:1 em fenótipo.
- Hotspot operável por teclado.

## 9. Testes
Point-in-polygon; normalização genética; componente com zoom/pan no mobile.

## 10. Pendências
Editor de regiões para autores (ferramenta admin); biblioteca de imagens.
