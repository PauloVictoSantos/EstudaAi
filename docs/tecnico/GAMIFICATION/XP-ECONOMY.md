# GAM-001 — XP, níveis, sequência, energia, metas e recompensas

## 1. Objetivo
Definir a economia do jogo: fontes e valores de XP, curva de nível, sequência, energia (raio), meta diária, desafios diários e recompensas. Passo 6 de ARCH-004.

## 2. Status atual
**Energia (§7): IMPLEMENTADA** atrás da flag `ENERGIA_ATIVA` (padrão desligada, ADR-020). Na stack atual: campos `energia`/`energiaEm` em `user_stats` (ausentes = 25), livro `energia_eventos` (gasto único por `motivo+refId`), regras puras em `src/lib/gamificacao/regras.ts` (`energiaAgora`, `custoEnergia`), efeitos em `motor.ts` (`gastarEnergia`, `estornarEnergia`, `encherEnergia`), cobrança em `iniciarExecucao` (`src/lib/trilha/servidor.ts`). Aula nova cobra 1× por lição e dia de estudo (reabrir não cobra de novo); chefão 1× por módulo e dia. Lições offline não gastam energia. Erro: `ENERGIA_INSUFICIENTE` (409, `details.proximaRecarga`), equivalente a `ERR-ENERGY-INSUFFICIENT`. Pendente: estorno por falha do corretor/IA no meio da sessão (BR-GAM-022 cobre hoje só falha ao criar a sessão). Testes: `energia.test.ts`, `energia.fluxo.test.ts`.

Resto do doc: PROPOSTA DE ARQUITETURA, com regras do DS ("Gamificação e raio", Tela de exercício, Início, Configurações): BR-GAM-001..008, 013, 014. Corações: não adotados (ADR-008, PEND-001).

## 3. Princípios (DS)
Recompensar entender, não repetir. Errar não custa nada. Contadores discretos no topo (XP, sequência, energia), destaque só quando mudam.

## 4. XP
| Fonte | XP | Regra |
|---|---|---|
| Atividade correta (1ª vez) | `xp_reward` da versão (DS: 15) | BR-CORE-003: só a 1ª correta por atividade |
| Bônus de primeira tentativa / precisão | `xp_first_try_bonus` (DS: +5) | correta na 1ª tentativa, sem dica |
| Correta após erro na sessão (retry) | 0 | BR-QBK-002 |
| Revisão correta (LEARN-005) | 5 | por cartão/dia |
| Aula concluída | +10 | 1× por aula |
| Avaliação do módulo aprovada | +30; +20 se ≥ 0,9 | 1× por módulo (melhor resultado) |
| Desafio diário concluído | +10 (DS) | por desafio |
| Medalha: subir de tier | tabela GAM-002 §4 (25…2500) | 1× por tier |
| `interactive_explanation` | 0 | |

| ID | Regra |
|---|---|
| BR-GAM-015 | XP só é concedido no servidor, gravado em `xp_events` com chave única `(user, source_kind, source_id)`; reprocessar não duplica. |
| BR-GAM-016 | Teto anti-farm: XP de revisão limitado a 100/dia. |
| BR-GAM-017 | XP nunca é removido, exceto estorno auditado de fraude (BR-CORE-006). |

## 5. Nível do aluno
Curva (DS: "Nível 12 · 2.340 / 3.000 XP" e "660 XP para o nível 13"):
```
XP_total_para_atingir(L) = round(1,65·(L−1)³ + 12,4·(L−1))   # L=1 → 0; L=2 → 14; L=10 → 1.314; L=12 → 2.333; L=13 → 3.000; L=30 → 40.601
nivel(xp) = maior L com XP_total_para_atingir(L) ≤ xp
```
| Níveis | Faixa (`user_rank`, BR-GAM-008) |
|---|---|
| 1–9 | Curioso |
| 10–19 | Pensador |
| 20–29 | Analista |
| 30+ | Mestre |
Subir de nível: evento `level.up` (EVT-008), animação de celebração; sem recompensa material na v1.

## 6. Sequência (`streak`)
| ID | Regra |
|---|---|
| BR-GAM-007 | Dia de estudo no fuso do aluno com corte `day_cutoff_hour` (ADR-019). |
| BR-GAM-018 | Dia conta para a sequência ao concluir ≥ 1 sessão (aula, revisão, prática ou desafio) com ≥ 1 atividade correta. |
| BR-GAM-019 | Dia sem estudo zera a sequência atual; `longest_streak` é mantido. Sem "congelamento" na v1 (pendência). |
| BR-GAM-020 | Mudança de fuso: vale o fuso do momento da atividade; nunca conta 2 dias num mesmo dia UTC de 24 h. |

## 7. Energia (raio)
| ID | Regra |
|---|---|
| BR-GAM-001 | Máximo 25. Aluno novo começa com 25. |
| BR-GAM-002 | Aula nova −1; avaliação do módulo −3; revisão, prática, desafio diário e refazer aula: 0. Cobrança no início da sessão (BR-QBK-005). |
| BR-GAM-003 | Errar não custa energia. |
| BR-GAM-004 | +1 a cada 20 min até 25; ao bater a meta diária, enche para 25. |
| BR-GAM-021 | Cálculo preguiçoso: `energy_now = min(25, energy + floor((now − energy_updated_at)/20min))`; persistido a cada gasto/recarga. |
| BR-GAM-022 | Sessão que falha por erro do sistema (corretor/IA, QBK-002 §9) estorna a energia. |
| BR-GAM-023 | Energia insuficiente → `ERR-ENERGY-INSUFFICIENT` com `details.next_refill_at`; UI oferece revisão/prática (BR-LEARN-011). |

## 8. Meta diária e desafios diários
| ID | Regra |
|---|---|
| BR-GAM-006 | Meta: 20/30/50/80 XP (Casual/Regular/Séria/Intensa). Mudar a meta vale a partir do dia seguinte. |
| BR-GAM-024 | 3 desafios diários por aluno, sorteados no 1º acesso do dia de catálogo `daily_quest_templates` (ex. DS: "Ganhe 50 XP", "Acerte 5 seguidas", "Conclua 2 aulas novas"); renovam no corte diário ("Renovam em 9 h"). |
| BR-GAM-025 | Progresso de desafio é atualizado pelo consumidor de `xp.awarded`/`attempt.graded` (assíncrono, idempotente). |

## 9. Corações (variante não adotada)
ADR-008: o DS proíbe corações. Se o produto decidir adotá-los, implementar como flag `hearts_enabled` (padrão off): 5 corações, −1 por erro em aula nova, recarga 1/4 h; incompatível com BR-GAM-003 — exige revogar essa regra formalmente.

## 10. Dados
`user_game_state`, `xp_events`, `energy_events`, `daily_activity`, `daily_quest_templates`, `user_daily_quests` em DB-002 [GAM].

## 11. Interfaces
```ts
// puro
export function levelFromXp(xp: number): { level: number; rank: 'curioso'|'pensador'|'analista'|'mestre'; xp_into_level: number; xp_for_next: number };
export function energyNow(e: { energy: number; updated_at: Date }, now: Date): { energy: number; next_refill_at: Date | null };
export function streakAfter(s: StreakState, studyDay: string): StreakState;
// passo 6 ARCH-004
export async function applyAttemptRewards(tx, attempt, grade, progress): Promise<RewardsDelta>;
type RewardsDelta = { xp: number; bonuses: { kind: 'first_try'|'lesson'|'assessment'|'quest'|'medal'; xp: number }[];
  total_xp: number; level: number; level_up: boolean; energy: { value: number; max: 25; next_refill_at: Iso | null };
  streak: { current: number; extended_today: boolean }; daily_goal: { xp_today: number; goal: number; reached_now: boolean } };
```

## 12. Fluxo
Passo 6: XP da atividade → bônus → meta diária (se atingiu agora: energia cheia) → sequência (se 1ª sessão válida do dia) → `RewardsDelta` na resposta. Bônus de aula/avaliação vêm do passo 7 (LEARN-004) na mesma transação.

## 13. Segurança
Nenhum valor econômico vem do cliente (BR-CORE-001). Escrita só servidor (DB-003).

## 14. Dependências
ARCH-004, QBK-003, LEARN-004/005, GAM-002, ADR-008, ADR-019.

## 15. Critérios de aceitação
- `levelFromXp(2340)` → nível 12, faltam 660 (bate com o DS).
- Reenviar tentativa não duplica XP; responder a mesma atividade correta 2× dá XP 1×.
- Energia 0 às 10:00 → 3 às 11:00; bater a meta → 25.
- Sequência em 3 fusos com corte às 04:00 passa nos casos de borda.

## 16. Testes
Unit de curva, energia, sequência (tabela de datas/fusos); property: XP total = soma de `xp_events`; integração do passo 6.

## 17. Pendências
Congelamento de sequência; XP de medalha conta no nível (P7 — risco de inflação: 23 medalhas × 4.425 XP); recompensas materiais (temas, avatares) fora da v1.
