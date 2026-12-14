# EstudaAI — guia para o Claude

App de estudos: Trilha de 5 anos (Matemática, Português, Programação, Inglês) com gamificação e modo ENEM (questões reais, TRI, redação). Responda em português.

## Stack real
Next.js 15 (App Router) + React 19 + TypeScript, MongoDB (`src/lib/db.ts`), auth própria JWT (`src/lib/auth.ts`, `src/middleware.ts`), Gemini (`src/lib/ia/`, tetos em `src/lib/custos.ts`), Pyodide em Web Worker (`public/workers/`), Tailwind 4 + shadcn/ui, Vitest.

## Comandos
- `npm run db` (MongoDB local) · `npm run dev` · `npm test` · `npm run typecheck`
- Conteúdo: `npm run content:sync | content:validar | content:gerar | content:publicar`

## Documentação
- `docs/tecnico/MASTER-INDEX.md`: índice da especificação (produto, regras, dados, API, IA, labs, segurança, testes, roadmap).
- `docs/tecnico/ALINHAMENTO-CODIGO.md`: **leia primeiro**. Onde docs e código divergem, o que vale.
- Regras de negócio: `docs/tecnico/ARCHITECTURE/BUSINESS-RULES.md`; economia: `docs/tecnico/GAMIFICATION/`.

## Regras
- O código manda em stack; os docs mandam em regras de produto. Banco e auth decididos: MongoDB + JWT próprio (não migrar para Supabase).
- Nada de migrações destrutivas; preservar funcionalidades existentes (ENEM, redação, ligas, offline, Android).
- Regras puras de jogo ficam em `src/lib/gamificacao/regras.ts`; efeitos no servidor em `motor.ts` (idempotente).
- Nunca push direto na main: branch + PR.
