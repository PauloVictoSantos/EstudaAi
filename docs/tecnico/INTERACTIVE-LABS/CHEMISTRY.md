# LAB-009 — Laboratório de química

## 1. Objetivo
Exercícios com tabela periódica, estruturas moleculares, balanceamento, estequiometria, reações químicas e cálculos.

## 2. Status atual
PROPOSTA DE ARQUITETURA. DS: regra "balanceamento verificado por conservação de átomos, conceitos e cálculos com tolerância" (BR-LAB-007).

## 3. Tipos
| Competência | Tipo | Correção |
|---|---|---|
| Tabela periódica | `periodic_select` (tocar no elemento pedido; filtros por família/período), `multiple_choice` sobre propriedades | elemento(s) correto(s) |
| Estruturas moleculares | `structure_build` (montar molécula pequena: átomos + ligações), `formula_from_structure` | grafo §4 |
| Balanceamento | `equation_balance` | conservação §4 |
| Estequiometria / cálculos | `numeric_unit` (mol, g, L, mol/L) e `multi_step` (LAB-008) | tolerância + unidade |
| Reações químicas | `reaction_complete` (escolher/escrever produtos), `categorize` (tipo de reação) | espécies normalizadas |

## 4. Motores
| Necessidade | Escolha |
|---|---|
| Parser de fórmulas | parser próprio TS para fórmulas condensadas com parênteses, hidratos (`CuSO4·5H2O`), cargas (`SO4^2-`), estados `(aq)` ignorados na comparação |
| Balanceamento | para cada elemento e carga: Σ(coef × átomos) reagentes = produtos; coeficientes inteiros positivos; **mínimos** (mdc = 1) salvo item que aceite múltiplos |
| Estruturas | molécula como grafo (átomos rotulados, ligações com ordem); comparação por isomorfismo de grafo (VF2) — suficiente até ~30 átomos; checagem de valência padrão |
| Tabela periódica | dataset estático (IUPAC, 118 elementos) em `packages/domain/src/labs/chemistry/elements.json` |
| Unidades | `mathjs` (compartilhado com LAB-008) |

## 5. Regras
| ID | Regra |
|---|---|
| BR-LAB-007 | Balanceamento por conservação de átomos (e carga, em iônicas). |
| BR-LAB-041 | Coeficientes múltiplos dos mínimos (4 H2 + 2 O2 → 4 H2O) são **corretos com aviso** ("simplifique") quando o item não exige mínimos; incorretos quando exige. |
| BR-LAB-042 | Fórmula aceita índices como dígitos comuns ou subscritos Unicode; ordem dos elementos não importa se a fórmula molecular coincidir, salvo item de nomenclatura. |
| BR-LAB-043 | Estrutura válida exige valência respeitada; violação gera erro explicativo antes da comparação. |
| BR-LAB-044 | Massas molares usam valores do dataset com 2 casas; tolerância relativa padrão 1%. |

## 6. Modelos
```ts
type EquationBalanceContent = ContentBase & { reactants: string[]; products: string[]; require_minimal: boolean };
type EquationBalanceKey = { coefficients: number[] };   // referência; a correção usa conservação, não igualdade
type EquationBalanceResponse = { coefficients: number[] };
type StructureKey = { atoms: { id: string; el: string }[]; bonds: { a: string; b: string; order: 1|2|3 }[] };
type PeriodicSelectKey = { symbols: string[] };
```

## 7. Dados
Sem tabelas novas; dataset de elementos versionado no código.

## 8. Dependências
LAB-001, LAB-008 (unidades, multi_step), QBK-001/002.

## 9. Critérios de aceitação
- `2 H2 + O2 → 2 H2O` correto; `H2 + O2 → H2O` incorreto (O não conserva); `4 H2 + 2 O2 → 4 H2O` correto com aviso quando `require_minimal=false`.
- `Fe^3+ + e- → Fe^2+` verificado com carga.
- Estrutura do etanol montada em qualquer ordem de átomos é aceita (isomorfismo).

## 10. Testes
Parser de fórmulas (≥ 60 casos, hidratos e íons); balanceamento (redox simples); isomorfismo com isômeros (etanol × éter dimetílico devem diferir).

## 11. Pendências
Desenho de estruturas 2D maiores (eventual RDKit.js/WASM); reações orgânicas fora da v1.
