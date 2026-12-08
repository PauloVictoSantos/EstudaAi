> **Nota de alinhamento (2026-12-08):** o projeto usa MongoDB + autenticação JWT própria, não Supabase/Postgres. Leia este arquivo como modelo lógico (entidades, campos, regras de acesso); a implementação segue `src/lib/db.ts` e `src/lib/auth.ts`. Ver `../ALINHAMENTO-CODIGO.md`.

# SEC-001 — Autenticação e permissões

## 1. Objetivo
Definir login, sessão, papéis, autorização e gestão de segredos.

## 2. Status atual
NÃO IMPLEMENTADO. DS tem telas Login (e-mail/senha, "Esqueci minha senha", Google, Apple) e Cadastro. Papéis e políticas: PROPOSTA.

## 3. Autenticação
| Item | Definição |
|---|---|
| Provedor | Supabase Auth |
| Métodos | e-mail + senha; OAuth Google; Sign in with Apple; magic link opcional (flag) |
| Senha | mínimo 8 caracteres, checagem de senha vazada (HIBP do Supabase) |
| Verificação | e-mail confirmado antes de acessar conteúdo pago/IA; navegação livre permitida |
| Sessão | `@supabase/ssr`: cookies httpOnly, `SameSite=Lax`, `Secure`; access token 1 h, refresh rotativo |
| Middleware | Next.js middleware renova sessão; rotas `(app)` exigem sessão; `(auth)` redireciona se logado |
| Recuperação | link de reset via Supabase; expira 1 h |
| Proteção | rate limit no login (Supabase) + CAPTCHA (Turnstile/hCaptcha) após 5 falhas |
| MFA | TOTP obrigatório para `admin`, `reviewer`; opcional aluno |
| Menores | criança (< 12) exige consentimento do responsável; adolescente com padrões protetivos (SEC-002 §4) |

## 4. Papéis (RBAC)
| Papel | Pode |
|---|---|
| `student` | ler conteúdo publicado, enviar tentativas, ler/editar os próprios dados |
| `editor` | criar/editar conteúdo e atividades em `draft`, gerar questões com IA |
| `reviewer` | aprovar/publicar atividades e questões de IA (BR-AI-001), regrade |
| `admin` | papéis, flags, auditoria, suporte LGPD |
Um usuário pode ter vários papéis. Concessão/remoção grava `audit_log`.

## 5. Autorização em camadas
| Camada | Controle |
|---|---|
| Middleware | sessão válida |
| Handler (`withApi`) | `auth: 'public'|'user'|{ role }` |
| Serviço | regras de domínio (dono do recurso, conteúdo desbloqueado) |
| BD | RLS (DB-003) — última linha de defesa |
Service role key só em código servidor (`server-only`), nunca no bundle cliente.

## 6. Segredos
| Segredo | Onde |
|---|---|
| `SUPABASE_SERVICE_ROLE_KEY` | web (servidor), worker |
| `GEMINI_API_KEY` | worker, web servidor (só via AI-001) |
| `REDIS_URL` | web, worker |
| `RUNNER_SHARED_SECRET` | worker ↔ runner (HMAC das mensagens) |
Gerenciados no provedor de deploy; `.env.example` sem valores; scanner de segredos no CI (gitleaks).

## 7. Validações e erros
`ERR-UNAUTHENTICATED`, `ERR-FORBIDDEN` (API-001). Tentativa de acesso a recurso alheio retorna 404 (não revela existência).

## 8. Critérios de aceitação
- Login e-mail, Google e Apple funcionam em preview.
- Rota `(app)` sem sessão redireciona para `/login`.
- Aluno não acessa rotas de editor (403) e RLS bloqueia mesmo com chamada direta ao PostgREST.
- Build falha se `SERVICE_ROLE` for importado em arquivo client.

## 9. Testes
e2e de login/logout/reset; unit do `withApi` por papel; RLS (DB-003 §7); teste de bundle.

## 10. Dependências
DB-002 §4.2, DB-003, API-001, SEC-002.

## 11. Pendências
Fluxo de consentimento parental (SEC-002); SSO escolar (fora da v1).
