> **Nota de alinhamento (2026-12-08):** o projeto usa MongoDB + autenticação JWT própria, não Supabase/Postgres. Leia este arquivo como modelo lógico (entidades, campos, regras de acesso); a implementação segue `src/lib/db.ts` e `src/lib/auth.ts`. Ver `../ALINHAMENTO-CODIGO.md`.

# DB-003 — Row Level Security

## 1. Objetivo
Políticas de acesso por linha para as tabelas [CORE]. Partes seguintes acrescentam políticas das suas tabelas aqui.

## 2. Status atual
PROPOSTA DE ARQUITETURA.

## 3. Princípios
| Regra | Detalhe |
|---|---|
| RLS ligado | `alter table … enable row level security` em **todas** as tabelas de `public` |
| Escrita de domínio | tabelas de resultado (`attempts`, XP, energia, mastery, conquistas) **não** têm política de INSERT/UPDATE para `authenticated`; só o servidor (role `service_role` ou função `security definer`) escreve (ADR-003) |
| Gabarito | `activity_versions` não é lida por `authenticated`; cliente lê a view `activity_versions_public` sem `answer_key` e sem testes ocultos |
| Papéis app | `has_role(role)` lê `user_roles`; editor/reviewer/admin via função |
| Anon | só catálogo publicado (landing, SEO) |

## 4. Funções
```sql
create or replace function private.has_role(r text) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from user_roles where user_id = auth.uid() and role = r)
$$;
grant execute on function private.has_role(text) to authenticated;
```

## 5. Políticas [CORE]
| Tabela | SELECT | INSERT | UPDATE | DELETE |
|---|---|---|---|---|
| profiles | próprio (`id = auth.uid()`) ou admin | trigger | próprio (colunas: display_name, avatar_url, timezone, locale) | — (fluxo SEC-002) |
| user_settings | próprio | trigger | próprio | — |
| user_roles | próprio ou admin | admin | admin | admin |
| consents | próprio | próprio (append-only) | — | — |
| subjects, courses, trails, trail_courses, units, modules, lessons, lesson_steps, skills, skill_prerequisites | `status='published'`/`is_active` para todos; tudo para editor/reviewer/admin | editor, admin | editor, admin | admin |
| activities | publicadas para autenticados; todas para editor/reviewer | editor | editor (status ≠ published), reviewer (status) | — |
| activity_versions | **nenhum** para student; editor/reviewer | editor | **ninguém** (imutável) | — |
| activity_skills | todos (publicadas) | editor | editor | editor |
| attempts | próprio | **servidor** | **servidor** | — |
| attempt_regrades | próprio (via attempt) | servidor | — | — |
| domain_events, processed_events, feature_flags, audit_log | admin (audit_log); demais nenhum | servidor | servidor | servidor |

Exemplo normativo:
```sql
alter table attempts enable row level security;
create policy attempts_select_own on attempts for select to authenticated
  using (user_id = auth.uid());
-- sem policy de insert/update: escrita só via service role no servidor

create view activity_versions_public with (security_invoker = false) as
  select id, activity_id, version, difficulty,
         content - 'hidden_tests' as content,  -- QBK-001 define chaves sensíveis
         xp_reward, estimated_seconds
  from activity_versions av
  where exists (select 1 from activities a where a.current_version_id = av.id and a.status = 'published');
grant select on activity_versions_public to authenticated, anon;
```

## 6. Critérios de aceitação
- Usuário A não lê tentativas de B (teste com 2 JWTs).
- `authenticated` recebe erro/vazio em `select answer_key from activity_versions`.
- `insert into attempts` com JWT de aluno falha.
- Toda tabela de `public` tem RLS ligado (teste varre `pg_tables`).

## 7. Testes
Suíte `rls.spec.ts` com Supabase local, um teste por linha da tabela §5.

## 8. Dependências
DB-002, SEC-001.

## 9. Políticas [QBK] (Parte 3)
| Tabela | SELECT | INSERT | UPDATE | DELETE |
|---|---|---|---|---|
| assessment_items | todos (avaliação publicada); editor | editor | editor | editor |
| activity_stats | editor, reviewer, admin | servidor | servidor | — |
| activity_reports | próprio; reviewer | próprio (`user_id = auth.uid()`) | reviewer (status) | — |
| practice_sessions | próprio | servidor | servidor | — |
| practice_session_items | próprio (via sessão) | servidor | — | — |

## 10. Políticas [LEARN] (Parte 4)
| Tabela | SELECT | INSERT/UPDATE/DELETE |
|---|---|---|
| learning_params | admin | admin |
| skill_mastery, skill_mastery_history | próprio | servidor |
| next_best_actions | próprio | servidor |
| nba_feedback | próprio | INSERT próprio; resto servidor |
| user_trails | próprio | INSERT/UPDATE próprio (`is_active`); resto servidor |
| user_trail_plans | próprio | servidor |
| lesson_progress, module_progress, course_progress | próprio | servidor |
| review_cards, review_logs | próprio | servidor |

## 11. Políticas [AI] (Parte 5)
| Tabela | SELECT | Escrita |
|---|---|---|
| ai_prompts | editor, admin | admin |
| ai_calls, ai_budgets, ai_cache | admin (ai_calls próprio: só contagem via view `my_ai_usage`) | servidor |
| content_chunks | nenhum (só servidor via RAG) | servidor |
| tutor_conversations, tutor_messages | próprio | servidor (feedback: UPDATE próprio só da coluna `feedback`) |
| ai_generation_jobs, ai_generation_items | editor, reviewer | servidor; aceitar/descartar via API |
| essay_rubrics | todos | admin |
| essays, essay_versions | próprio; reviewer (fila de revisão) | INSERT próprio via API (servidor) |
| essay_grades | próprio; reviewer | servidor; reviewer revisa |
| attempt_explanations, user_daily_stats, user_insights | próprio | servidor |

## 12. Políticas [GAM] (Parte 6)
| Tabela | SELECT | Escrita |
|---|---|---|
| user_game_state, xp_events, energy_events, daily_activity, user_daily_quests, user_counters | próprio | servidor |
| daily_quest_templates, achievement_definitions, achievement_tiers | todos | admin |
| user_achievements | próprio | servidor (`seen_at` via API `PATCH …/seen`, servidor) |
| achievement_events | próprio | servidor |

## 13. Políticas [LAB] programação (Parte 7)
| Tabela | SELECT | Escrita |
|---|---|---|
| code_jobs | próprio (sem coluna `code` de outros) | servidor |
| code_job_results | próprio via view `code_job_results_public` (oculta `stdout`/`stderr` de ocultos, já nulos) | servidor |

## 14. Políticas [LAB-LANG]/[LAB-SUBJ] (Parte 8)
| Tabela | SELECT | Escrita |
|---|---|---|
| vocab_items, conversation_scenarios, reading_passages | todos (ativos) | editor |
| diagrams | todos, **sem** `regions[].label` (view `diagrams_public`) | editor |
| audio_submissions | próprio | INSERT via upload assinado (servidor); DELETE job de retenção |
| speech_assessments | próprio | servidor |
| conversations, conversation_turns | próprio | servidor |

## 15. Políticas [SEC]/[ANALYTICS] (Parte 9)
| Tabela | SELECT | Escrita |
|---|---|---|
| guardian_consents | criança (status apenas, via view) ; admin | servidor |
| data_requests | próprio | INSERT via API (servidor); jobs |
| analytics.* | role `analytics_reader` e admin; nunca `authenticated` | worker |
