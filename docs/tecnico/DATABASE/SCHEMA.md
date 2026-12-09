> **Nota de alinhamento (2026-12-08):** o projeto usa MongoDB + autenticação JWT própria, não Supabase/Postgres. Leia este arquivo como modelo lógico (entidades, campos, regras de acesso); a implementação segue `src/lib/db.ts` e `src/lib/auth.ts`. Ver `../ALINHAMENTO-CODIGO.md`.

# DB-002 — Modelo de dados (fonte única de schema)

## 1. Objetivo
Único lugar com SQL do EstudaAI. Outros docs citam `DB-002 §<seção>`.

## 2. Status atual
PROPOSTA DE ARQUITETURA. Nenhuma tabela existe. Nomes da spec DS (`medal_definitions`, `medal_levels`, `user_medals`, `medal_events`) serão mapeados na seção [GAM] (Parte 6) para `achievement_*` (ADR-016).

Seções: [CORE] (esta parte) · [QBK] Parte 3 · [LEARN] Parte 4 · [AI] Parte 5 · [GAM] Parte 6 · [LAB] Partes 7–8 · [ANALYTICS] Parte 9. Partes seguintes **acrescentam** seções; não editam as anteriores sem migration nova.

## 3. ER — núcleo
```mermaid
erDiagram
  profiles ||--|| user_settings : tem
  profiles ||--o{ user_roles : tem
  profiles ||--o{ consents : registra
  subjects ||--o{ trails : agrupa
  trails ||--o{ trail_courses : ordena
  courses ||--o{ trail_courses : participa
  subjects ||--o{ courses : classifica
  courses ||--o{ units : contem
  units ||--o{ modules : contem
  modules ||--o{ lessons : contem
  lessons ||--o{ lesson_steps : contem
  subjects ||--o{ skills : classifica
  skills ||--o{ skill_prerequisites : requer
  activities ||--o{ activity_versions : versiona
  activity_versions ||--o{ activity_skills : mede
  skills ||--o{ activity_skills : medida_por
  lesson_steps }o--o| activities : usa
  modules ||--o| activities : avaliacao
  profiles ||--o{ attempts : envia
  activity_versions ||--o{ attempts : respondida_em
```

## 4. SQL — [CORE]

### 4.1 Extensões e utilitários
```sql
create extension if not exists pgcrypto;
create extension if not exists citext;
create extension if not exists pg_trgm;
create extension if not exists vector;  -- usado em [AI]
create schema if not exists private;    -- funções security definer, sem acesso via API
revoke all on schema private from anon, authenticated;

create or replace function set_updated_at() returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end $$;
```

### 4.2 Identidade
```sql
create table profiles (
  id            uuid primary key references auth.users(id) on delete cascade,
  display_name  text not null check (char_length(display_name) between 1 and 60),
  avatar_url    text,
  birth_year    smallint check (birth_year between 1900 and 2100),  -- define menor de idade (SEC-002)
  timezone      text not null default 'America/Sao_Paulo',          -- IANA (ADR-019)
  locale        text not null default 'pt-BR',
  onboarding_completed_at timestamptz,
  anonymized_at timestamptz,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

create table user_settings (
  user_id          uuid primary key references profiles(id) on delete cascade,
  daily_goal_xp    smallint not null default 30 check (daily_goal_xp in (20,30,50,80)), -- BR-GAM-006
  day_cutoff_hour  smallint not null default 0 check (day_cutoff_hour between 0 and 23),   -- BR-GAM-007
  reminder_enabled boolean not null default true,
  reminder_time    time not null default '19:00',
  sound_enabled    boolean not null default true,
  reduce_motion    boolean not null default false,
  theme            text not null default 'system' check (theme in ('light','dark','system')),
  interests        text[] not null default '{}',   -- slugs de subjects (onboarding)
  updated_at       timestamptz not null default now()
);

create table user_roles (
  user_id uuid not null references profiles(id) on delete cascade,
  role    text not null check (role in ('student','editor','reviewer','admin')),
  granted_by uuid references profiles(id),
  granted_at timestamptz not null default now(),
  primary key (user_id, role)
);

create table consents (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null references profiles(id) on delete cascade,
  kind       text not null check (kind in ('terms','privacy','ai_processing','guardian','marketing')),
  version    text not null,
  granted    boolean not null,
  granted_by_guardian boolean not null default false,
  created_at timestamptz not null default now()
);
create index on consents(user_id, kind, created_at desc);
```

### 4.3 Catálogo
```sql
create table subjects (
  id    uuid primary key default gen_random_uuid(),
  slug  text unique not null,          -- matematica, logica, ciencia, programacao, idiomas, portugues, biologia, fisica, quimica
  name  text not null,
  color_token text not null,           -- token do DS, ex. color.primary.500 (P4: idiomas = color.ext.languages)
  sort_order smallint not null default 0,
  is_active  boolean not null default true
);

create table courses (
  id          uuid primary key default gen_random_uuid(),
  slug        text unique not null,
  subject_id  uuid not null references subjects(id),
  title       text not null,
  description text,
  level       text not null check (level in ('iniciante','intermediario','avancado')),
  glyph       text,                     -- ex. "x²" (DS)
  status      text not null default 'draft' check (status in ('draft','published','archived')),
  published_at timestamptz,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
create index on courses(subject_id) where status = 'published';

create table trails (
  id         uuid primary key default gen_random_uuid(),
  slug       text unique not null,
  subject_id uuid not null references subjects(id),
  title      text not null,
  kind       text not null default 'static' check (kind in ('static','dynamic')), -- LEARN-003
  status     text not null default 'draft' check (status in ('draft','published','archived')),
  created_at timestamptz not null default now()
);

create table trail_courses (
  trail_id  uuid not null references trails(id) on delete cascade,
  course_id uuid not null references courses(id),
  position  smallint not null,
  primary key (trail_id, course_id),
  unique (trail_id, position)
);

create table units (
  id        uuid primary key default gen_random_uuid(),
  course_id uuid not null references courses(id) on delete cascade,
  title     text not null,
  position  smallint not null,
  unique (course_id, position)
);

create table modules (
  id         uuid primary key default gen_random_uuid(),
  unit_id    uuid not null references units(id) on delete cascade,
  slug       text unique not null,
  title      text not null,
  position   smallint not null,
  difficulty smallint not null check (difficulty between 1 and 5),
  estimated_minutes smallint not null,
  is_optional boolean not null default false,          -- DS: "Opcional"
  assessment_activity_id uuid,                         -- FK adicionada em [QBK]
  unique (unit_id, position)
);

create table lessons (
  id         uuid primary key default gen_random_uuid(),
  module_id  uuid not null references modules(id) on delete cascade,
  slug       text unique not null,
  title      text not null,
  position   smallint not null,
  estimated_minutes smallint not null,
  energy_cost smallint not null default 1 check (energy_cost >= 0),  -- BR-GAM-002
  unique (module_id, position)
);

create table lesson_steps (
  id          uuid primary key default gen_random_uuid(),
  lesson_id   uuid not null references lessons(id) on delete cascade,
  position    smallint not null,
  kind        text not null check (kind in ('explanation','interactive','activity')),
  content     jsonb not null default '{}',   -- markdown/blocos; schema Zod em QBK-001
  activity_id uuid,                           -- FK adicionada em [QBK]
  unique (lesson_id, position),
  check ((kind = 'activity') = (activity_id is not null))
);
```

### 4.4 Habilidades
```sql
create table skills (
  id         uuid primary key default gen_random_uuid(),
  code       text unique not null check (code ~ '^[a-z0-9]+(\.[a-z0-9-]+)+$'), -- prog.io.ler-e-escrever-inteiro
  subject_id uuid not null references subjects(id),
  name       text not null,
  description text,
  is_active  boolean not null default true
);

create table skill_prerequisites (
  skill_id    uuid not null references skills(id) on delete cascade,
  requires_id uuid not null references skills(id) on delete cascade,
  primary key (skill_id, requires_id),
  check (skill_id <> requires_id)
);
```

### 4.5 Atividades (base; detalhe de conteúdo em [QBK])
```sql
create table activities (
  id         uuid primary key default gen_random_uuid(),
  slug       text unique not null,               -- act_prog_002_dobro
  subject_id uuid not null references subjects(id),
  type       text not null,                      -- lista fechada em QBK-001; check adicionado em [QBK]
  current_version_id uuid,                       -- FK abaixo
  status     text not null default 'draft' check (status in ('draft','in_review','published','archived')),
  origin     text not null default 'human' check (origin in ('human','ai','imported')),
  created_by uuid references profiles(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table activity_versions (
  id           uuid primary key default gen_random_uuid(),
  activity_id  uuid not null references activities(id) on delete cascade,
  version      integer not null,
  difficulty   smallint not null check (difficulty between 1 and 5),  -- BR-LEARN-002
  content      jsonb not null,           -- enunciado, opções, testes… (schema por tipo, QBK-001)
  answer_key   jsonb not null,           -- gabarito; nunca exposto ao cliente (DB-003)
  grading      jsonb not null,           -- {modo, tolerancia, rubrica…}
  xp_reward    smallint not null default 10 check (xp_reward >= 0),     -- BR-GAM-005
  xp_first_try_bonus smallint not null default 0,
  estimated_seconds integer,
  min_plausible_ms  integer not null default 1500,  -- BR-CORE-006
  created_at   timestamptz not null default now(),
  unique (activity_id, version)
);
alter table activities add constraint activities_current_version_fk
  foreign key (current_version_id) references activity_versions(id);

create table activity_skills (
  activity_version_id uuid not null references activity_versions(id) on delete cascade,
  skill_id   uuid not null references skills(id),
  weight     real not null default 1 check (weight > 0 and weight <= 1),
  primary key (activity_version_id, skill_id)
);

alter table modules add constraint modules_assessment_fk
  foreign key (assessment_activity_id) references activities(id);
alter table lesson_steps add constraint lesson_steps_activity_fk
  foreign key (activity_id) references activities(id);
```

### 4.6 Tentativas
```sql
create table attempts (
  id                  uuid primary key default gen_random_uuid(),
  user_id             uuid not null references profiles(id) on delete cascade,
  activity_id         uuid not null references activities(id),
  activity_version_id uuid not null references activity_versions(id),  -- BR-CORE-004
  context             text not null check (context in ('lesson','assessment','review','practice','daily_quest','lab')),
  context_ref_id      uuid,                         -- lesson_id / module_id …
  idempotency_key     text not null,
  response            jsonb not null,               -- payload do cliente (≤ 64 KB, BR-LAB-002)
  status              text not null default 'pending' check (status in ('pending','graded','rejected','error')),
  score               real check (score between 0 and 1),
  is_correct          boolean,
  feedback            jsonb,                        -- explicação, erros (BR-CORE-007)
  duration_ms         integer not null check (duration_ms >= 0),
  is_first_correct    boolean not null default false,  -- BR-CORE-003
  reject_reason       text,
  client_info         jsonb,                        -- versão app, plataforma (sem PII)
  created_at          timestamptz not null default now(),
  graded_at           timestamptz,
  unique (user_id, idempotency_key)                 -- BR-CORE-002
);
create index on attempts(user_id, created_at desc);
create index on attempts(activity_id, created_at desc);
create index on attempts(status) where status = 'pending';
create unique index attempts_first_correct_uq on attempts(user_id, activity_id) where is_first_correct;

create table attempt_regrades (     -- BR-CORE-005
  id          uuid primary key default gen_random_uuid(),
  attempt_id  uuid not null references attempts(id) on delete cascade,
  old_score   real, new_score real,
  reason      text not null,
  actor_id    uuid references profiles(id),
  created_at  timestamptz not null default now()
);
```

### 4.7 Plataforma
```sql
create table domain_events (       -- outbox (ARCH-004)
  id             uuid primary key,              -- uuid v7 gerado na app
  type           text not null,
  version        smallint not null default 1,
  user_id        uuid,
  correlation_id uuid,
  payload        jsonb not null,
  occurred_at    timestamptz not null default now(),
  published_at   timestamptz
);
create index on domain_events(occurred_at) where published_at is null;

create table processed_events (
  consumer   text not null,
  event_id   uuid not null,
  processed_at timestamptz not null default now(),
  primary key (consumer, event_id)
);

create table feature_flags (
  key        text primary key,
  enabled    boolean not null default false,
  rollout_pct smallint not null default 0 check (rollout_pct between 0 and 100),
  allow_user_ids uuid[] not null default '{}',
  updated_at timestamptz not null default now()
);

create table audit_log (
  id         bigint generated always as identity primary key,
  actor_id   uuid,
  action     text not null,             -- ex. activity.publish, role.grant, user.export
  entity     text not null,
  entity_id  text,
  diff       jsonb,
  ip_hash    text,
  created_at timestamptz not null default now()
);
create index on audit_log(entity, entity_id);
```

### 4.8 Triggers
```sql
create trigger t_profiles_upd before update on profiles for each row execute function set_updated_at();
create trigger t_courses_upd  before update on courses  for each row execute function set_updated_at();
create trigger t_activities_upd before update on activities for each row execute function set_updated_at();
-- criar profile + user_settings + role student ao cadastrar (security definer, schema private)
create or replace function private.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into profiles(id, display_name) values (new.id, coalesce(new.raw_user_meta_data->>'name', 'Estudante'));
  insert into user_settings(user_id) values (new.id);
  insert into user_roles(user_id, role) values (new.id, 'student');
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function private.handle_new_user();
```

## 5. Regras de integridade
| Regra | Garantia |
|---|---|
| BR-CORE-002 | `unique(user_id, idempotency_key)` |
| BR-CORE-003 | índice único parcial `attempts_first_correct_uq` |
| BR-CORE-004 | `attempts.activity_version_id` obrigatório; `activity_versions` sem UPDATE (DB-003) |
| BR-LEARN-001 | publicação de atividade exige ≥ 1 `activity_skills` (validado no serviço + trigger em [QBK]) |
| Gabarito | `answer_key` nunca selecionável pelo papel `authenticated` (DB-003) |

## 6. Volumetria estimada (dimensionar INFRA-001)
| Tabela | Crescimento | Estratégia |
|---|---|---|
| attempts | ~50/aluno/dia | particionar por mês (`created_at`) ao passar 50 M linhas |
| domain_events | ~5/tentativa | limpeza após 7 dias |
| audit_log | baixo | retenção 5 anos |

## 7. Critérios de aceitação
- Migrations [CORE] aplicam em banco vazio sem erro.
- Inserir 2 tentativas com mesma `(user_id, idempotency_key)` falha.
- Duas tentativas corretas da mesma atividade: só uma com `is_first_correct = true`.

## 8. Testes
pgTAP ou Vitest+Testcontainers: constraints, trigger de novo usuário, índice parcial de primeira correta.

## 9. Pendências
Seções [QBK], [LEARN], [AI], [GAM], [LAB], [ANALYTICS].

---

## 10. SQL — [QBK] (Parte 3; QBK-001..003)

```sql
-- tipos fechados (QBK-001 §4)
alter table activities add constraint activities_type_ck check (type in (
  'multiple_choice','true_false','drag_and_drop','fill_the_gap','matching','math_problem','logic_challenge',
  'interactive_explanation','short_text','block_order','code_editor','essay','open_response','speaking',
  'listening','diagram_label','numeric_unit','equation_balance','module_assessment'));

alter table activity_versions
  add column tags        text[] not null default '{}',
  add column bloom_level text check (bloom_level in ('remember','understand','apply','analyze','evaluate','create')),
  add column language    text not null default 'pt-BR',
  add column published_at timestamptz,
  add column published_by uuid references profiles(id);
create index on activity_versions using gin (tags);
create index activity_versions_prompt_trgm on activity_versions using gin ((content->>'prompt_md') gin_trgm_ops);

-- itens de avaliação do módulo (composta)
create table assessment_items (
  assessment_activity_id uuid not null references activities(id) on delete cascade,
  activity_id uuid not null references activities(id),
  position    smallint not null,
  weight      real not null default 1,
  primary key (assessment_activity_id, activity_id),
  unique (assessment_activity_id, position)
);

-- estatísticas por item (atualizadas pelo worker em attempt.graded)
create table activity_stats (
  activity_id  uuid primary key references activities(id) on delete cascade,
  attempts     integer not null default 0,
  correct      integer not null default 0,
  first_try_correct integer not null default 0,
  avg_duration_ms integer,
  elo_beta     real not null default 0,        -- dificuldade calibrada (LEARN-001)
  elo_n        integer not null default 0,
  updated_at   timestamptz not null default now()
);

-- relatos de problema em questão (BR-QBK-004)
create table activity_reports (
  id          uuid primary key default gen_random_uuid(),
  activity_id uuid not null references activities(id) on delete cascade,
  version_id  uuid not null references activity_versions(id),
  user_id     uuid not null references profiles(id) on delete cascade,
  reason      text not null check (reason in ('wrong_key','unclear','typo','media','other')),
  message     text check (char_length(message) <= 1000),
  status      text not null default 'open' check (status in ('open','accepted','rejected')),
  created_at  timestamptz not null default now(),
  unique (activity_id, user_id)
);
create index on activity_reports(activity_id) where status = 'open';

-- sessões de prática/revisão/avaliação (QBK-003)
create table practice_sessions (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null references profiles(id) on delete cascade,
  mode       text not null check (mode in ('lesson','assessment','practice','review','daily_quest')),
  ref_id     uuid,                              -- lesson_id / module_id / quest_id
  seed       bigint not null,
  target_skill_ids uuid[] not null default '{}',
  status     text not null default 'active' check (status in ('active','completed','abandoned')),
  score      real,
  energy_spent smallint not null default 0,
  started_at timestamptz not null default now(),
  ended_at   timestamptz
);
create index on practice_sessions(user_id, started_at desc);

create table practice_session_items (
  session_id  uuid not null references practice_sessions(id) on delete cascade,
  position    smallint not null,
  activity_id uuid not null references activities(id),
  version_id  uuid not null references activity_versions(id),
  predicted_p real,                             -- p_i no momento da seleção
  is_retry    boolean not null default false,   -- BR-QBK-002
  primary key (session_id, position)
);
-- attempts.context_ref_id = practice_sessions.id quando context ∈ (practice, review, assessment); validado no serviço
```

RLS [QBK] em DB-003 §9.

---

## 11. SQL — [LEARN] (Parte 4; LEARN-001..005)

```sql
-- parâmetros globais do motor (LEARN-001/002/005), editáveis por admin
create table learning_params (
  key        text primary key,          -- ex.: mastery.n_min, nba.weights, fsrs.desired_retention, reviews.daily_cap
  value      jsonb not null,
  updated_by uuid references profiles(id),
  updated_at timestamptz not null default now()
);

-- LEARN-001
create table skill_mastery (
  user_id   uuid not null references profiles(id) on delete cascade,
  skill_id  uuid not null references skills(id),
  theta     real not null default 0 check (theta between -4 and 4),
  n         integer not null default 0,
  mastery   real not null default 0 check (mastery between 0 and 1),
  level     text not null default 'not_started' check (level in ('not_started','learning','practicing','mastered','needs_review')),
  recent    boolean[] not null default '{}',   -- últimos 3 resultados sem dica (BR-LEARN-006)
  mastered_at timestamptz,
  last_seen_at timestamptz,
  updated_at timestamptz not null default now(),
  primary key (user_id, skill_id)
);
create index on skill_mastery(user_id, level);

create table skill_mastery_history (
  id         bigint generated always as identity primary key,
  user_id    uuid not null references profiles(id) on delete cascade,
  skill_id   uuid not null references skills(id),
  attempt_id uuid not null references attempts(id) on delete cascade,
  theta_before real not null, theta_after real not null,
  mastery_before real not null, mastery_after real not null,
  created_at timestamptz not null default now()
);
create index on skill_mastery_history(user_id, skill_id, created_at desc);

-- LEARN-002
create table next_best_actions (
  user_id     uuid primary key references profiles(id) on delete cascade,
  actions     jsonb not null,                 -- NextBestAction[] ranqueadas
  computed_at timestamptz not null default now(),
  source_event_id uuid
);
create table nba_feedback (
  id         bigint generated always as identity primary key,
  user_id    uuid not null references profiles(id) on delete cascade,
  action_type text not null,
  target     jsonb not null,
  outcome    text not null check (outcome in ('accepted','dismissed')),
  created_at timestamptz not null default now()
);

-- LEARN-003
create table user_trails (
  user_id   uuid not null references profiles(id) on delete cascade,
  trail_id  uuid not null references trails(id),
  is_active boolean not null default true,
  placement_done_at timestamptz,
  started_at timestamptz not null default now(),
  completed_at timestamptz,
  primary key (user_id, trail_id)
);
create table user_trail_plans (
  user_id   uuid not null references profiles(id) on delete cascade,
  trail_id  uuid not null references trails(id),
  position  smallint not null,
  kind      text not null check (kind in ('module','remediation','assessment_skip')),
  module_id uuid references modules(id),
  skill_ids uuid[] not null default '{}',
  state     text not null check (state in ('completed','current','available','locked','optional','skipped_mastered')),
  updated_at timestamptz not null default now(),
  primary key (user_id, trail_id, position)
);

-- LEARN-004
create table lesson_progress (
  user_id   uuid not null references profiles(id) on delete cascade,
  lesson_id uuid not null references lessons(id) on delete cascade,
  state     text not null check (state in ('available','in_progress','completed')),
  steps_done smallint not null default 0,
  started_at timestamptz, completed_at timestamptz,
  primary key (user_id, lesson_id)
);
create table module_progress (
  user_id   uuid not null references profiles(id) on delete cascade,
  module_id uuid not null references modules(id) on delete cascade,
  state     text not null check (state in ('available','in_progress','assessment_pending','completed','skipped_mastered')),
  lessons_completed smallint not null default 0,
  lessons_total     smallint not null,
  assessment_attempts smallint not null default 0,
  assessment_best_score real,
  completed_at timestamptz,
  primary key (user_id, module_id)
);
create table course_progress (
  user_id   uuid not null references profiles(id) on delete cascade,
  course_id uuid not null references courses(id) on delete cascade,
  modules_completed smallint not null default 0,
  modules_total     smallint not null,
  completed_at timestamptz,
  primary key (user_id, course_id)
);
-- ausência de linha = locked/not started; desbloqueio calculado por computeUnlocks (LEARN-004)

-- LEARN-005
create table review_cards (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references profiles(id) on delete cascade,
  unit        text not null check (unit in ('skill','activity','vocab')),
  ref_id      uuid not null,                  -- skill_id / activity_id / vocab_item_id
  state       text not null check (state in ('new','learning','review','relearning','suspended')),
  due         timestamptz not null,
  stability   real not null default 0,
  difficulty  real not null default 0,
  elapsed_days integer not null default 0,
  scheduled_days integer not null default 0,
  reps        integer not null default 0,
  lapses      integer not null default 0,
  last_review timestamptz,
  created_at  timestamptz not null default now(),
  unique (user_id, unit, ref_id)
);
create index on review_cards(user_id, due) where state <> 'suspended';

create table review_logs (
  id         bigint generated always as identity primary key,
  card_id    uuid not null references review_cards(id) on delete cascade,
  attempt_id uuid references attempts(id) on delete set null,
  rating     smallint not null check (rating between 1 and 4),   -- Again..Easy
  state_before text not null,
  stability_before real, difficulty_before real,
  elapsed_days integer not null, scheduled_days integer not null,
  reviewed_at timestamptz not null default now()
);
create index on review_logs(card_id, reviewed_at);
```

---

## 12. SQL — [AI] (Parte 5; AI-001..005)

```sql
-- AI-001
create table ai_prompts (
  task       text not null,
  version    text not null,                     -- v1, v2…
  body       text not null,
  output_schema jsonb,
  is_active  boolean not null default false,
  created_by uuid references profiles(id),
  created_at timestamptz not null default now(),
  primary key (task, version)
);
create unique index ai_prompts_active_uq on ai_prompts(task) where is_active;

create table ai_calls (
  id            uuid primary key default gen_random_uuid(),
  user_id       uuid references profiles(id) on delete set null,
  task          text not null,
  prompt_version text not null,
  model         text not null,
  status        text not null check (status in ('ok','invalid_output','error','blocked','cached')),
  input_tokens  integer not null default 0,
  output_tokens integer not null default 0,
  cost_usd      numeric(10,6) not null default 0,
  latency_ms    integer,
  request_redacted jsonb,                        -- sem PII; apagado após 30 dias (SEC-002)
  response      jsonb,
  correlation_id uuid,
  created_at    timestamptz not null default now()
);
create index on ai_calls(user_id, created_at desc);
create index on ai_calls(task, created_at desc);

create table ai_budgets (                        -- consumo diário agregado (BR-AI-007)
  scope   text not null check (scope in ('user','global')),
  scope_id uuid,                                 -- null para global
  day     date not null,
  calls   integer not null default 0,
  cost_usd numeric(10,4) not null default 0,
  primary key (scope, scope_id, day)
);

create table ai_cache (
  key        text primary key,                   -- sha256(task|prompt_version|input normalizado)
  task       text not null,
  value      jsonb not null,
  expires_at timestamptz not null
);

-- AI-002
create table content_chunks (
  id          uuid primary key default gen_random_uuid(),
  source_kind text not null check (source_kind in ('lesson_step','activity_explanation','activity_hint','glossary')),
  source_id   uuid not null,
  source_version integer,
  subject_id  uuid not null references subjects(id),
  skill_ids   uuid[] not null default '{}',
  lesson_id   uuid references lessons(id),
  text        text not null,
  embedding   vector(768) not null,
  is_active   boolean not null default true,
  created_at  timestamptz not null default now()
);
create index content_chunks_hnsw on content_chunks using hnsw (embedding vector_cosine_ops) where is_active;
create index content_chunks_trgm on content_chunks using gin (text gin_trgm_ops);
create index on content_chunks(subject_id) where is_active;

create table tutor_conversations (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references profiles(id) on delete cascade,
  lesson_id   uuid references lessons(id),
  activity_id uuid references activities(id),
  attempt_open_id uuid references attempts(id),  -- tentativa em aberto (BR-AI-015)
  hint_level  smallint not null default 0 check (hint_level between 0 and 3),
  status      text not null default 'open' check (status in ('open','closed')),
  created_at  timestamptz not null default now()
);
create index on tutor_conversations(user_id, created_at desc);

create table tutor_messages (
  id              uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references tutor_conversations(id) on delete cascade,
  role            text not null check (role in ('user','assistant')),
  content_md      text not null check (char_length(content_md) <= 4000),
  citations       jsonb not null default '[]',   -- [{chunk_id, n}]
  ai_call_id      uuid references ai_calls(id),
  feedback        smallint check (feedback in (-1, 1)),
  created_at      timestamptz not null default now()
);

-- AI-003
create table ai_generation_jobs (
  id          uuid primary key default gen_random_uuid(),
  requested_by uuid not null references profiles(id),
  request     jsonb not null,                    -- skills, type, difficulty, count, style
  status      text not null default 'queued' check (status in ('queued','running','done','failed')),
  created_at  timestamptz not null default now(),
  finished_at timestamptz
);
create table ai_generation_items (
  id          uuid primary key default gen_random_uuid(),
  job_id      uuid not null references ai_generation_jobs(id) on delete cascade,
  draft       jsonb not null,                    -- ActivityDraft
  report      jsonb not null,                    -- ValidationReport
  score       real not null,
  status      text not null default 'pending' check (status in ('pending','discarded_auto','accepted','discarded')),
  activity_id uuid references activities(id),    -- preenchido ao aceitar (vira draft em activities)
  created_at  timestamptz not null default now()
);

-- AI-004
create table essay_rubrics (
  id    text primary key,                        -- enem_v1, paragrafo_v1
  name  text not null,
  definition jsonb not null,                     -- competências, níveis, descritores
  is_active boolean not null default true
);
create table essays (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null references profiles(id) on delete cascade,
  activity_id uuid references activities(id),     -- proposta de tema
  rubric_id  text not null references essay_rubrics(id),
  title      text,
  created_at timestamptz not null default now()
);
create table essay_versions (
  id         uuid primary key default gen_random_uuid(),
  essay_id   uuid not null references essays(id) on delete cascade,
  version    smallint not null,
  text       text not null check (char_length(text) <= 6000),
  word_count integer not null,
  created_at timestamptz not null default now(),
  unique (essay_id, version)
);
create table essay_grades (
  id         uuid primary key default gen_random_uuid(),
  essay_version_id uuid not null references essay_versions(id) on delete cascade,
  attempt_id uuid references attempts(id),
  grade      jsonb not null,                     -- EssayGrade
  total      smallint not null,
  confidence real not null,
  status     text not null check (status in ('graded','needs_human_review','human_reviewed')),
  reviewed_by uuid references profiles(id),
  created_at timestamptz not null default now()
);

-- AI-005
create table attempt_explanations (
  attempt_id uuid primary key references attempts(id) on delete cascade,
  explanation jsonb not null,                    -- PersonalExplanation
  misconception_code text,
  ai_call_id uuid references ai_calls(id),
  created_at timestamptz not null default now()
);
create table user_daily_stats (
  user_id   uuid not null references profiles(id) on delete cascade,
  day       date not null,                       -- dia de estudo do aluno (ADR-019)
  subject_id uuid references subjects(id),       -- null = total
  attempts  integer not null default 0,
  correct   integer not null default 0,
  minutes   integer not null default 0,
  xp        integer not null default 0,
  primary key (user_id, day, subject_id)
);
create table user_insights (
  id        uuid primary key default gen_random_uuid(),
  user_id   uuid not null references profiles(id) on delete cascade,
  week_start date not null,
  metrics   jsonb not null,
  text      jsonb not null,                      -- 3 frases
  created_at timestamptz not null default now(),
  unique (user_id, week_start)
);
```

---

## 13. SQL — [GAM] (Parte 6; GAM-001..002)

```sql
-- GAM-001
create table user_game_state (
  user_id          uuid primary key references profiles(id) on delete cascade,
  xp_total         integer not null default 0 check (xp_total >= 0),
  level            smallint not null default 1,
  energy           smallint not null default 25 check (energy between 0 and 25),   -- BR-GAM-001
  energy_updated_at timestamptz not null default now(),                            -- BR-GAM-021
  current_streak   integer not null default 0,
  longest_streak   integer not null default 0,
  last_study_day   date,                                                             -- dia de estudo local (ADR-019)
  updated_at       timestamptz not null default now()
);

create table xp_events (
  id          bigint generated always as identity primary key,
  user_id     uuid not null references profiles(id) on delete cascade,
  amount      integer not null check (amount > 0),
  source_kind text not null check (source_kind in ('activity','first_try','review','lesson','assessment','quest','achievement','adjustment')),
  source_id   text not null,                    -- attempt_id, lesson_id, `${achievement_id}:${tier}`…
  study_day   date not null,
  created_at  timestamptz not null default now(),
  unique (user_id, source_kind, source_id)       -- BR-GAM-015
);
create index on xp_events(user_id, study_day);

create table energy_events (
  id         bigint generated always as identity primary key,
  user_id    uuid not null references profiles(id) on delete cascade,
  delta      smallint not null,
  reason     text not null check (reason in ('lesson','assessment','refill_goal','refund','admin')),
  ref_id     uuid,                               -- practice_sessions.id
  balance_after smallint not null,
  created_at timestamptz not null default now()
);
create unique index energy_spend_once on energy_events(user_id, reason, ref_id) where delta < 0;

create table daily_activity (
  user_id    uuid not null references profiles(id) on delete cascade,
  study_day  date not null,
  xp         integer not null default 0,
  sessions_completed smallint not null default 0,
  goal_xp    smallint not null,                  -- meta vigente no dia (BR-GAM-006)
  goal_reached_at timestamptz,
  counts_for_streak boolean not null default false,
  primary key (user_id, study_day)
);

create table daily_quest_templates (
  id        text primary key,                    -- earn_xp_50, correct_5_streak, new_lessons_2
  title     text not null,                       -- "Ganhe 50 XP"
  metric    text not null,                       -- xp_today | correct_in_row | new_lessons
  target    integer not null,
  reward_xp smallint not null default 10,
  icon      text not null check (icon in ('xp','flame','bolt','medal')),
  is_active boolean not null default true
);
create table user_daily_quests (
  user_id   uuid not null references profiles(id) on delete cascade,
  study_day date not null,
  template_id text not null references daily_quest_templates(id),
  progress  integer not null default 0,
  target    integer not null,
  completed_at timestamptz,
  primary key (user_id, study_day, template_id)
);

-- GAM-002 (nomes da spec DS entre parênteses)
create table achievement_definitions (           -- (medal_definitions)
  id        text primary key,                    -- questoes.mestre
  category  text not null check (category in ('aprendizagem','questoes','consistencia','conhecimento','desafios','programacao','idiomas')),
  name      text not null,
  description text not null,                     -- critério exibido quando bloqueada (BR-GAM-013)
  metric    text not null,                       -- chave em user_counters ou 'mastery:<prefixo>'
  symbol    text not null,                       -- id do símbolo SVG
  subject_id uuid references subjects(id),       -- opcional (ADR-015)
  max_tier  smallint not null default 7 check (max_tier between 1 and 7),
  sort_order smallint not null default 0,
  is_active boolean not null default true
);
create table achievement_tiers (                 -- (medal_levels)
  achievement_id text not null references achievement_definitions(id) on delete cascade,
  tier       smallint not null check (tier between 1 and 7),
  threshold  integer not null check (threshold > 0),
  xp_reward  smallint not null,                  -- 25,50,100,250,500,1000,2500
  valid_from timestamptz not null default now(), -- BR-GAM-028
  primary key (achievement_id, tier, valid_from)
);
create table user_achievements (                 -- (user_medals)
  user_id    uuid not null references profiles(id) on delete cascade,
  achievement_id text not null references achievement_definitions(id),
  tier       smallint not null default 0 check (tier between 0 and 7),
  metric_value integer not null default 0,
  state      text not null default 'locked' check (state in ('locked','progress','new','evolving','unlocked')),
  first_unlocked_at timestamptz,
  last_tier_at timestamptz,
  seen_at    timestamptz,                        -- (visto_em)
  primary key (user_id, achievement_id)
);
create table achievement_events (                -- (medal_events) histórico de evolução
  id         bigint generated always as identity primary key,
  user_id    uuid not null references profiles(id) on delete cascade,
  achievement_id text not null references achievement_definitions(id),
  tier       smallint not null,
  attempt_id uuid references attempts(id) on delete set null,
  xp_awarded smallint not null,
  created_at timestamptz not null default now(),
  unique (user_id, achievement_id, tier)         -- BR-GAM-029
);
create table user_counters (
  user_id uuid not null references profiles(id) on delete cascade,
  metric  text not null,
  value   integer not null default 0,
  updated_at timestamptz not null default now(),
  primary key (user_id, metric)
);
```
Seed: catálogo GAM-002 §5 e templates de desafios em `packages/db/seed/gamification.ts`.

---

## 14. SQL — [LAB] programação (Parte 7; LAB-002..004)

```sql
create table code_jobs (
  id           uuid primary key default gen_random_uuid(),
  user_id      uuid not null references profiles(id) on delete cascade,
  activity_id  uuid not null references activities(id),
  version_id   uuid not null references activity_versions(id),
  kind         text not null check (kind in ('run','submit','custom_input','reference_check','semantic_check')),
  attempt_id   uuid references attempts(id) on delete set null,   -- só submit
  language     text not null check (language in ('python','javascript','typescript','c','cpp','java')),
  code_sha256  text not null,
  code         text not null check (octet_length(code) <= 65536),  -- BR-LAB-002
  custom_input text check (octet_length(custom_input) <= 65536),
  status       text not null default 'queued' check (status in ('queued','running','compiled','compile_error','executed','passed','submitted','failed','error','cancelled')),
  infra_retries smallint not null default 0,
  compile_output text,                      -- truncado em 8 KB
  time_ms_max  integer,
  memory_kb_max integer,
  created_at   timestamptz not null default now(),
  started_at   timestamptz,
  finished_at  timestamptz
);
create index on code_jobs(user_id, created_at desc);
create index on code_jobs(status) where status in ('queued','running');

create table code_job_results (
  job_id     uuid not null references code_jobs(id) on delete cascade,
  test_id    text not null,
  is_hidden  boolean not null,
  verdict    text not null check (verdict in ('ok','wrong_answer','runtime_error','time_limit','memory_limit','output_limit')),
  stdout     text,                           -- null para ocultos (BR-LAB-004)
  stderr     text,                           -- null para ocultos
  time_ms    integer,
  memory_kb  integer,
  primary key (job_id, test_id)
);

-- código do aluno armazenado por 1 ano para histórico/auditoria (SEC-002)
```

---

## 15. SQL — [LAB-LANG] e [LAB-SUBJ] (Parte 8; LAB-005..009)

```sql
-- novos tipos de atividade (QBK-001 §4, acrescentados na Parte 8)
alter table activities drop constraint activities_type_ck;  -- substituição de CHECK por lista ampliada (não destrói dados; DB-001: marcar "DESTRUCTIVE: constraint swap" e aprovar)
alter table activities add constraint activities_type_ck check (type in (
  'multiple_choice','true_false','drag_and_drop','fill_the_gap','matching','math_problem','logic_challenge',
  'interactive_explanation','short_text','block_order','code_editor','essay','open_response','speaking',
  'listening','diagram_label','numeric_unit','equation_balance','module_assessment',
  -- Parte 8
  'vocab_card','conversation','reading_passage_item','text_highlight','spelling_dictation',
  'diagram_hotspot','categorize','punnett_square','food_web','data_interpretation',
  'formula_input','multi_step','graph_read','graph_plot','vector_draw','simulation',
  'periodic_select','structure_build','formula_from_structure','reaction_complete'));

-- LAB-005 idiomas
create table vocab_items (
  id        uuid primary key default gen_random_uuid(),
  language  text not null,                       -- en, es…
  lemma     text not null,
  pos       text,                                -- classe gramatical
  translation_pt text not null,
  example   text, example_pt text,
  cefr      text check (cefr in ('a1','a2','b1','b2','c1','c2')),
  frequency_rank integer,
  audio_path text,
  skill_id  uuid references skills(id),
  is_active boolean not null default true,
  unique (language, lemma, pos)
);

create table audio_submissions (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references profiles(id) on delete cascade,
  storage_path text not null,
  duration_ms integer not null check (duration_ms between 300 and 180000),
  mime        text not null,
  purpose     text not null check (purpose in ('speaking','conversation','mic_test')),
  delete_after timestamptz not null default now() + interval '30 days',   -- LAB-005 §4
  created_at  timestamptz not null default now()
);
create index on audio_submissions(delete_after);

create table speech_assessments (
  audio_submission_id uuid primary key references audio_submissions(id) on delete cascade,
  attempt_id   uuid references attempts(id) on delete set null,
  provider     text not null,
  transcript   text,
  asr_confidence real,
  comprehension real,                            -- 0..1
  pronunciation jsonb,                           -- {accuracy, fluency, completeness, words:[…]} ou null
  created_at   timestamptz not null default now()
);

create table conversation_scenarios (
  id        text primary key,                    -- ordering_food_a2
  language  text not null,
  cefr      text not null,
  title     text not null,
  ai_role   text not null,
  objectives jsonb not null,                     -- [{id, text}]
  target_words text[] not null default '{}',
  is_active boolean not null default true
);
create table conversations (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references profiles(id) on delete cascade,
  scenario_id text not null references conversation_scenarios(id),
  mode        text not null check (mode in ('text','voice')),
  status      text not null default 'active' check (status in ('active','finished','abandoned')),
  evaluation  jsonb,                             -- rubrica LAB-005 §6
  objectives_met text[] not null default '{}',
  started_at  timestamptz not null default now(),
  finished_at timestamptz
);
create table conversation_turns (
  id              bigint generated always as identity primary key,
  conversation_id uuid not null references conversations(id) on delete cascade,
  role            text not null check (role in ('user','ai')),
  text            text not null check (char_length(text) <= 2000),
  audio_submission_id uuid references audio_submissions(id) on delete set null,
  tts_path        text,
  created_at      timestamptz not null default now()
);

-- LAB-006 português
create table reading_passages (
  id         uuid primary key default gen_random_uuid(),
  title      text not null,
  text_md    text not null,
  author     text, work text,
  license    text not null,                      -- BR-LAB-031
  word_count integer not null,
  subject_id uuid not null references subjects(id),
  created_at timestamptz not null default now()
);

-- LAB-007 biologia
create table diagrams (
  id          uuid primary key default gen_random_uuid(),
  title       text not null,
  image_path  text not null,
  width       integer not null, height integer not null,
  alt         text not null,
  long_description text not null,                -- BR-LAB-033
  regions     jsonb not null,                    -- [{id, shape, points, label}]
  license     text not null, credit text not null, -- BR-LAB-035
  subject_id  uuid not null references subjects(id),
  created_at  timestamptz not null default now()
);
```

---

## 16. SQL — [SEC] e [ANALYTICS] (Parte 9; SEC-002, DB-004)

```sql
-- SEC-002
create table guardian_consents (
  id            uuid primary key default gen_random_uuid(),
  child_user_id uuid not null references profiles(id) on delete cascade,
  guardian_email_enc bytea not null,              -- pgp_sym_encrypt (pgcrypto)
  token_hash    text not null unique,             -- link enviado ao responsável
  scopes        text[] not null,                  -- ['account','ai_processing','voice']
  status        text not null default 'pending' check (status in ('pending','granted','denied','revoked','expired')),
  expires_at    timestamptz not null default now() + interval '7 days',
  decided_at    timestamptz,
  created_at    timestamptz not null default now()
);

create table data_requests (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid references profiles(id) on delete set null,
  kind        text not null check (kind in ('export','delete')),
  status      text not null default 'pending' check (status in ('pending','processing','ready','completed','cancelled','failed')),
  scheduled_for timestamptz,                      -- exclusão após carência de 15 dias
  file_path   text,                               -- export (link assinado 7 dias)
  created_at  timestamptz not null default now(),
  completed_at timestamptz
);

-- DB-004
create schema if not exists analytics;
create table analytics.events (
  id          uuid not null,
  type        text not null,
  user_key    text,                               -- HMAC(user_id), nunca o id real
  session_id  text,
  platform    text, app_version text,
  payload     jsonb not null,
  occurred_at timestamptz not null,
  primary key (id, occurred_at)
) partition by range (occurred_at);
-- partições mensais criadas pelo job (ex.: analytics.events_2027_01)

create table analytics.job_runs (
  id        bigint generated always as identity primary key,
  job       text not null,
  started_at timestamptz not null default now(),
  finished_at timestamptz,
  status    text not null check (status in ('running','ok','failed')),
  rows      bigint
);
-- agregados (DB-004 §5): analytics.daily_users, daily_learning, item_quality, skill_funnel,
-- engine_eval, ai_costs, gamification — tabelas com chave (dia[, dimensão]) e colunas numéricas;
-- DDL gerado na implementação a partir da tabela de métricas de DB-004 §5.
revoke all on schema analytics from anon, authenticated;
```
