# API-002 — Contratos (fonte única)

## 1. Objetivo
Único lugar com contratos HTTP. Implementação: `packages/contracts/src/api/<secao>.ts` (Zod), gerando OpenAPI (ADR-013). Convenções em API-001.

## 2. Status atual
PROPOSTA DE ARQUITETURA. Rotas da spec DS etapa 1 (`POST /attempts`, `/code/*`, `/medals*`) marcadas com **[DS]**; demais propostas.

Seções: [CORE] (esta parte) · [QBK] 3 · [LEARN] 4 · [AI] 5 · [GAM] 6 (`/medals*` → `/achievements*`) · [LAB] 7–8 (`/code/*`).

## 3. Índice de rotas [CORE]
| Método | Rota | Auth | Descrição |
|---|---|---|---|
| GET | `/me` | aluno | perfil + settings + papéis + resumo de status (energia/XP vêm de [GAM]) |
| PATCH | `/me` | aluno | atualiza perfil |
| PATCH | `/me/settings` | aluno | atualiza preferências |
| POST | `/me/onboarding` | aluno | conclui onboarding |
| POST | `/me/consents` | aluno | registra consentimento |
| GET | `/subjects` | público | disciplinas ativas |
| GET | `/trails?subject=` | público | trilhas publicadas |
| GET | `/courses/:idOrSlug` | público | curso com unidades/módulos (progresso se autenticado, [LEARN]) |
| GET | `/modules/:idOrSlug` | aluno | módulo com aulas e avaliação |
| GET | `/lessons/:idOrSlug` | aluno | aula com passos e atividades públicas |
| GET | `/activities/:idOrSlug` | aluno | atividade (versão pública, sem gabarito) |
| POST | `/attempts` **[DS]** | aluno | envia tentativa de qualquer atividade |
| GET | `/attempts/:id` | aluno (dono) | tentativa (inclui estado de correção assíncrona) |
| GET | `/attempts?activity_id=&limit=&cursor=` | aluno | histórico próprio |
| GET | `/feature-flags` | aluno | flags ativas para o usuário |

Autenticação (cadastro, login, OAuth Google/Apple, recuperar senha) usa o SDK do Supabase Auth diretamente; sem rotas próprias (SEC-001).

## 4. Tipos compartilhados
```ts
type Uuid = string; type Iso = string;
type Subject = { id: Uuid; slug: string; name: string; color_token: string };
type ActivityType = string; // enum fechado em QBK-001
type Feedback = { explanation_md: string; errors?: { code: string; message: string; path?: string }[] };
```

## 5. Perfil
```ts
// GET /me → 200
type MeResponse = {
  id: Uuid; display_name: string; avatar_url: string | null;
  timezone: string; locale: string; onboarding_completed: boolean;
  roles: ('student'|'editor'|'reviewer'|'admin')[];
  settings: UserSettings;
  is_minor: boolean;                  // derivado de birth_year (SEC-002)
};
type UserSettings = {
  daily_goal_xp: 20|30|50|80; day_cutoff_hour: number;
  reminder_enabled: boolean; reminder_time: string; // "HH:MM"
  sound_enabled: boolean; reduce_motion: boolean;
  theme: 'light'|'dark'|'system'; interests: string[];
};
// PATCH /me  body: Partial<{ display_name; avatar_url; timezone; locale }> → 200 MeResponse
// PATCH /me/settings body: Partial<UserSettings> → 200 UserSettings
// POST /me/onboarding body:
type OnboardingRequest = { interests: string[] /* subject slugs, 1..9 */; daily_goal_xp: 20|30|50|80; birth_year?: number; display_name?: string };
// → 200 { next_best_action: NextBestAction | null }  (NextBestAction definido em [LEARN])
// POST /me/consents body: { kind: 'terms'|'privacy'|'ai_processing'|'guardian'|'marketing'; version: string; granted: boolean } → 201
```

## 6. Catálogo
```ts
// GET /courses/:idOrSlug → 200
type CourseDetail = {
  id: Uuid; slug: string; title: string; description: string | null;
  subject: Subject; level: 'iniciante'|'intermediario'|'avancado'; glyph: string | null;
  units: { id: Uuid; title: string; position: number;
    modules: { id: Uuid; slug: string; title: string; position: number; difficulty: 1|2|3|4|5;
               estimated_minutes: number; is_optional: boolean;
               progress?: ModuleProgress /* [LEARN] */ }[] }[];
};
// GET /lessons/:idOrSlug → 200
type LessonDetail = {
  id: Uuid; slug: string; title: string; module_id: Uuid; estimated_minutes: number; energy_cost: number;
  steps: { id: Uuid; position: number; kind: 'explanation'|'interactive'|'activity';
           content: unknown /* QBK-001 */; activity?: ActivityPublic }[];
};
type ActivityPublic = {
  id: Uuid; slug: string; type: ActivityType; version_id: Uuid; version: number;
  difficulty: 1|2|3|4|5; content: unknown /* sem gabarito nem testes ocultos */;
  xp_reward: number; estimated_seconds: number | null;
};
```
Erros: `ERR-NOT-FOUND`, `ERR-CONTENT-LOCKED` (aula bloqueada).

## 7. Tentativas **[DS]**
```ts
// POST /attempts   headers: Idempotency-Key: <uuid>
type SubmitAttemptRequest = {
  activity_id: Uuid;
  activity_version_id: Uuid;           // BR-CORE-004
  context: 'lesson'|'assessment'|'review'|'practice'|'daily_quest'|'lab';
  context_ref_id?: Uuid;
  response: unknown;                   // schema por activity_type (QBK-001); ≤ 64 KB
  duration_ms: number;                 // tempo ativo medido no cliente
  client_info?: { app_version: string; platform: 'web'|'pwa' };
};
// 200 (correção síncrona) | 202 (assíncrona: código, redação, fala)
type SubmitAttemptResponse = {
  attempt_id: Uuid;
  status: 'graded'|'pending'|'rejected';
  grading?: { score: number; is_correct: boolean; feedback: Feedback; correct_answer?: unknown /* só se política do tipo permitir */ };
  rewards?: RewardsDelta;              // [GAM]: { xp, bonus[], energy, streak, level_up? }
  mastery?: { skill_code: string; before: number; after: number }[];  // [LEARN]
  achievements?: AchievementDelta[];   // [GAM]; formato DS: { medal_id, level_from, level_to, state, xp, unlocked_at }
  progress?: ProgressDelta;            // [LEARN]
  job_id?: Uuid;                       // quando 202
};
```
Regras: BR-CORE-001..007, BR-GAM-002/003. Fluxo: ARCH-004 §3.
Erros: `ERR-VALIDATION`, `ERR-IDEMPOTENCY-CONFLICT`, `ERR-ACTIVITY-VERSION-MISMATCH`, `ERR-CONTENT-LOCKED`, `ERR-ENERGY-INSUFFICIENT`, `ERR-SUSPECT-ATTEMPT`, `ERR-PAYLOAD-TOO-LARGE`, `ERR-RATE-LIMITED`.
Rate limit: 60/min por usuário.

```ts
// GET /attempts/:id → 200
type AttemptDetail = SubmitAttemptResponse & { activity_id: Uuid; created_at: Iso; graded_at: Iso | null };
```

## 8. Feature flags
```ts
// GET /feature-flags → 200 { flags: Record<string, boolean> }
```

## 9. Critérios de aceitação
- OpenAPI gerado de `packages/contracts` sem diferença em relação a este doc (revisão em PR).
- `POST /attempts` cumpre os critérios de ARCH-004 §7.
- Nenhuma resposta de aluno contém `answer_key` ou testes ocultos (teste de snapshot por tipo).

## 10. Testes
Contrato (Zod) por rota; e2e Playwright: onboarding → abrir aula → responder → ver feedback.

---

## 11. [QBK] Banco de questões e sessões (Parte 3)

### 11.1 Índice
| Método | Rota | Auth | Descrição |
|---|---|---|---|
| POST | `/sessions` | aluno | cria sessão (QBK-003) |
| GET | `/sessions/:id` | dono | sessão com itens e progresso |
| POST | `/sessions/:id/finish` | dono | encerra; devolve resumo |
| POST | `/activities/:id/reports` | aluno | relata problema (BR-QBK-004) |
| GET | `/admin/activities?status=&subject=&skill=&q=&cursor=` | editor | lista para edição |
| POST | `/admin/activities` | editor | cria atividade (draft, versão 1) |
| GET | `/admin/activities/:id` | editor | atividade + versões (inclui gabarito) |
| POST | `/admin/activities/:id/versions` | editor | nova versão |
| POST | `/admin/activities/:id/submit` | editor | draft → in_review |
| POST | `/admin/activities/:id/publish` | reviewer | publica versão (validações QBK-001 §10) |
| POST | `/admin/activities/:id/archive` | reviewer | arquiva |
| GET | `/admin/reports?status=open` | reviewer | fila de relatos |
| PATCH | `/admin/reports/:id` | reviewer | aceita/rejeita |

### 11.2 Sessões
```ts
// POST /sessions   headers: Idempotency-Key
type CreateSessionRequest =
  | { mode: 'lesson'; lesson_id: Uuid }
  | { mode: 'assessment'; module_id: Uuid }
  | { mode: 'practice'; skill_codes?: string[]; size?: number /* 5..20, padrão 10 */ }
  | { mode: 'review'; size?: number /* ≤ 20 */ }
  | { mode: 'daily_quest'; quest_id: Uuid };
type SessionResponse = {
  session_id: Uuid; mode: CreateSessionRequest['mode']; status: 'active'|'completed'|'abandoned';
  items: { position: number; activity: ActivityPublic; answered: boolean; is_correct: boolean | null }[];
  energy_spent: number;                 // GAM-001
  started_at: Iso;
};
// 201 SessionResponse
// Erros: ERR-CONTENT-LOCKED, ERR-ENERGY-INSUFFICIENT, ERR-POOL-EMPTY, ERR-VALIDATION

// POST /sessions/:id/finish → 200
type SessionSummary = {
  session_id: Uuid; score: number; correct: number; total: number; duration_ms: number;
  xp_total: number; mastery: { skill_code: string; before: number; after: number }[];
  achievements: AchievementDelta[];     // [GAM]
  next_best_action: NextBestAction | null; // [LEARN]
};
```
Itens com retry (BR-QBK-002) são acrescentados pelo servidor na resposta de `POST /attempts` (`progress.retry_position`).

### 11.3 Relatos
```ts
// POST /activities/:id/reports → 201 { id }
type ReportRequest = { version_id: Uuid; reason: 'wrong_key'|'unclear'|'typo'|'media'|'other'; message?: string /* ≤ 1000 */ };
// 409 se o usuário já relatou esta atividade
```

### 11.4 Admin de atividades
```ts
type ActivityDraft = {
  slug: string; subject_slug: string; type: ActivityType;
  difficulty: 1|2|3|4|5; skills: { code: string; weight?: number }[];
  content: unknown; answer_key: unknown; grading: unknown;   // schemas por tipo (QBK-001 §5)
  xp_reward?: number; xp_first_try_bonus?: number; estimated_seconds?: number;
  tags?: string[]; bloom_level?: string; language?: string;
};
// POST /admin/activities body ActivityDraft → 201 { id, version_id }
// POST /admin/activities/:id/versions body Omit<ActivityDraft,'slug'|'subject_slug'|'type'> → 201 { version_id, version }
// POST /admin/activities/:id/publish body { version_id } → 200 { published_version: number }
//   Erros: ERR-ACTIVITY-SCHEMA, ERR-ACTIVITY-NO-SKILL, ERR-ACTIVITY-NO-EXPLANATION, ERR-ACTIVITY-KEY-INVALID,
//          ERR-ACTIVITY-MEDIA, ERR-ACTIVITY-REFERENCE-FAILS, ERR-FORBIDDEN
```

---

## 12. [LEARN] Aprendizagem (Parte 4)

### 12.1 Índice
| Método | Rota | Auth | Descrição |
|---|---|---|---|
| GET | `/me/mastery?subject=` | aluno | domínio por habilidade (LEARN-001) |
| GET | `/me/mastery/:skill_code` | aluno | detalhe + histórico (30 pontos) |
| GET | `/me/next-actions` | aluno | ações ranqueadas (LEARN-002) |
| POST | `/me/next-actions/feedback` | aluno | aceitou/dispensou |
| GET | `/me/trails` | aluno | trilhas seguidas + progresso |
| POST | `/me/trails` | aluno | seguir trilha `{ trail_id }` |
| GET | `/me/trails/:trail_id/plan` | aluno | nós do PathMap (LEARN-003) |
| POST | `/me/trails/:trail_id/placement` | aluno | inicia nivelamento → cria sessão `practice` |
| GET | `/me/progress/courses/:course_id` | aluno | progresso detalhado (LEARN-004) |
| GET | `/me/reviews/summary` | aluno | vencidos hoje, amanhã, retenção média (LEARN-005) |

### 12.2 Tipos
```ts
type MasteryLevel = 'not_started'|'learning'|'practicing'|'mastered'|'needs_review';
type SkillMastery = { skill_code: string; name: string; subject_slug: string; mastery: number; effective_mastery: number; level: MasteryLevel; n: number; last_seen_at: Iso | null };
// GET /me/mastery → 200 { data: SkillMastery[] }
// GET /me/mastery/:skill_code → 200 SkillMastery & { history: { at: Iso; mastery: number }[]; prerequisites: SkillMastery[] }

// NextBestAction: definido em LEARN-002 §6
// GET /me/next-actions → 200 { actions: NextBestAction[]; computed_at: Iso }
// POST /me/next-actions/feedback body { type; target; outcome: 'accepted'|'dismissed' } → 204

type TrailNode = { position: number; kind: 'module'|'remediation'|'assessment_skip'; module?: { id: Uuid; title: string; difficulty: number };
  skill_codes?: string[]; state: 'completed'|'current'|'available'|'locked'|'optional'|'skipped_mastered'; requires?: { id: Uuid; title: string } };
// GET /me/trails/:trail_id/plan → 200 { trail: { id; title; subject: Subject }; nodes: TrailNode[]; percent: number; eta_days: number | null }
// POST /me/trails/:trail_id/placement → 201 SessionResponse (API-002 §11.2) | 409 ERR-PLACEMENT-DONE

// ModuleProgress: definido em LEARN-004 §5
// ProgressDelta: definido em LEARN-004 §5 (devolvido em POST /attempts.progress)
// GET /me/reviews/summary → 200 { due_today: number; due_tomorrow: number; overdue: number; avg_retention: number; daily_cap: number }
```

---

## 13. [AI] Inteligência artificial (Parte 5)

### 13.1 Índice
| Método | Rota | Auth | Descrição |
|---|---|---|---|
| POST | `/tutor/conversations` | aluno | abre conversa `{ lesson_id?, activity_id?, attempt_open_id? }` |
| POST | `/tutor/conversations/:id/messages` | dono | envia mensagem; resposta **SSE** |
| GET | `/tutor/conversations/:id` | dono | histórico |
| POST | `/tutor/messages/:id/feedback` | dono | `{ value: 1 | -1 }` |
| POST | `/attempts/:id/explanation` | dono | explicação personalizada (AI-005) |
| GET | `/me/stats?range=7d|30d|all` | aluno | métricas (AI-005 §4) |
| GET | `/me/insights` | aluno | insight semanal |
| GET | `/me/ai-usage` | aluno | uso e limite do dia |
| GET | `/essay/prompts?rubric=` | aluno | temas de redação (atividades `essay` publicadas) |
| POST | `/essays` | aluno | cria redação `{ activity_id, rubric_id, title? }` |
| POST | `/essays/:id/versions` | dono | nova versão `{ text }` |
| GET | `/essays/:id` | dono | versões + correções |
| POST | `/admin/ai/generate` | editor | cria job de geração |
| GET | `/admin/ai/generate/:job_id` | editor | itens + relatórios |
| POST | `/admin/ai/generate/:job_id/items/:item_id/accept` | editor | vira atividade `draft` |
| POST | `/admin/ai/generate/:job_id/items/:item_id/discard` | editor | descarta |

### 13.2 Tutor
```ts
// POST /tutor/conversations/:id/messages   body:
type TutorMessageRequest = { content: string /* ≤ 1000 */; want: 'hint'|'explain'|'question' };
// resposta: text/event-stream
// event: token   data: { t: string }
// event: done    data: { message_id: Uuid; citations: { n: number; title: string; lesson_id?: Uuid }[]; hint_level: 0|1|2|3; usage_left: number }
// event: error   data: { code: 'ERR-AI-QUOTA'|'ERR-AI-CONSENT'|'ERR-AI-MODERATION'|'ERR-UPSTREAM-AI'; message: string }
```

### 13.3 Explicações e estatísticas
```ts
// POST /attempts/:id/explanation → 200 PersonalExplanation (AI-005 §3) | 409 ERR-NOT-APPLICABLE
type MeStats = {
  range: '7d'|'30d'|'all';
  totals: { xp: number; minutes: number; attempts: number; accuracy: number };
  by_day: { day: string; xp: number; minutes: number }[];
  by_subject: { subject_slug: string; accuracy: number; mastered_skills: number; at_risk_skills: number }[];
  retention: number; common_mistakes: { misconception_code: string; count: number }[];
};
// GET /me/insights → 200 { week_start: string; lines: [string, string, string]; action?: NextBestAction } | 204
// GET /me/ai-usage → 200 { calls_today: number; calls_limit: number; features: Record<string, { used: number; limit: number }> }
```

### 13.4 Redação
```ts
// POST /essays/:id/versions body { text } → 201 { version_id, version, word_count }
// Correção: POST /attempts { activity_id (essay), response: { essay_version_id }, context: 'practice' } → 202 { attempt_id, job_id }
// GET /essays/:id → 200 { id; rubric_id; versions: { id; version; word_count; created_at; grade?: EssayGrade }[] }
// EssayGrade: AI-004 §7
```

### 13.5 Geração (admin)
```ts
type GenerateRequest = { skill_codes: string[]; type: ActivityType; difficulty: 1|2|3|4|5; count: number /* 1..20 */; style?: string; language?: string };
// POST /admin/ai/generate → 202 { job_id }
// GET /admin/ai/generate/:job_id → 200 { status; items: { id; draft: ActivityDraft; report: ValidationReport; score: number; status: string }[] }
// accept → 201 { activity_id } (status draft, origin ai)
```

---

## 14. [GAM] Gamificação (Parte 6)

### 14.1 Índice
| Método | Rota | Auth | Descrição |
|---|---|---|---|
| GET | `/me/game` | aluno | XP, nível, faixa, energia, sequência, meta e desafios do dia (contadores do topo) |
| GET | `/me/quests` | aluno | desafios diários e tempo até renovar |
| GET | `/achievements` (alias `/medals`) **[DS]** | aluno | catálogo + progresso agrupado por categoria |
| GET | `/achievements/:id` (alias `/medals/:id`) **[DS]** | aluno | detalhe, tiers e histórico |
| PATCH | `/achievements/:id/seen` (alias `/medals/:id/seen`) **[DS]** | aluno | limpa `new`/`evolving` |

### 14.2 Tipos
```ts
// GET /me/game → 200
type GameState = {
  xp_total: number; level: number; rank: 'curioso'|'pensador'|'analista'|'mestre'; xp_into_level: number; xp_for_next: number;
  energy: { value: number; max: 25; next_refill_at: Iso | null };
  streak: { current: number; longest: number; today_done: boolean };
  daily_goal: { goal: 20|30|50|80; xp_today: number; reached: boolean };
  quests: Quest[]; quests_reset_at: Iso;
};
type Quest = { id: string; title: string; icon: 'xp'|'flame'|'bolt'|'medal'; progress: number; target: number; reward_xp: number; completed: boolean };
// RewardsDelta (em POST /attempts.rewards): GAM-001 §11
// AchievementDelta (em POST /attempts.achievements): GAM-002 §10

// GET /achievements → 200
type AchievementSummary = {
  id: string; category: string; name: string; description: string; symbol: string;
  tier: number; tier_name: string | null; rarity: 'comum'|'rara'|'epica'|'lendaria' | null;
  state: 'locked'|'progress'|'new'|'evolving'|'unlocked';
  value: number; next_threshold: number | null; progress: number; next_xp: number | null;
};
type AchievementsResponse = { groups: { category: string; name: string; done_tiers: number; total_tiers: number; items: AchievementSummary[] }[] };
// GET /achievements/:id → 200 AchievementSummary & { tiers: { tier: number; name: string; threshold: number; xp: number; reached_at: Iso | null }[]; history: { tier: number; at: Iso; xp: number }[] }
// PATCH /achievements/:id/seen → 204
```

---

## 15. [LAB] Programação (Parte 7)

### 15.1 Índice
| Método | Rota | Auth | Descrição |
|---|---|---|---|
| POST | `/code/run` **[DS]** | aluno | roda testes visíveis ou entrada personalizada; devolve `job_id` |
| POST | `/code/submit` **[DS]** | aluno | roda visíveis + ocultos; cria tentativa |
| GET | `/code/jobs/:id` **[DS]** | dono | status e saída |
| GET | `/events/stream` | aluno | SSE: `code_job.updated`, `attempt.graded` (LAB-001 BR-LAB-013) |

Blocos (`block_order`) usam `POST /attempts` sem rota própria.

### 15.2 Tipos
```ts
// POST /code/run   headers: Idempotency-Key
type CodeRunRequest = { activity_id: Uuid; version_id: Uuid; language: CodeLanguage; code: string; custom_input?: string };
// → 202 { job_id: Uuid }
// POST /code/submit  headers: Idempotency-Key
type CodeSubmitRequest = { activity_id: Uuid; version_id: Uuid; language: CodeLanguage; code: string; context: 'lesson'|'practice'|'lab'; context_ref_id?: Uuid };
// → 202 { job_id: Uuid; attempt_id: Uuid }

// GET /code/jobs/:id → 200
type CodeJob = {
  id: Uuid; kind: 'run'|'submit'|'custom_input'; language: CodeLanguage;
  status: 'queued'|'running'|'compiled'|'compile_error'|'executed'|'passed'|'submitted'|'failed'|'error';
  queue_position?: number;
  compile_output?: string;
  tests: { id: string; hidden: boolean; verdict: 'ok'|'wrong_answer'|'runtime_error'|'time_limit'|'memory_limit'|'output_limit';
           input?: string; stdout?: string; expected?: string; stderr?: string; time_ms?: number; memory_kb?: number }[]; // campos opcionais ausentes em ocultos
  summary: { visible_passed: number; visible_total: number; hidden_passed?: number; hidden_total?: number };
  attempt?: SubmitAttemptResponse;      // quando kind = submit e status final
};
// Erros: ERR-PAYLOAD-TOO-LARGE, ERR-RATE-LIMITED (BR-LAB-017), ERR-RUNNER-UNAVAILABLE (UI "PRÉVIA"), ERR-VALIDATION (linguagem não permitida)
```

---

## 16. [LAB-LANG] Idiomas e mídia (Parte 8)

| Método | Rota | Auth | Descrição |
|---|---|---|---|
| POST | `/media/upload-url` | aluno | URL assinada para áudio `{ purpose, mime, duration_ms }` → `{ audio_submission_id, upload_url, expires_at }` |
| GET | `/vocab/due?language=` | aluno | itens de vocabulário vencidos/novos do dia (LEARN-005 `vocab`) |
| GET | `/conversation-scenarios?language=&cefr=` | aluno | catálogo |
| POST | `/conversations` | aluno | `{ scenario_id, mode }` → `{ conversation_id, ai_first_turn: { text, tts_url? } }` |
| POST | `/conversations/:id/turns` | dono | `{ text } | { audio_submission_id }` → `{ user_transcript?, ai: { text, tts_url? }, objectives_met: string[], turns_left: number }` |
| POST | `/conversations/:id/finish` | dono | → `{ evaluation: { objectives: number; grammar: number; vocabulary: number; fluency: number; corrections: { said: string; better: string; why: string }[] }, rewards: RewardsDelta, achievements: AchievementDelta[] }` |

`speaking`: `POST /attempts { response: { audio_submission_id } }` → 202; resultado em `GET /attempts/:id` com
```ts
type SpeakingFeedback = { transcript: string; comprehension: number; pronunciation?: { accuracy: number; fluency: number; completeness: number; words: { word: string; score: number }[] } };
```
Erros: `ERR-MIC-UNAVAILABLE` não existe na API (tratado no cliente como pular); `ERR-AUDIO-INVALID` (422) para MIME/duração inválidos.

## 17. [LAB-SUBJ] Português, biologia, física, química (Parte 8)
Sem rotas novas: todos os tipos usam `POST /attempts` com `response` conforme schemas em LAB-006..009. Recursos de apoio:

| Método | Rota | Auth | Descrição |
|---|---|---|---|
| GET | `/reading-passages/:id` | aluno | texto-base |
| GET | `/diagrams/:id` | aluno | diagrama público (sem rótulos das regiões) |
| GET | `/chemistry/elements` | público | tabela periódica (cache longo) |

---

## 18. [SEC] Privacidade e [DATA] telemetria (Parte 9)

| Método | Rota | Auth | Descrição |
|---|---|---|---|
| POST | `/me/data-export` | aluno | cria pedido de exportação → 202 `{ request_id }` |
| GET | `/me/data-requests` | aluno | pedidos e links (export pronto: URL assinada 7 dias) |
| DELETE | `/me` | aluno | agenda exclusão (carência 15 dias) → 202 `{ request_id, scheduled_for }` |
| POST | `/me/delete/cancel` | aluno | cancela exclusão agendada |
| POST | `/guardian/consent-requests` | aluno (criança) | `{ guardian_email, scopes[] }` → envia e-mail ao responsável |
| GET | `/guardian/consents/:token` | público (token) | página de decisão |
| POST | `/guardian/consents/:token` | público (token) | `{ decision: 'grant'|'deny', scopes[] }` |
| POST | `/telemetry` | aluno | lote ≤ 50 eventos `{ events: { type, occurred_at, session_id, payload }[] }` → 204 |

Erros: `ERR-CONSENT-TOKEN-INVALID` (410, expirado/usado), `ERR-REQUEST-PENDING` (409, já existe pedido igual em andamento).
