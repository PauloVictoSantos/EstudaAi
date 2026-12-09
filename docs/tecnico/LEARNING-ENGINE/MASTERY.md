# LEARN-001 — Domínio por habilidade (Mastery)

## 1. Objetivo
Estimar, por aluno e habilidade, a probabilidade de domínio (0–1) e o rating de habilidade (θ), e calibrar a dificuldade dos itens (β). Base para seleção (QBK-003), NBA (LEARN-002), desbloqueio (LEARN-004) e conquistas de domínio (BR-GAM-012).

## 2. Status atual
PROPOSTA DE ARQUITETURA. DS: passo 4 "Domínio — atualiza o domínio da habilidade"; medalhas "Domínio", "Módulo perfeito", "Especialista", "Laços", "Funções", "Estruturas de dados" leem habilidades dominadas. Sem algoritmo no DS.

## 3. Escolha de técnica
| Técnica | Dados exigidos | Decisão |
|---|---|---|
| Elo pareado aluno×item por habilidade | nenhum histórico | **v1** (ADR-005) |
| BKT (4 parâmetros por habilidade) | ≥ 500 sequências por habilidade p/ ajustar | v2 por gatilho (ADR-006) |
| IRT 2PL/3PL | ≥ 200 respostas por item | v2 para calibrar β offline |
| DKT / redes | muito volume | descartado |
`mastery` exposto ao produto é sempre 0–1; o motor pode trocar sem mudar contrato.

## 4. Modelo v1
Estado por `(user, skill)`: `theta` (real), `n` (evidências), `mastery` (0–1), `last_seen_at`, `streak_correct`.
Estado por item: `activity_stats.elo_beta`, `elo_n` (DB-002 [QBK]).

```
p = 1 / (1 + exp(−(θ − β)))                     # prob. prevista de acerto
o = score da tentativa (0..1; parcial permitido)
K_aluno = max(0,10; 0,6 / (1 + 0,15·n))         # aprende rápido no início, estabiliza
K_item  = max(0,02; 0,3 / (1 + 0,05·elo_n))
θ ← θ + K_aluno · w_skill · (o − p)             # w_skill = peso em activity_skills
β ← β − K_item  · (o − p)                       # só na 1ª tentativa do aluno no item
mastery = σ(1,7 · (θ − β_ref)) · c(n)           # β_ref = β médio dos itens nível 3 da habilidade
c(n) = min(1, n / N_MIN)                        # confiança: sem evidência não há domínio
```
Parâmetros iniciais (configuráveis em `learning_params`): `N_MIN = 5`, `θ₀ = 0`, β inicial pelo mapeamento de dificuldade (QBK-003 §5).

### Ajustes
| Situação | Regra |
|---|---|
| dica usada | `o ← o · 0,7` |
| 2ª tentativa na sessão (BR-QBK-002) | não atualiza θ nem β |
| `interactive_explanation` | não atualiza |
| tentativa rejeitada (BR-CORE-006) | não atualiza |
| esquecimento | ao ler, `mastery_efetiva = mastery · R(t)` com R de LEARN-005 se a habilidade tiver cartão; senão decaimento `0,5^(dias/60)` acima de 30 dias sem prática |
| pré-requisitos | acerto em habilidade avançada soma `0,3·K` em cada pré-requisito direto (evidência indireta) |

## 5. Regras de negócio
| ID | Regra |
|---|---|
| BR-LEARN-006 | Habilidade dominada: `mastery ≥ 0,85` **e** `n ≥ 5` **e** ≥ 2 acertos sem dica nos últimos 3 itens. |
| BR-LEARN-007 | Perda de domínio: `mastery_efetiva < 0,70` → status `needs_review`; não remove conquistas já ganhas. |
| BR-LEARN-008 | Níveis de domínio exibidos: `not_started` (n=0), `learning` (<0,5), `practicing` (0,5–0,85), `mastered` (BR-LEARN-006), `needs_review`. |
| BR-LEARN-009 | Mastery só muda no servidor, no passo 4 da tentativa (ADR-003). |

## 6. Dados
`skill_mastery`, `skill_mastery_history`, `learning_params` em DB-002 [LEARN].

## 7. Interfaces
```ts
// packages/domain/src/learning/mastery.rules.ts (puro)
export function updateMastery(s: MasteryState, item: ItemState, ev: Evidence, p: Params): { s: MasteryState; item: ItemState; delta: number };
export function masteryLevel(s: MasteryState, now: Date, card?: FsrsCard): MasteryLevel;
// learning/index.ts
export async function applyAttemptToMastery(tx, attempt, grade): Promise<MasteryDelta[]>; // passo 4 ARCH-004
```
API: `GET /me/mastery` e `GET /me/mastery/:skill_code` (API-002 [LEARN]).

## 8. Fluxo
Passo 4 de ARCH-004: para cada `activity_skills` da versão → `updateMastery` → upsert `skill_mastery` → append `skill_mastery_history` → se mudou de nível, evento `mastery.updated`; se cruzou BR-LEARN-006, `skill.mastered` (EVT-003/004).

## 9. Validações e erros
`theta` limitado a [−4, 4]; `mastery` ∈ [0,1] por `check`. Lock de linha (`select … for update`) em `skill_mastery` para tentativas concorrentes do mesmo aluno.

## 10. Segurança
Somente servidor escreve (DB-003). Aluno lê só o próprio. Editor vê agregados anônimos.

## 11. Dependências
QBK-001 (`activity_skills`), QBK-002 (`score`), ARCH-004, LEARN-005 (R(t)), DB-004 (recalibração).

## 12. Critérios de aceitação
- Simulação: aluno sintético com θ real 1,0 respondendo itens β∈[−2,2] converge |θ̂ − θ| < 0,3 em 30 respostas.
- Itens sintéticos com β real convergem |β̂ − β| < 0,3 com 300 respostas.
- 5 acertos seguidos sem dica em itens nível 3 levam aluno novo a `mastered`; 5 erros nunca.

## 13. Testes
Unit das fórmulas (casos fixos); simulação Monte Carlo no CI noturno; concorrência (2 tentativas simultâneas → estado consistente).

## 14. Pendências
Gatilho e pipeline de BKT/IRT (DB-004); valor de `N_MIN` por disciplina.
