# ARCH-001 — Visão geral do produto

## 1. Objetivo
Plataforma de aprendizagem adaptativa mobile-first (PWA + desktop) que combina trilhas estruturadas, banco de questões, laboratórios interativos por disciplina, IA (tutor, geração, correção) e gamificação baseada em energia e conquistas evolutivas.

## 2. Público e plataformas
| Item | Definição |
|---|---|
| Público | estudantes (inclui menores de 18 → SEC-002), autodidatas |
| Plataforma | web responsiva: 320–767 mobile, 768–1023 tablet, ≥1024 desktop (breakpoints do DS) |
| Idioma | pt-BR (i18n preparado, `next-intl` ou equivalente) |
| Acessibilidade | WCAG 2.1 AA; reduzir animações; contraste AA (DS) |

## 3. Status atual
Não existe código de aplicação. Base: DS v1.0 (protótipos) + spec "Integração com o backend · etapa 1" (proposta). Matriz completa: `00-DIAGNOSTICO-E-PLANO.md` §1.3. Resumo:

| Status | Itens |
|---|---|
| IMPLEMENTADO | nenhum |
| PARCIALMENTE IMPLEMENTADO | design tokens tema claro (CSS/JSON) |
| PROPOSTA DE ARQUITETURA (com spec) | tentativas e correção no servidor, modelo de atividade, conquistas (4 tabelas), executor de código, trilha de programação 8 níveis, regras de correção por disciplina, rotas `/attempts`, `/code/*`, `/medals*` |
| NÃO IMPLEMENTADO (só tela ou ausente) | auth, onboarding, catálogo, exercícios, XP/níveis, energia, sequência, metas, estatísticas, revisão espaçada, IA, tema escuro, LGPD |

## 4. Mapa de capacidades
| Capacidade | Doc | Telas DS |
|---|---|---|
| Conta e onboarding | SEC-001 | SCR-LOGIN, SCR-SIGNUP, SCR-ONBOARDING, SCR-SETTINGS |
| Catálogo e trilhas | LEARN-003/004 | SCR-TRAILS, SCR-COURSE, SCR-COURSE-DESKTOP, SCR-MODULE, SCR-LESSON |
| Prática e avaliação | QBK-001..003 | SCR-EXERCISE, SCR-RESULT |
| Adaptação e revisão | LEARN-001/002/005 | SCR-HOME (próximo passo) |
| IA | AI-001..005 | ausente no DS (pendência de UI) |
| Gamificação | GAM-001/002 | SCR-HOME, SCR-ACHIEVEMENTS, SCR-ACH-DETAIL, SCR-ACH-WEB, SCR-PROFILE |
| Labs | LAB-001..009 | SCR-BLOCKS, SCR-CODE-MOBILE, SCR-CODE-LAB (só programação) |
| Estatísticas | AI-005, DB-004 | SCR-DASHBOARD, SCR-STATS |

## 5. Princípios de produto (do DS, normativos)
1. Estrutura primeiro: trilha mostra posição e próximo passo.
2. Feedback imediato com explicação do raciocínio, não só certo/errado.
3. Errar não custa recurso (ADR-008).
4. Recompensar entender, não repetir (BR-GAM-002).
5. Bloqueado mostra o requisito, nunca "???".

## 6. Fora de escopo (v1)
App nativo iOS/Android; modo offline completo; social/ranking/ligas; monetização; painel de professor/escola (papéis previstos em SEC-001, UI não).

## 7. Pendências
| ID | Pendência | Dono |
|---|---|---|
| PEND-001 | Decidir corações (recomendado: não adotar) | produto |
| PEND-002 | Taxonomia de disciplinas final e trilhas de idiomas/português/ciências | produto |
| PEND-003 | Receber 3 imagens de referência (medalhas, blocos, editor) | produto |
| PEND-004 | Telas: erro, vazio, offline, carregamento, tema escuro, tablet, tutor IA, labs não-programação | design |
| PEND-005 | Corrigir índice/numeração do DS | design |
