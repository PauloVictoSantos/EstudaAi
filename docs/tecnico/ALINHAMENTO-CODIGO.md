# Alinhamento: documentação técnica × código atual

A documentação em `docs/tecnico/` foi escrita a partir do design system, sem olhar o código. Este arquivo diz o que vale quando os dois divergem.

**Regra geral:** o código manda em stack e infraestrutura; os docs mandam em produto, regras de negócio e no que ainda não existe.

| Tema | Docs propõem | Código tem (fonte de verdade hoje) | Situação |
|---|---|---|---|
| Banco | Supabase/Postgres + pgvector, RLS (DATABASE/*) | MongoDB (`src/lib/db.ts`, ~40 coleções) | **Decisão pendente.** Ler SCHEMA.md como modelo lógico, não como DDL. |
| Autenticação | Supabase Auth (SECURITY/AUTH-PERMISSIONS) | JWT próprio com `jose` + bcrypt (`src/lib/auth.ts`, `src/middleware.ts`) | **Decisão pendente.** RLS vira checagem por `userId` no servidor. |
| IA | Gateway Gemini por tiers via env (AI/AI-GATEWAY) | Gemini com tetos por aluno/global e `ai_chamadas` (`src/lib/ia/`, `src/lib/custos.ts`) | Equivalente. Código vale. |
| Execução de código | Executor gVisor no servidor (INTERACTIVE-LABS/CODE-EXECUTION) | Pyodide/JS em Web Worker no navegador (`public/workers/`, `src/lib/execucao/`) | Código vale; servidor só se surgirem linguagens que não rodam no navegador. |
| Editor | CodeMirror 6 | CodeMirror 6 (`EditorCodigo.tsx`) | Alinhado. |
| Revisão espaçada | FSRS | FSRS (`src/lib/fsrs.ts`, `src/lib/trilha/srs.ts`) | Alinhado. |
| Domínio | Elo de maestria | `dominio_habilidades` + TRI/TCT (`src/lib/tri.ts`) | Comparar fórmulas antes de mudar. |
| Gamificação | XP + energia (raio), 23 medalhas × 7 tiers, sem corações | XP, níveis, ofensiva, ligas, cristais/diamantes, loja (`src/lib/gamificacao/`) | Ligas e loja continuam. Energia e catálogo de medalhas do DS são itens a implementar. |
| Busca semântica (RAG) | pgvector | Não existe | Depende da decisão de banco (Atlas Vector Search ou pgvector). |
| Redação, ENEM, PDFs, inglês por voz, offline/PWA, Android, push | Parcial ou ausente nos docs | Existem | Preservar. Docs devem ser estendidos, não o código removido. |

## Próximos passos
1. Decidir banco/auth (manter MongoDB + JWT, recomendado; ou migrar para Supabase).
2. Implementar o que falta segundo os docs, na stack escolhida: energia, catálogo de medalhas, estados de erro/vazio, modo escuro.
