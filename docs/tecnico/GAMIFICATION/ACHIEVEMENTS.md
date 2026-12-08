# GAM-002 — Conquistas e medalhas evolutivas

## 1. Objetivo
Sistema de conquistas com medalhas 3D próprias do EstudaAI: categorias, raridade, 7 tiers de evolução, critérios, progresso, estados, recompensas, histórico e evolução automática. Passo 8 de ARCH-004.

## 2. Status atual
PROPOSTA DE ARQUITETURA com especificação rica no DS (Medalhas: design system, Componente Medal, Biblioteca, Detalhe, Conquistas web) e na spec etapa 1 (tabelas `medal_definitions`, `medal_levels`, `user_medals`, `medal_events`; rotas `/medals*`; resposta `achievements[]`). Nomes técnicos unificados como `achievement_*` (ADR-016); rotas `/medals*` mantidas como alias. Imagem de referência do prompt não anexada (PEND-003): a referência é o DS.

## 3. Categorias (DS)
| `category` | Nome | Cor | Símbolo | Métricas típicas |
|---|---|---|---|---|
| aprendizagem | Aprendizagem | #58CC02 | livro aberto | aulas, módulos, cursos concluídos |
| questoes | Questões | #1CB0F6 | interrogação | questões corretas |
| consistencia | Consistência | #FFC800 | calendário marcado | dias seguidos |
| conhecimento | Conhecimento | #CE82FF | lâmpada | habilidades dominadas |
| desafios | Desafios | #FF4B4B | pico com bandeira | difíceis, avaliações, metas, recordes |
| programacao | Programação | #4B4B4B (grafite) | chaves de código | exercícios, algoritmos, habilidades |
| idiomas | Idiomas | #FF9600 (extensão da paleta, P4) | balão de fala | palavras, conversas, pronúncia |

## 4. Tiers (DS) e raridade
| Tier | Nome | XP ao atingir | Visual (anatomia DS) | Raridade (ADR-017) |
|---|---|---|---|---|
| 1 | Iniciante | 25 | aro na cor da categoria | comum |
| 2 | Aprendiz | 50 | asas pequenas, fita, anel interno | comum |
| 3 | Dedicado | 100 | aro prata | rara |
| 4 | Avançado | 250 | asas maiores prateadas | rara |
| 5 | Especialista | 500 | halo e faíscas | épica |
| 6 | Mestre | 1000 | aro e asas de ouro, coroa (gema vermelha) | épica |
| 7 | Lendário | 2500 | ouro e roxo, raios dourados, gema roxa | lendária |
Raridade é função pura do tier, não coluna. Símbolo central nunca muda entre tiers (reconhecível do 1 ao 7).

## 5. Catálogo inicial (23 medalhas do DS)
Limiares por tier (`thresholds[1..7]`); `metric` lida de contadores do servidor (BR-GAM-010).

| id | Categoria | Nome | Métrica | Limiares |
|---|---|---|---|---|
| aprendizagem.estudioso | aprendizagem | Estudioso | `lessons_completed` | 1,10,50,100,250,500,1000 |
| aprendizagem.construtor | aprendizagem | Construtor | `modules_completed` | 1,3,10,25,50,100,200 |
| aprendizagem.formado | aprendizagem | Formado | `courses_completed` | 1,2,3,5,8,12,20 |
| questoes.mestre | questoes | Mestre das Questões | `correct_answers` (1ª correta por atividade) | 1,10,50,100,500,1000,5000 |
| consistencia.constancia | consistencia | Constância | `longest_streak` | 1,3,7,15,30,100,365 |
| conhecimento.dominio | conhecimento | Domínio | `skills_mastered` | 1,10,25,50,100,150,200 |
| conhecimento.modulo_perfeito | conhecimento | Módulo perfeito | `modules_all_skills_mastered` | 1,3,5,10,20,35,50 |
| conhecimento.especialista | conhecimento | Especialista | `subjects_advanced` (≥ 80% das habilidades da disciplina dominadas) | 1–7 |
| desafios.desbravador | desafios | Desbravador | `hard_challenges_completed` | 1,5,10,25,50,100,250 |
| desafios.sob_pressao | desafios | Sob pressão | `hard_correct` (dificuldade ≥ 4) | 10,25,50,100,250,500,1000 |
| desafios.avaliado | desafios | Avaliado | `assessments_passed` | 1,5,10,20,40,75,150 |
| desafios.meta_batida | desafios | Meta batida | `weeks_goal_met` (≥ 5 dias com meta na semana) | 1,4,8,12,26,52,104 |
| desafios.superacao | desafios | Superação | `personal_records` (recorde de XP/dia ou de sequência) | 1,3,5,10,20,35,50 |
| programacao.programador | programacao | Programador | `prog_exercises_correct` | 1,10,25,50,100,250,500 |
| programacao.algoritmista | programacao | Algoritmista | `algorithms_submitted` (code_editor `submitted`) | 1,5,10,25,50,100,200 |
| programacao.logico | programacao | Lógico | `logic_exercises_correct` (block_order, logic_challenge) | 1,10,25,50,100,250,500 |
| programacao.lacos | programacao | Laços | `mastery:prog.loops.*` (habilidades dominadas) | 1–7 |
| programacao.funcoes | programacao | Funções | `mastery:prog.functions.*` | 1–7 |
| programacao.estruturas | programacao | Estruturas de dados | `mastery:prog.ds.*` | 1–7 |
| idiomas.vocabulario | idiomas | Vocabulário | `vocab_learned` (cartões vocab em review) | 1,25,100,250,500,1000,2500 |
| idiomas.conversador | idiomas | Conversador | `conversations_completed` | 1,5,15,30,60,120,250 |
| idiomas.pronuncia | idiomas | Pronúncia | `pronunciation_activities` | 1,10,25,50,100,250,500 |
| idiomas.ritmo | idiomas | Ritmo de idiomas | `longest_streak_languages` | 3,7,15,30,60,100,365 |
Marco único (ex. "Primeiro passo" do DS de gamificação) = conquista com 1 tier (ADR-016).

## 6. Estados (DS)
| `state` | Quando | Visual |
|---|---|---|
| locked | tier 0 e métrica 0 | prata 60%, cadeado, critério visível (BR-GAM-013) |
| progress | tier 0 e métrica > 0 | prata com anel de progresso |
| new | atingiu tier 1 e não visto | etiqueta "Nova", faíscas |
| evolving | subiu de tier ≥ 2 e não visto | pulso dourado e seta |
| unlocked | tier ≥ 1 e visto | cores plenas |
Progresso até o próximo tier: `(valor − limiar_atual) / (limiar_próximo − limiar_atual)`.

## 7. Regras
| ID | Regra |
|---|---|
| BR-GAM-009 | 1–7 tiers por conquista; limiares e XP no banco. |
| BR-GAM-010 | Métricas vêm de contadores do servidor. |
| BR-GAM-011 | Subiu de tier → grava evento de histórico e devolve `new`/`evolving`; `PATCH …/seen` limpa. |
| BR-GAM-012 | Medalhas de domínio leem `skill_mastery` (LEARN-001). |
| BR-GAM-026 | Uma tentativa pode subir vários tiers de uma vez (ex. 9→10 e 49→50); cada tier concede XP e gera evento. |
| BR-GAM-027 | Conquistas nunca regridem (perda de domínio ou sequência não remove tier). |
| BR-GAM-028 | Mudança de limiares é versionada: quem já tem o tier mantém; novos limiares valem para tiers futuros. |
| BR-GAM-029 | Avaliação idempotente por `(user, achievement, tier)`. |

## 8. Contadores
`user_counters (user_id, metric, value)` atualizados no passo 8 pela própria transação (métricas da tentativa) ou por consumidores de eventos (cursos, sequência, conversas). Métricas `mastery:<prefixo>` são calculadas por consulta a `skill_mastery`.

## 9. Dados
`achievement_definitions` (= `medal_definitions`), `achievement_tiers` (= `medal_levels`), `user_achievements` (= `user_medals`), `achievement_events` (= `medal_events`), `user_counters` em DB-002 [GAM].

## 10. Contratos
`GET /achievements`, `GET /achievements/:id`, `PATCH /achievements/:id/seen` (aliases DS: `/medals`, `/medals/:id`, `/medals/:id/seen`). `AchievementDelta` em `POST /attempts` (formato DS):
```ts
type AchievementDelta = { medal_id: string; level_from: number; level_to: number; state: 'new'|'evolving'; xp: number; unlocked_at: Iso };
```

## 11. Componente visual (front)
`<Medal category tier state size />` em SVG vetorial 32–320 px conforme anatomia DS: símbolo (traço branco 2,2 px, grade 24), face (gradiente radial), aro (cor→prata→ouro→ouro+roxo), asas (LV-2+), fita em V (LV-2+), selo "LV-n" (some < 56 px), coroa (LV-6/7), halo (LV-5+), raios (LV-7). Animação de evolução 800 ms (antigo cresce e some, novo assenta com overshoot); `prefers-reduced-motion` → só troca de estado. `aria-label` "Medalha {nome}, nível {n} ({tier}), {estado}". Grid responsivo do DS (2/3/4/5+ colunas).

## 12. Fluxo
```mermaid
sequenceDiagram
  participant P as Passo 8 (tx)
  participant C as user_counters
  participant A as achievements
  P->>C: incrementa métricas da tentativa
  P->>A: avalia conquistas ligadas às métricas alteradas
  A->>A: novos tiers? grava user_achievements + achievement_events + xp_events
  A-->>P: AchievementDelta[]
  P->>P: outbox achievement.tier_up (EVT-011)
```

## 13. Segurança
Escrita só servidor; aluno lê o próprio. Perfil público de conquistas fora da v1.

## 14. Dependências
GAM-001, LEARN-001, LEARN-004, ARCH-004, LAB-003/005 (métricas de programação e idiomas).

## 15. Critérios de aceitação
- Catálogo §5 carregado por seed; `GET /achievements` devolve 7 grupos com contagem "x/y níveis" (DS Biblioteca).
- Aluno com 49 corretas que acerta a 50ª recebe `questoes.mestre` 3→4, `state=evolving`, +250 XP, evento de histórico.
- Abrir detalhe chama `seen` e o estado vira `unlocked`.
- Componente renderiza os 7 tiers × 7 categorias × 5 estados sem erro (teste visual).

## 16. Testes
Unit da avaliação de tiers (saltos múltiplos, limiares versionados); integração passo 8; teste visual (Playwright screenshot) do `<Medal>`; a11y (axe).

## 17. Pendências
Medalhas para Português, Biologia, Física, Química (categorias por disciplina, PEND-002); imagem de referência (PEND-003); recompensas além de XP.
