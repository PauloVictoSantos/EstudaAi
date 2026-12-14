# LAB-008 — Laboratório de física

## 1. Objetivo
Exercícios de fórmulas, cálculos, gráficos, vetores, simulações e problemas contextualizados.

## 2. Status atual
PROPOSTA DE ARQUITETURA. DS: regra "valor numérico com tolerância, unidade correta e etapas de raciocínio" (BR-LAB-006); DS tem `MathProblem`, `InteractiveExplanation` (balança) e fonte mono para matemática.

## 3. Tipos
| Competência | Tipo | Correção |
|---|---|---|
| Cálculos | `numeric_unit` | valor ± tolerância após conversão de unidade |
| Fórmulas | `formula_input` (expressão simbólica, ex. `v0*t + a*t^2/2`) | equivalência numérica §4 |
| Problemas contextualizados | `multi_step` (etapas encadeadas, cada uma `numeric_unit`/`formula_input`) | por etapa; erro propagado não penaliza etapas seguintes (§5) |
| Gráficos | `graph_read` (ler valor/inclinação de gráfico), `graph_plot` (posicionar pontos/ajustar reta) | tolerância em unidades do eixo |
| Vetores | `vector_draw` (desenhar vetor resultante) | módulo ± tol e ângulo ± tol |
| Simulações | `simulation` (parâmetros por sliders; objetivo, ex. "acerte o alvo a 20 m") | o servidor recalcula o resultado com os parâmetros enviados pela mesma função do simulador |

## 4. Motores
| Necessidade | Escolha | Motivo |
|---|---|---|
| Unidades e conversão | `mathjs` (units) | conversões SI/derivadas, prefixos; mesma lib no cliente e servidor |
| Equivalência de expressões | avaliação numérica em 20 pontos aleatórios por variável (domínio do item) com tolerância relativa 1e-6 | robusto e simples; resolve pendência QBK-001/002 |
| Gráficos | SVG próprio + `d3-scale` | leve, acessível |
| Simulações | funções puras TS em `packages/domain/src/labs/physics/sims/` (projétil, MRU/MRUV, plano inclinado, circuito simples), renderizadas em canvas | determinísticas: cliente e servidor usam o mesmo código |

## 5. Regras
| ID | Regra |
|---|---|
| BR-LAB-006 | Valor com tolerância + unidade correta (+ etapas quando exigido). |
| BR-LAB-036 | Tolerância padrão: relativa 1% ou absoluta definida no item; algarismos significativos só cobrados quando o item pede. |
| BR-LAB-037 | Unidade equivalente é aceita (72 km/h = 20 m/s); unidade de grandeza errada → erro `UNIT` com explicação. |
| BR-LAB-038 | `multi_step`: etapa errada usa o valor do aluno como entrada das seguintes ("erro carregado"); score = etapas corretas / total. |
| BR-LAB-039 | Simulação: o cliente envia só parâmetros; o resultado é recalculado no servidor (BR-LAB-010). |
| BR-LAB-040 | Entrada numérica aceita vírgula decimal, notação científica (`3,2e5`, `3,2×10^5`). |

## 6. Modelos
```ts
type NumericUnitKey = { value: number; unit: string /* "m/s" */; tol_rel?: number; tol_abs?: number; accept_units?: string[] };
type FormulaKey = { expression: string; variables: Record<string, { min: number; max: number }> };
type VectorKey = { magnitude: number; angle_deg: number; tol_mag: number; tol_deg: number };
type SimulationContent = ContentBase & { sim: 'projectile'|'mruv'|'incline'|'circuit'; fixed: Record<string, number>; params: { id: string; min: number; max: number; step: number; unit: string }[]; goal_md: string };
type SimulationKey = { goal: { metric: string; target: number; tol: number } };
```

## 7. Dados
Sem tabelas novas (tudo em `activities`).

## 8. Dependências
LAB-001, QBK-001/002, LAB-009 (cálculos compartilhados).

## 9. Critérios de aceitação
- "72 km/h" aceito para gabarito 20 m/s; "20 m" rejeitado com `UNIT`.
- `formula_input` "(a*t^2)/2 + v0*t" ≡ "v0*t + 0.5*a*t^2".
- Simulação de projétil: servidor e cliente produzem o mesmo alcance (diferença < 1e-9).

## 10. Testes
Tabela de unidades (≥ 40 casos); property test de equivalência; testes das simulações com valores analíticos.

## 11. Pendências
Biblioteca de simulações além das 4 iniciais; editor visual de gráficos para autores.
