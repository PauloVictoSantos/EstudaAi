# ARCH-003 — Registro de decisões arquiteturais (ADR)

Registro único. Outros documentos citam `ADR-NNN`. Status: Aceita · Proposta · Pendente (decisão do produto).

| ID | Decisão | Status | Contexto | Consequência |
|---|---|---|---|---|
| ADR-001 | Monólito modular Next.js + worker + code-runner | Aceita | sem código, equipe pequena | 3 deployáveis; fronteiras por lint |
| ADR-002 | Supabase (Postgres, Auth, Storage) como plataforma de dados | Aceita | padrão técnico do prompt; RLS nativo | lock-in moderado; Drizzle mantém SQL portátil |
| ADR-003 | Servidor é a única autoridade de correção, XP, energia, mastery e conquistas | Aceita | spec DS etapa 1 | front nunca envia score/XP; anti-fraude |
| ADR-004 | Tentativa processada em uma transação com idempotência + outbox | Aceita | spec DS: passos 1–8 numa transação, chave por tentativa | reenvio não duplica recompensa; efeitos pesados assíncronos |
| ADR-005 | Mastery v1 = Elo por habilidade (aluno) e por item (dificuldade) | Aceita | sem dados históricos; Elo funciona com 0 respostas e calibra itens online | simples, explicável; ver ADR-006 |
| ADR-006 | BKT e IRT 2PL só após gatilho de volume (≥ 200 respostas/item ou ≥ 1.000 alunos ativos por disciplina) | Proposta | IRT exige calibração; BKT exige parâmetros por habilidade | coleta de dados desde o dia 1 (DB-004) |
| ADR-007 | Revisão espaçada com FSRS (ts-fsrs) por item de revisão | Aceita | algoritmo aberto, superior a SM-2 | estado FSRS por (user, review_card) |
| ADR-008 | Energia (raio) é o único recurso; corações **não adotados** | Pendente (PEND-001) | DS: "sem corações"; prompt pede corações | se aprovado corações, entra como GAM-001 §variante desligada por flag |
| ADR-009 | IA via gateway único (AI-001) com prompts versionados, cache, orçamento e log | Aceita | custo, troca de modelo, auditoria | nenhum módulo chama SDK Gemini direto |
| ADR-010 | CodeMirror 6 como editor; Monaco só desktop opcional | Aceita | DS: leve no toque | um componente `CodeEditor` com adaptador |
| ADR-011 | Executor: fila + sandbox gVisor/microVM, sem rede, limites do DS | Aceita | execução de código não confiável | serviço separado, sem acesso a BD |
| ADR-012 | RAG com pgvector no mesmo Postgres | Aceita | volume inicial pequeno; evita outro serviço | índice HNSW; migrar se > 10 M vetores |
| ADR-013 | Contratos em Zod compartilhado (`packages/contracts`) gerando OpenAPI | Aceita | fonte única API-002 | front e back validam igual |
| ADR-014 | Migrations só aditivas sem autorização; padrão expand→migrate→contract | Aceita | regra do prompt | DB-001 bloqueia DROP em CI |
| ADR-015 | Taxonomia única `subject`; categorias de conquista independentes de disciplina | Proposta (PEND-002) | P3 do diagnóstico | conquista pode filtrar por `subject` |
| ADR-016 | "Conquista" = série com 1–7 tiers; marco único = 1 tier | Aceita | P5 | uma só tabela de definição |
| ADR-017 | Raridade derivada do tier, não armazenada | Proposta | P8, prompt pede raridade | sem coluna extra; função pura |
| ADR-018 | Eventos de domínio em tabela outbox + BullMQ; sem broker externo na v1 | Aceita | simplicidade | entrega at-least-once; consumidores idempotentes |
| ADR-019 | Tempo e fuso: tudo em UTC no BD; `users.timezone` IANA para dia/sequência | Aceita | spec DS: fuso do aluno | corte diário configurável |
| ADR-020 | Feature flags em tabela própria para tudo PROPOSTA até aceite | Aceita | R-06 | rollout gradual |
