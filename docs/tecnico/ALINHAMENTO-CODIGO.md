# Alinhamento: documentação técnica × código atual

A documentação em `docs/tecnico/` foi escrita a partir do design system, sem olhar o código. Este arquivo diz o que vale quando os dois divergem.

**Regra geral:** o código manda em stack e infraestrutura; os docs mandam em produto, regras de negócio e no que ainda não existe.

| Tema | Docs propõem | Código tem (fonte de verdade hoje) | Situação |
|---|---|---|---|
| Banco | Supabase/Postgres + pgvector, RLS (DATABASE/*) | MongoDB (`src/lib/db.ts`, ~40 coleções) | **Decidido: manter MongoDB.** Ler SCHEMA.md como modelo lógico, não como DDL. |
| Autenticação | Supabase Auth (SECURITY/AUTH-PERMISSIONS) | JWT próprio com `jose` + bcrypt (`src/lib/auth.ts`, `src/middleware.ts`) | **Decidido: manter JWT próprio.** RLS vira checagem por `userId` no servidor. |
| IA | Gateway Gemini por tiers via env (AI/AI-GATEWAY) | Gemini com tetos por aluno/global e `ai_chamadas` (`src/lib/ia/`, `src/lib/custos.ts`) | Equivalente. Código vale. |
| Execução de código | Executor gVisor no servidor (INTERACTIVE-LABS/CODE-EXECUTION) | Pyodide/JS em Web Worker no navegador (`public/workers/`, `src/lib/execucao/`) | Código vale; servidor só se surgirem linguagens que não rodam no navegador. |
| Editor | CodeMirror 6 | CodeMirror 6 (`EditorCodigo.tsx`) | Alinhado. |
| Revisão espaçada | FSRS | FSRS (`src/lib/fsrs.ts`, `src/lib/trilha/srs.ts`) | Alinhado. |
| Domínio | Elo de maestria | `dominio_habilidades` + TRI/TCT (`src/lib/tri.ts`) | Comparar fórmulas antes de mudar. |
| Gamificação | XP + energia (raio), 23 medalhas × 7 tiers, sem corações | XP, níveis, ofensiva, ligas, cristais/diamantes, loja, energia atrás da flag `ENERGIA_ATIVA` (`src/lib/gamificacao/`) | Ligas e loja continuam. Energia implementada (GAM-001 §7, ver §2 do doc). Medalhas evolutivas (GAM-002) implementadas: 23 medalhas × 7 tiers em `src/lib/gamificacao/medalhas.ts`, coleções `user_medalhas` e `medalha_eventos`, `GET /api/medalhas` e `PATCH /api/medalhas/:id/visto`; 12 medalhas ativas e 11 "em breve" (métrica ainda não medida). O XP por tier (25–2500) fica atrás da flag `MEDALHAS_XP` (desligada): com ela, a 1ª lição de um aluno novo rende ~100 XP só de medalhas e sobe 3 níveis; decisão de produto antes de ligar. As 44 conquistas antigas continuam como "marcos". |
| Busca semântica (RAG) | pgvector | Não existe | Usar MongoDB Atlas Vector Search. |
| Redação, ENEM, PDFs, inglês por voz, offline/PWA, Android, push | Parcial ou ausente nos docs | Existem | Preservar. Docs devem ser estendidos, não o código removido. |

## Próximos passos
1. Banco e auth decididos (2026-12-08): MongoDB + JWT próprio. Supabase/Postgres fora do plano.
2. Implementar o que falta segundo os docs, na stack escolhida: ~~energia~~ (feito, flag `ENERGIA_ATIVA`), ~~catálogo de medalhas~~ (feito; ver nota abaixo), ~~estados de erro/vazio~~, ~~modo escuro~~ (Claro/Escuro/Sistema).
3. GAM-002 §15 diz "49 corretas → a 50ª sobe `questoes.mestre` 3→4", mas pelos limiares do §5 (1, 10, 50…) a 50ª sobe 2→3. O código segue a tabela de limiares; corrigir o critério no doc.
4. LGPD (SEC-002): exportação de dados feita (`GET /api/me/exportar`, botão em Configurações › Conta; varre todas as coleções, sem segredos nem dados de terceiros). Pendentes por decisão do responsável (2026-12-08): exclusão de conta (apaga dados, exige autorização), idade e consentimento do responsável (aguarda parecer jurídico sobre o ECA Digital), cabeçalhos de segurança e observabilidade.
