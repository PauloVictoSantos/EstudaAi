# IMPLEMENTATION-ROADMAP — Ordem de desenvolvimento

Ordem incremental para Claude Code. Cada marco é um conjunto de PRs pequenos (≤ 400 linhas úteis), cada um citando os IDs que implementa. Nenhum marco começa sem o anterior cumprir os critérios de conclusão. Tudo novo nasce atrás de feature flag (ADR-020, R-06).

## 1. Critérios de priorização
| Critério | Peso | Uso |
|---|---|---|
| Dependência técnica | bloqueante | grafo §2 |
| Impacto no produto | 0,35 | valor para o aluno no 1º lançamento |
| Risco | 0,25 | antecipar o que pode invalidar a arquitetura (executor, IA, LGPD) |
| Complexidade | 0,20 | dividir o que é grande; começar pelo simples dentro do domínio |
| Prioridade de negócio | 0,20 | trilha + exercícios + gamificação = núcleo do DS |

## 2. Grafo de marcos
```mermaid
flowchart LR
  M0[M0 Fundação] --> M1[M1 Identidade e catálogo]
  M1 --> M2[M2 Atividades e tentativa]
  M2 --> M3[M3 Progressão e gamificação núcleo]
  M3 --> M4[M4 Mastery, seleção, revisão]
  M4 --> M5[M5 NBA e trilhas dinâmicas]
  M2 --> M6[M6 Blocos + executor + editor]
  M3 --> M7[M7 Conquistas]
  M4 --> M7
  M2 --> M8[M8 IA: gateway, explicação, tutor]
  M8 --> M9[M9 IA: geração, redação]
  M6 --> M10[M10 Labs por disciplina]
  M8 --> M10
  M0 --> M11[M11 LGPD, observabilidade, dados]
  M11 --> L[Lançamento público]
  M5 --> L
  M7 --> L
  M10 --> L
```
M11 corre em paralelo desde M0 (observabilidade mínima em M0; LGPD obrigatória antes do lançamento).

## 3. Marcos
| Marco | Escopo (IDs) | Risco | Complexidade | Critério de conclusão |
|---|---|---|---|---|
| **M0 Fundação** | ARCH-002 §6/§12, DB-001, TEST-001 §6 gates, INFRA-002 (Sentry + logs), `packages/ui` tokens do DS | baixo | M | monorepo builda; CI com gates; tokens CSS/JSON do DS sem divergência; migration-guard ativo |
| **M1 Identidade e catálogo** | SEC-001, DB-002 [CORE] §4.2–4.4, DB-003 §5, API-002 §5–6, telas Login/Cadastro/Onboarding/Trilhas/Curso/Módulo (DS) | médio (auth) | M | login e-mail/Google/Apple; RLS testado; catálogo seed (Fundamentos de matemática) navegável |
| **M2 Atividades e tentativa** | QBK-001 (8 tipos do DS), QBK-002 síncronos, DB-002 §4.5–4.7 + [QBK], ARCH-004 passos 1–3,5, API-002 §7 e §11 (admin mínimo), tela de Aula/Exercício/Resultado | **alto** (núcleo transacional) | G | tentativa idempotente; gabarito nunca exposto; 8 componentes DS com feedback; editor publica atividade com validações |
| **M3 Progressão e gamificação núcleo** | LEARN-004, GAM-001 (XP, nível, sequência, energia, meta, desafios), ARCH-004 passos 6–7, DB-002 [GAM] parte 1, telas Início e topo (StatBar) | médio | M | jornadas TEST-001 #1–#4 verdes (com NBA simplificada = próxima aula); energia e sequência com testes de fuso |
| **M4 Mastery, seleção, revisão** | LEARN-001, QBK-003, LEARN-005, ARCH-004 passo 4, DB-002 [LEARN] | médio | G | simulações LEARN-001 §12 e QBK-003 §13 passam; revisão FSRS diária funcionando |
| **M5 NBA e trilhas dinâmicas** | LEARN-002, LEARN-003, passo 9 assíncrono, outbox + worker | médio | M | "Próximo passo" na Início com motivo; nivelamento e reforço funcionando |
| **M6 Programação** | LAB-001, LAB-002, LAB-004 (runner em VM dedicada), LAB-003, DB-002 [LAB] | **alto** (segurança) | G | suíte de ataques LAB-004 §12 contida; exercício DS nas 6 linguagens; "PRÉVIA" some só com runner aprovado |
| **M7 Conquistas** | GAM-002 completo, `<Medal>` SVG, telas Conquistas/Detalhe/web | baixo | M | 23 medalhas × 7 tiers; teste visual; jornada #5 |
| **M8 IA I** | AI-001, AI-005 (explicação + estatísticas), AI-002 (RAG + tutor), DB-002 [AI] parte 1 | **alto** (custo, qualidade) | G | golden sets passam; orçamento e consentimento aplicados; jornada #7 |
| **M9 IA II** | AI-003 (geração com revisão humana), AI-004 (redação) | médio | G | ≥ 95% de gabarito correto nos aprovados; redação dentro do erro alvo |
| **M10 Labs por disciplina** | LAB-006 → LAB-008 → LAB-009 → LAB-007 → LAB-005 (ordem: menor dependência externa primeiro; idiomas por último por depender de fornecedor de fala) | médio/alto (idiomas) | G | critérios de aceitação de cada LAB; jornada #9 |
| **M11 Transversais** | SEC-002 (exportação, exclusão, responsável), DB-004, INFRA-001 (k6, rate limits), INFRA-002 completo | **alto** (legal) | M | jornada #10; parecer jurídico; teste de carga; alertas ativos |
| **Lançamento** | — | — | — | todos os gates; pentest; LGPD validada; runbooks |

## 4. MVP sugerido (corte mínimo lançável)
M0–M4 + M7 + M11 (LGPD e observabilidade) com 1 trilha de Matemática e os 8 tipos do DS. Sem IA, sem executor, sem labs de disciplina. Programação entra com blocos (LAB-002) sem executor (blocos não dependem dele). IA e executor entram como releases seguintes atrás de flag.

## 5. Instruções para Claude Code (por PR)
1. Ler `README.md` (regras R-01..R-08), o doc do módulo e só os IDs em "Dependências".
2. Criar/alterar apenas os arquivos do escopo do PR; migrations só aditivas (DB-001).
3. Implementar regras puras primeiro (`*.rules.ts` + testes), depois repositório, serviço, rota, UI.
4. Nomear testes com o ID (`describe('GAM-001 energia')`).
5. Atualizar `MASTER-INDEX.md` (coluna de status de implementação, a criar em M0) e o §3 "Status atual" do doc para PARCIALMENTE IMPLEMENTADO / IMPLEMENTADO ao concluir.
6. Não alterar regra `BR-*` sem atualizar ARCH-006 e o teste correspondente.
7. Abrir PR com: IDs implementados, critérios de aceitação marcados, evidência de testes.

## 6. Decisões pendentes que bloqueiam marcos
| Pendência | Bloqueia | Responsável |
|---|---|---|
| PEND-001 corações (ADR-008) | nada (padrão: sem corações) | produto |
| PEND-002 taxonomia/trilhas de idiomas, português, ciências | M10 conteúdo, GAM-002 medalhas por disciplina | produto |
| PEND-003 imagens de referência | M7 (visual), M6 (blocos/editor) — DS usado como substituto | produto |
| PEND-004 telas faltantes (tutor, labs de disciplina, erro/vazio/offline, tema escuro, tablet) | M8, M10 | design |
| Fornecedor de avaliação de pronúncia | M10 (LAB-005) | engenharia |
| Hospedagem do runner | M6 | engenharia |
| Parecer jurídico ECA Digital/LGPD | Lançamento | jurídico |
| Corpus licenciado de redações e textos-base | M9, M10 (LAB-006) | conteúdo |

## 7. Riscos principais
| Risco | Mitigação |
|---|---|
| Fuga do sandbox do executor | gVisor + host dedicado + pentest; lançar programação só com blocos até aprovar |
| Custo de IA | orçamento por usuário/global, cache, IA sob demanda ("Por que errei?") |
| Qualidade de questões de IA | validador independente + revisão humana obrigatória |
| Inflação de XP por medalhas (P7) | monitorar `analytics.gamification`; ajustar XP de tiers no banco sem deploy |
| Cold start do motor adaptativo | Elo com semente da dificuldade do autor; recalibração semanal |
| Requisitos legais de menores | M11 antes do lançamento; padrões protetivos por padrão |
