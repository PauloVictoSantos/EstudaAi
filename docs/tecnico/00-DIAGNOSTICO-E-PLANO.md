# EstudaAI — Diagnóstico, índice, arquitetura e plano de partes

Etapa 0 do master prompt. Fonte analisada: 4 HTML "EstudaAI — Design System v1.0" em `/mnt/project-files/`. Não há repositório de código. Nenhum documento de parte foi gerado ainda; comandos: `GERAR PARTE N`, `CONTINUAR`.

---

## 1. Diagnóstico do projeto

### 1.1 O que existe

| Artefato | Conteúdo | Natureza |
|---|---|---|
| DS (3) Fundamentos | capa/direção de arte, cores (escalas 50–900), tipografia (Nunito + JetBrains Mono), espaço/raio/sombra (base 4 px), grid/breakpoints, ícones, **tokens CSS e JSON** | design + tokens exportáveis |
| DS (2) Componentes | Buttons, Inputs, Cards, Navigation/TabBar, Mascote Gota, GameIcon/StatBar, PathMap, 9 componentes de aprendizagem, microinterações | protótipos interativos |
| DS (1) Telas | 16 telas mobile (Login, Cadastro, Onboarding, Início, Trilhas, Curso, Módulo, Aula, Exercício, Resultado, Dashboard, Estatísticas, Conquistas, Perfil, Configurações) + Curso Álgebra desktop | protótipos |
| DS sem número | Medalhas (design system, componente, biblioteca, detalhe, web), Programação por blocos, Editor de código mobile, Laboratório de código desktop, **"Integração com o backend · etapa 1"** | protótipos + spec textual |

Os protótipos são páginas de canvas de design (runtime React interno, lógica em classes `DCLogic`), não código de aplicação reaproveitável.

### 1.2 Tecnologias e versões

| Camada | Encontrado | Status |
|---|---|---|
| Frontend app | nenhum (sem Next.js, sem package.json) | NÃO IMPLEMENTADO |
| Tokens de design | CSS custom properties + JSON | PARCIALMENTE IMPLEMENTADO (artefato pronto, sem app consumidor) |
| Fontes | Nunito, JetBrains Mono (Google Fonts, OFL) | definido no design |
| Editor de código | spec recomenda CodeMirror 6; Monaco só desktop/IDE | PROPOSTA DE ARQUITETURA |
| Backend, BD, fila, executor | descritos só como proposta na spec "etapa 1" | PROPOSTA DE ARQUITETURA |
| IA (Gemini ou outra) | nenhuma menção | NÃO IMPLEMENTADO |
| Versões | nenhuma versão de runtime declarada | fixar na Parte 1 após verificação |

### 1.3 Classificação de funcionalidades

Legenda: **I** implementado · **PI** parcialmente implementado · **NI** não implementado · **PA** proposta de arquitetura. Como não há código, "I" não ocorre; "PI" indica design completo + artefato utilizável (tokens). Coluna "Design" diz o que o DS já especifica.

| Domínio | Status | Design existente (evidência) |
|---|---|---|
| Design tokens / tema claro | PI | tokens CSS/JSON |
| Tema escuro | NI | só opção "Claro/Escuro/Sistema" em Configurações; sem tokens dark nem telas |
| Auth (e-mail/senha, Google, Apple, recuperar senha) | NI | telas Login/Cadastro |
| Onboarding (objetivo, áreas, meta) | NI | tela Onboarding |
| Catálogo: trilha → curso → unidade → módulo → aula | NI | telas Trilhas, Curso, Módulo, Aula; PathMap |
| Tipos de exercício: MultipleChoice, TrueFalse, DragAndDrop, FillTheGap, Matching, MathProblem, LogicChallenge, InteractiveExplanation | NI | componentes de aprendizagem |
| Tentativa/correção no servidor (`POST /attempts`, fluxo 9 passos, idempotência) | PA | spec etapa 1 |
| Modelo de atividade (`id, disciplina, habilidade, tipo, dificuldade 1–5, criterios, pontuacao, versao`) | PA | spec etapa 1 |
| Domínio por habilidade (mastery) | PA (citado, sem algoritmo) | passo 4 do fluxo; medalhas "Domínio" |
| Aprendizagem adaptativa / recomendação | PA (citado, sem algoritmo) | passo 9 "Recomendar" |
| Revisão espaçada | NI | "revisões não gastam energia"; sem modelo |
| Trilhas dinâmicas | NI | trilha recomendada fixa; desbloqueio linear visual |
| XP, níveis de usuário (Curioso 1–9, Pensador 10–19, Analista 20–29, Mestre 30+) | NI | Gamificação e raio |
| Sequência (dias seguidos, fuso do aluno, corte configurável) | PA | regras da spec |
| Energia/raio (máx 25, aula nova −1, avaliação −3, +1/20 min, enche na meta diária; revisão e desafio diário grátis) | NI | Gamificação e raio |
| Meta diária (20/30/50/80 XP) e desafios diários (renovação) | NI | Configurações, Gamificação |
| Medalhas evolutivas 7 níveis, 7 categorias, 23 medalhas, 5 estados | PA | Medalhas DS + spec (tabelas `medal_definitions`, `medal_levels`, `user_medals`, `medal_events`) |
| Programação por blocos (ordem vs. ordens válidas) | PA | tela Programação por blocos + regra de correção |
| Editor de código + terminal + testes visíveis/ocultos | PA | Editor mobile, Lab desktop (faixa "PRÉVIA · executor não conectado") |
| Executor isolado (fila, sandbox gVisor/microVM, limites, status compiled/executed/passed/submitted) | PA | spec etapa 1 |
| Trilha de programação 8 níveis (blocos → editor) | PA | spec etapa 1 |
| Labs Idiomas, Português, Biologia, Física, Química | PA (só regra de correção em 1 linha cada) | spec "Correção por disciplina" |
| IA: tutor, RAG, geração/validação de questões, redação, análise | NI | ausente no DS |
| Estatísticas/dashboard | NI | telas Dashboard, Estatísticas |
| LGPD, observabilidade, testes, escalabilidade | NI | ausente |

### 1.4 Problemas e inconsistências

| # | Problema | Impacto | Tratamento proposto |
|---|---|---|---|
| P1 | Índice/numeração do DS quebrados (índice 01–15 em inglês, páginas fora de ordem, telas citadas como "20 e 21" sem numeração correspondente) | referências ambíguas | docs usam IDs próprios (ex. `SCR-EXERCISE`), não números do DS |
| P2 | **Corações**: master prompt pede; DS declara "Sem corações… único recurso do jogo é o raio" | conflito de regra de negócio | ADR em Parte 1: manter só energia; corações = NÃO ADOTADO salvo decisão sua |
| P3 | Categorias de medalhas (Aprendizagem, Questões, Consistência, Conhecimento, Desafios, Programação, Idiomas) ≠ áreas das trilhas (Matemática, Lógica, Ciência, Computação) | Idiomas sem trilha; Português/Biologia/Física/Química sem trilha nem medalha | taxonomia única `subject` em DB; medalhas por disciplina via métrica filtrada |
| P4 | Laranja `#FF9600` (Idiomas) fora da paleta oficial | token órfão | registrar como `color.ext.languages` ou trocar |
| P5 | Gamificação diz "Medalha = marco único e permanente; Conquista = série"; Medalhas DS define medalha como série evolutiva de 7 níveis; exemplos ("Primeiro passo", "Semana firme") não existem no catálogo de 23 | modelo de dados ambíguo | unificar: `achievement` = série com níveis; marco único = série de 1 nível |
| P6 | Duas escalas de "nível": usuário (faixas Curioso…Mestre) e medalha (LV-1…LV-7 Iniciante…Lendário); "Mestre" e "Especialista" repetidos (nível de usuário, nível de medalha e nome de medalha) | colisão de glossário | glossário com nomes distintos |
| P7 | XP de medalha (25…2500 por nível) somado ao XP de atividade sem curva de nível de usuário definida | inflação de XP | curva e teto definidos em GAM |
| P8 | "Raridades" pedidas no prompt não existem no DS | lacuna | derivar raridade do nível (PA) |
| P9 | Mastery e recomendação citados sem algoritmo, sem dados históricos | cold start | ADR: Elo por habilidade + FSRS; IRT/BKT só com volume |
| P10 | Spec diz "ajustar aos módulos que o EstudaAI já tem", mas não há módulos | nomes provisórios | docs marcam todo schema/rota como PA |
| P11 | Sem telas de erro, vazio, offline, carregamento; sem modo escuro; sem tablet (breakpoint 768 só nas medalhas) | UX incompleta | pendência em cada doc de tela |
| P12 | Dados fictícios ("Ana Souza", "ana@email.com") nos protótipos | nenhum | não migrar |
| P13 | Três imagens de referência citadas no prompt (medalhas 3D, blocos, editor) **não foram anexadas** | referência visual ausente | uso do DS (Medalhas, Blocos, Lab) como referência até receber |

---

## 2. Índice geral (estrutura alvo de `docs/`)

| ID | Arquivo | Domínio (nº do prompt) | Parte |
|---|---|---|---|
| — | `README.md`, `MASTER-INDEX.md`, `GLOSSARY.md` | navegação, glossário único | 1 |
| ARCH-001 | `ARCHITECTURE/PRODUCT-OVERVIEW.md` | 1 visão geral + matriz de status | 1 |
| ARCH-002 | `ARCHITECTURE/SYSTEM-ARCHITECTURE.md` | 2 arquitetura, camadas, módulos | 1 |
| ARCH-003 | `ARCHITECTURE/ADR.md` | decisões arquiteturais (registro único) | 1 |
| ARCH-004 | `ARCHITECTURE/MODULE-INTEGRATION.md` | 32 integração, catálogo de eventos | 1 |
| ARCH-006 | `ARCHITECTURE/BUSINESS-RULES.md` | registro único de regras de negócio (BR-*) | 1 |
| ARCH-005 | `ARCHITECTURE/BACKEND-MODULES.md` | 3 backend e módulos de negócio | 2 |
| DB-001 | `DATABASE/CONVENTIONS.md` | convenções, migrations não destrutivas | 2 |
| DB-002 | `DATABASE/SCHEMA.md` | 4 ER + SQL (fonte única de schema) | 2 |
| DB-003 | `DATABASE/RLS.md` | políticas RLS | 2 |
| API-001 | `API/CONVENTIONS.md` | versionamento, erros, idempotência, paginação | 2 |
| API-002 | `API/CONTRACTS.md` | 26 contratos (fonte única; partes seguintes acrescentam seções) | 2 |
| SEC-001 | `SECURITY/AUTH-PERMISSIONS.md` | 27 autenticação, papéis | 2 |
| QBK-001 | `QUESTION-BANK/ITEM-MODEL.md` | 5 itens, atividades, versões, tags | 3 |
| QBK-002 | `QUESTION-BANK/GRADING.md` | registro de corretores por tipo | 3 |
| QBK-003 | `QUESTION-BANK/SELECTION-ENGINE.md` | 6 seleção de questões | 3 |
| LEARN-001 | `LEARNING-ENGINE/MASTERY.md` | 8 domínio por habilidade | 4 |
| LEARN-002 | `LEARNING-ENGINE/ADAPTIVE.md` | 7 adaptativo + Next Best Action | 4 |
| LEARN-003 | `LEARNING-ENGINE/DYNAMIC-TRAILS.md` | 9 trilhas dinâmicas | 4 |
| LEARN-004 | `LEARNING-ENGINE/PROGRESSION.md` | 10 progressão e desbloqueios | 4 |
| LEARN-005 | `LEARNING-ENGINE/SPACED-REPETITION.md` | 11 revisão espaçada (FSRS) | 4 |
| AI-001 | `AI/AI-GATEWAY.md` | 12 IA: gateway, custos, guardrails | 5 |
| AI-002 | `AI/TUTOR-RAG.md` | 13 tutor + RAG | 5 |
| AI-003 | `AI/QUESTION-GENERATION.md` | 14 geração/validação | 5 |
| AI-004 | `AI/ESSAY-GRADING.md` | 15 redação | 5 |
| AI-005 | `AI/PERFORMANCE-ANALYSIS.md` | análise de desempenho, explicações | 5 |
| GAM-001 | `GAMIFICATION/XP-ECONOMY.md` | 17 XP, níveis, sequência, energia, recompensas | 6 |
| GAM-002 | `GAMIFICATION/ACHIEVEMENTS.md` | 16 conquistas/medalhas 3D | 6 |
| LAB-001 | `INTERACTIVE-LABS/LAB-FRAMEWORK.md` | contrato comum de labs | 7 |
| LAB-002 | `INTERACTIVE-LABS/PROGRAMMING-BLOCKS.md` | 18 | 7 |
| LAB-003 | `INTERACTIVE-LABS/CODE-EDITOR.md` | 19 editor + terminal | 7 |
| LAB-004 | `INTERACTIVE-LABS/CODE-EXECUTION.md` | 20 executor seguro | 7 |
| LAB-005 | `INTERACTIVE-LABS/LANGUAGES.md` | 21 | 8 |
| LAB-006 | `INTERACTIVE-LABS/PORTUGUESE.md` | 22 | 8 |
| LAB-007 | `INTERACTIVE-LABS/BIOLOGY.md` | 23 | 8 |
| LAB-008 | `INTERACTIVE-LABS/PHYSICS.md` | 24 | 8 |
| LAB-009 | `INTERACTIVE-LABS/CHEMISTRY.md` | 25 | 8 |
| SEC-002 | `SECURITY/LGPD.md` | 28 segurança e LGPD (menores de idade) | 9 |
| DB-004 | `DATABASE/DATA-ENGINEERING.md` | engenharia de dados: eventos analíticos, pipelines, métricas, retenção | 9 |
| INFRA-001 | `INFRASTRUCTURE/PERFORMANCE-SCALING.md` | 29 | 9 |
| INFRA-002 | `INFRASTRUCTURE/OBSERVABILITY.md` | 30 | 9 |
| TEST-001 | `TESTING/STRATEGY.md` | 31 | 9 |
| — | `IMPLEMENTATION-ROADMAP.md` | ordem incremental | 10 |

Cada documento segue as 15 seções do item 5 do prompt e o bloco "Claude Code" do item 9 (arquivos novos/modificados, ordem, testes obrigatórios).

---

## 3. Arquitetura proposta (PROPOSTA DE ARQUITETURA)

```mermaid
flowchart LR
  subgraph Client
    W[Next.js App Router<br/>PWA mobile-first + desktop]
  end
  subgraph Edge/API
    R[Route Handlers / Server Actions<br/>/api/v1]
  end
  subgraph Core["Módulos de domínio (TypeScript, monólito modular)"]
    CAT[catalog] --- QB[question-bank]
    ATT[attempts + grading] --> LE[learning-engine]
    ATT --> GAM[gamification]
    LE --> REC[recommendation]
  end
  subgraph Data
    PG[(Supabase Postgres<br/>RLS + pgvector)]
    ST[(Supabase Storage<br/>áudio, imagens)]
    RD[(Redis<br/>fila, rate limit, cache)]
  end
  subgraph Workers
    WK[worker Node<br/>eventos, IA, jobs]
    EX[code-runner isolado<br/>gVisor/microVM, sem rede]
  end
  AI[Gemini API]
  W --> R --> Core
  Core --> PG
  Core --> RD
  RD --> WK --> AI
  RD --> EX
  WK --> PG
  EX --> PG
  W -. Supabase Auth .-> PG
```

| Decisão | Escolha | Motivo |
|---|---|---|
| Estilo | monólito modular Next.js + 2 serviços isolados (worker, code-runner) | equipe pequena; isolamento só onde há risco (execução de código) ou latência (IA) |
| Linguagem | TypeScript estrito em app, worker e contratos (Zod compartilhado) | contrato único validado em runtime |
| Dados | Supabase Postgres + RLS; pgvector para RAG | auth, storage e vetores no mesmo provedor |
| Regra de ouro (do DS) | front só envia tentativas; correção, XP, energia e conquistas só no servidor, numa transação, idempotente por tentativa | anti-fraude, consistência |
| Eventos | outbox em Postgres (`domain_events`) → Redis/worker; evento central `attempt.graded` | desacoplar gamificação, mastery, IA |
| Mastery inicial | Elo por habilidade (aluno × item) + limiar de domínio | funciona sem histórico; BKT/IRT entram quando houver ≥ N respostas por item (critério na Parte 4) |
| Revisão | FSRS por item/habilidade | padrão aberto, melhor que SM-2 |
| IA | Gemini via gateway único (prompts versionados, cache, orçamento, logs) | troca de provedor sem tocar domínio |
| Editor | CodeMirror 6 (mobile e desktop); Monaco opcional desktop | indicado no DS |
| Executor | fila Redis → runner gVisor/microVM, limites do DS (1 s CPU/teste, 128 MB, sem rede, saída 64 KB) | spec etapa 1 |
| Energia vs. corações | só energia (raio) | DS; ver P2 |

Técnicas avaliadas e descartadas no início: IRT completo (exige calibração com volume), DKT/redes neurais (sem dados), recomendação colaborativa (sem base de usuários). Entram por gatilho de volume documentado em LEARN-002.

---

## 4. Dependências entre documentos

```mermaid
flowchart TD
  P1[ARCH-001..004 + GLOSSARY] --> P2[DB-001..003, API-001..002, SEC-001, ARCH-005]
  P2 --> P3[QBK-001..003]
  P3 --> P4[LEARN-001..005]
  P3 --> P7[LAB-001..004]
  P4 --> P5[AI-001..005]
  P4 --> P6[GAM-001..002]
  P3 --> P6
  P7 --> P8[LAB-005..009]
  P5 --> P8
  P2 --> P9[SEC-002, INFRA-001..002, TEST-001]
  P6 --> P10[ROADMAP]
  P8 --> P10
  P9 --> P10
```

| Documento | Depende de | Fornece para |
|---|---|---|
| GLOSSARY | — | todos |
| ARCH-003 ADR | ARCH-002 | todos (decisões citadas por ID, nunca repetidas) |
| ARCH-004 eventos | ARCH-002 | LEARN, GAM, AI, LAB |
| DB-002 schema | ARCH-005, QBK/LEARN/GAM/LAB (seções acrescentadas por parte) | todos |
| API-002 contratos | DB-002, SEC-001 | LAB, AI, GAM |
| QBK-002 grading | QBK-001 | LAB-*, AI-004 |
| LEARN-001 mastery | QBK-001, ARCH-004 | LEARN-002..005, GAM-002 (medalhas de domínio), AI-005 |
| GAM-002 | GAM-001, LEARN-001, ARCH-004 | ROADMAP |
| LAB-001 | QBK-001, QBK-002 | LAB-002..009 |
| LAB-004 | LAB-001, INFRA-001 | LAB-003 |
| AI-002 RAG | AI-001, QBK-001 | AI-003, AI-004, LAB-005, LAB-006 |

Regra: schema SQL só em DB-002 e contratos só em API-002. Partes 3–8 acrescentam seções marcadas (`## [QBK] ...`) nesses dois arquivos, sem reescrever o que já existe.

---

## 5. Plano de divisão das partes

| Parte | Escopo | Arquivos | Tamanho est. |
|---|---|---|---|
| 1 | Fundação | README, MASTER-INDEX, GLOSSARY, ARCH-001..004, ARCH-006 | M ✅ |
| 2 | Backbone de dados, API e auth | ARCH-005, DB-001..003 (núcleo: usuários, catálogo, tentativas, eventos), API-001..002 (núcleo), SEC-001 | G ✅ |
| 3 | Banco de questões | QBK-001..003 + seções em DB-002/API-002 | M ✅ |
| 4 | Motor de aprendizagem | LEARN-001..005 + seções | G ✅ |
| 5 | Inteligência artificial | AI-001..005 + seções | G ✅ |
| 6 | Gamificação | GAM-001..002 + seções | M ✅ |
| 7 | Labs de programação | LAB-001..004 + seções | G ✅ |
| 8 | Labs por disciplina | LAB-005..009 + seções | G ✅ |
| 9 | Transversais | SEC-002, DB-004, INFRA-001..002, TEST-001 | G ✅ |
| 10 | Roadmap | IMPLEMENTATION-ROADMAP | P ✅ |

Decisões abertas registradas como pendência (não bloqueiam a Parte 1): P2 corações, P3 taxonomia de disciplinas, P13 imagens de referência.
