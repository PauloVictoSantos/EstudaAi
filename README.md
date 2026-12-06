# EstudaAI

Duas partes num app só: a **Trilha de 5 anos** (Matemática, Português, Programação e Inglês, com gamificação) e o **modo ENEM** (questões reais dos PDFs, TRI, redação).

## Trilha de 5 anos

| Comando | O que faz |
|---|---|
| `npm run content:sync` | Carrega `content/` (currículo, lições publicadas, vocabulário) no MongoDB. Rode depois de cada mudança. |
| `npm run content:validar [-- --cruzada]` | Validadores: schema, KaTeX, tamanho, duplicatas, contas em Python, testes de código. Relatório em `content/relatorio-validacao.md`. |
| `npm run content:gerar -- --modulo=mat-1-02 [--planejar]` | Gera as lições do módulo com o Gemini (status `rascunho`). |
| `npm run content:gerar -- --licao=mat-1-02-05 --instrucao="..."` | Regenera uma lição. |
| `npm run content:publicar -- --modulo=mat-1-02` | Marca como publicado depois de revisar no VS Code. |
| `npm run content:importar -- --fonte=ngsl --arquivo=NGSL.csv [--traduzir]` | Importa a NGSL para o vocabulário. |
| `npm run content:importar -- --fonte=exercism --pasta=... --licao=...` | Converte casos do Exercism em testes Python. |

Telas: `/hoje` (plano do dia), `/trilha`, `/licao/[id]`, `/revisao`, `/chefao/[modulo]`, `/treino/[habilidade]`, `/ingles` (vocabulário, conversa, áudio, escrita), `/perfil` (conquistas, loja), `/progresso`, `/config`, `/admin/conteudo`.

| Parte | Onde |
|---|---|
| Regras de jogo (XP, níveis, sequência, liga, chefão) | `src/lib/gamificacao/regras.ts` (puro) e `motor.ts` (servidor, idempotente) |
| Revisão espaçada, plano do dia, correção | `src/lib/trilha/srs.ts`, `plano.ts`, `correcao.ts`, `servidor.ts` |
| Geradores paramétricos | `src/lib/geradores/` |
| Execução de código no navegador (Pyodide) | `public/workers/`, `src/lib/execucao/` |
| IA (tutor, dissertativa, código, áudio, conversa) | `src/lib/ia/` (teto diário e custo em `ai_chamadas`) |


Next.js 15 (App Router) + TypeScript + MongoDB + Motion + Gemini. Usa questões **reais** dos PDFs das provas,
com texto e imagens como no caderno.

## Rodar

1. Node 20+ e `npm install`.
2. **Terminal 1:** `npm run db` sobe um MongoDB local em `127.0.0.1:27017`, sem instalação. Os dados ficam em
   `.mongo-data/`, e esse terminal precisa ficar aberto. Se preferir, use um MongoDB próprio ou o Atlas e ajuste o `MONGODB_URI`.
3. Preencha `.env.local` (modelo em `.env.example`): `MONGODB_URI`, `AUTH_SECRET` e, se quiser, `GEMINI_API_KEY`.
4. **Terminal 2:** com os PDFs em `provas/` (veja [provas/LEIA-ME.md](provas/LEIA-ME.md)), rode `npm run ingest`, uma vez só, por uns 5 minutos.
5. `npm run dev` → http://localhost:3000

## Como os PDFs viram questões

| Etapa | Arquivo |
|---|---|
| Identifica prova/gabarito, ano, dia, caderno, cor | `src/lib/pdf/identify.ts` |
| Texto com posição, colunas, faixas largas, marca d'água, fonte quebrada | `src/lib/pdf/extract.ts` |
| Figuras: tinta da página que sobra depois de apagar o texto | `src/lib/pdf/extract.ts` (`detectFigures`) |
| Questões em blocos de texto + figura, alternativas (também em grade/imagem), fórmulas | `src/lib/pdf/parse.ts` |
| Leitura pelo Gemini de páginas com texto ilegível | `src/lib/pdf/ocr.ts` |
| Parâmetros oficiais do INEP (microdados) | `src/lib/pdf/microdados.ts` |
| Ingestão no MongoDB (imagens em WebP na coleção `images`) | `scripts/ingest.ts` |

## Métodos (conforme "ENEM – Procedimentos de Análise", Inep 2021)

- **TRI**: modelo logístico de 3 parâmetros, `P = c + (1 − c) / (1 + exp[−a(θ − b)])`, proficiência por EAP
  com 40 pontos de quadratura e priori normal, escala `100θ + 500` (`src/lib/tri.ts`). Usa os parâmetros oficiais
  quando o `ITENS_PROVA_AAAA.csv` é importado; senão, estima `b` pelo acerto dos alunos.
- **Análise clássica (TCT)**: % de acerto, % por alternativa, grupos superior/inferior de 27%, índice de
  discriminação e correlação bisserial por alternativa, com alerta de possível erro de gabarito (`src/lib/tct.ts`, tela `/analise`).

## Outras peças

| Parte | Onde |
|---|---|
| Caderno de erros (FSRS-4.5) | `src/lib/fsrs.ts` |
| XP, níveis, sequência, conquistas | `src/lib/game.ts`, `src/lib/progress.ts` |
| Redação: corretor local + Gemini | `src/lib/essay.ts`, `src/lib/ai.ts` |
| Gemini (JSON validado, imagens na explicação) | `src/lib/gemini.ts` |
| Offline: IndexedDB + service worker (imagens incluídas) | `src/lib/offline.ts`, `public/sw.js` |

Telas: `/login`, `/onboarding`, `/prova`, `/questoes`, `/redacao`, `/painel`, `/progresso`, `/analise`.
O gabarito nunca vai para o navegador durante a sessão: a correção acontece em `POST /api/attempts`.

## Testes

```bash
npm test          # TRI, TCT, FSRS, gamificação, parser, identificação de arquivos, microdados
npm run typecheck
```

## Redefinição de senha (e-mail)

O link "Esqueci minha senha" envia um e-mail pelo [Resend](https://resend.com). Configure no `.env.local` e na Vercel:

- `RESEND_API_KEY`: chave da API do Resend.
- `EMAIL_FROM`: remetente, ex.: `EstudaAI <nao-responda@seudominio.com>` (sem domínio verificado, use `onboarding@resend.dev`, que só entrega para o e-mail da sua conta no Resend).
- `APP_URL` (opcional): endereço do site usado no link, ex.: `https://estudaai-phi.vercel.app`.

Sem `RESEND_API_KEY`, em desenvolvimento o link aparece no terminal do `npm run dev`.

## Notificações (lembrete de estudo)

1. Na Vercel, crie as variáveis `VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`, `VAPID_SUBJECT` e `CRON_SECRET` (os valores estão no `.env.local`; para gerar chaves novas: `npx web-push generate-vapid-keys`). Trocar as chaves VAPID desliga as notificações de todos os aparelhos já inscritos.
2. No GitHub (Settings → Secrets and variables → Actions), crie o secret `CRON_SECRET` com o mesmo valor. O workflow `Lembretes` chama `/api/cron/lembretes` a cada 15 minutos.
3. No app, cada pessoa ativa em Configurações → Lembrete → "Ativar notificações".

Regras: lembrete no horário escolhido se ainda não estudou; às 21h, aviso de "fogo em risco" se tem sequência e não estudou; no máximo 1 de cada por dia; nada no dia de folga.

## Limites de IA (Gemini)

Toda chamada ao Gemini passa por `src/lib/ia/index.ts`, que confere três travas e registra o custo em `ai_chamadas`:

| Variável | Padrão | O que limita |
|---|---|---|
| `AI_GLOBAL_DAILY_CALLS` | 800 | chamadas por dia no app inteiro (cota do Google) |
| `AI_GLOBAL_DAILY_CAP_USD` | 3 | gasto por dia no app inteiro |
| `AI_DAILY_CAP_USD` | 0.50 | gasto por aluno por dia |
| `AI_LIMITES` | ver `src/lib/custos.ts` | usos por recurso por aluno, ex.: `{"correcao_redacao": 20}` |
| `AI_FUSO` | America/Manaus | fuso da virada do dia (meia-noite) |

Na redação, o corretor local roda enquanto o aluno digita (grátis); o Gemini só roda no botão "Correção inteligente".

## Economia (Estratégia de Pontuação e Gamificação)

Todos os valores ficam em `src/lib/gamificacao/economyConfig.ts`. As fórmulas puras estão em `economia.ts` e `regras.ts`, com testes em `economia.test.ts`. Os testes com banco estão em `gamificacao.fluxo.test.ts`. "Diamantes" são os cristais do app.

**XP por lição concluída**

- O degrau é definido pelo nível em que a lição **começou**:
  - níveis 1–4: 15 XP;
  - níveis 5–9: 12 XP;
  - níveis 10–14: 10 XP;
  - nível 15 ou mais: 5 XP.
- Fórmula: `XP = max(1, round(degrau × 0,85^erros × 0,75^ajudas))`.
- Não há bônus de perfeição: o teto é o degrau.
- O XP é dividido nas 3 etapas em inteiros que somam o total (10 → 4/3/3).
- Lição não aprovada (abaixo de 70%) não rende XP nem diamantes.

**Anti-farm**

- Fórmula: `XP = max(1, round(XP × 0,5^r))`, onde r = quantas vezes a lição já foi concluída na temporada (`licao_progresso.rep`).

**Diamantes**

- Lição concluída pela 1ª vez: 5.
- Repetição: `max(1, round(5 × 0,5^r))`.
- Módulo inteiro concluído: +100, uma vez por temporada (`user_stats.modulosBonusPagos`).
- Erros e ajuda não reduzem diamantes.
- Subir de nível não dá diamantes.

**Loja**

| Item | Preço (diamantes) |
|---|---|
| Moldura neon | 300 |
| Moldura floresta | 300 |
| Tema oceano | 500 |
| Tema pôr do sol | 500 |
| Congelamento | 50 |

- O débito é atômico: sem saldo, a compra é bloqueada.

**Níveis**

- A curva continua a mesma: `xpToNext(L) = round((100 + 15 × L^1,3) × 0,2)`.
- O nível vem só do XP: nenhuma migração dá nível sem o XP correspondente.
- Simulação com 3 lições perfeitas por dia:
  - nível 5 no 3º dia;
  - nível 15 em cerca de 4 semanas;
  - nível 30 em cerca de 7 meses;
  - nível 50 em cerca de 2 anos.

**Ofensiva**

- Conta os dias com pelo menos 1 lição concluída. Revisão e meta de XP não contam.
- A chama tem três estados: apagada, amarela pulsante (em risco hoje) e laranja viva (garantida hoje).
- Marcos de 3, 7, 30, 100 e 365 dias dão chama maior e uma tela de comemoração.
- O congelamento (protetor) mostra o selo congelado (`components/Ofensiva.tsx`).
- Sem congelamento guardado, a tela avisa antes de a ofensiva ser perdida.

**Ligas semanais** (`ligas.ts`)

- São 10 divisões, de Bronze a Diamante, disputadas pelo XP da semana.
- Os grupos têm até 30 alunos da mesma divisão e da mesma faixa de nível (1–4, 5–9, 10–14, 15+).
- Os 7 primeiros sobem e os 5 últimos descem.
  - Em grupos menores as vagas são proporcionais, e sempre pelo menos 1 sobe.
- A semana vira na segunda-feira e o resultado é calculado quando o aluno volta a ganhar XP.
- Semana sem estudo não muda a divisão.

**Reset de temporada** (`scripts/reset-temporada.ts`)

1. Faça o backup (`mongodump`) e guarde-o por 30 dias.
2. Ligue `AVISO_TEMPORADA` com a data e publique o app.
3. Teste em homologação.
4. Troque `TEMPORADA_ATUAL` e publique.
5. Rode `npm run temporada:reset -- --dry-run`.
6. Rode `npm run temporada:reset -- --executar --backup-feito`. O comando pede para digitar `ZERAR-<temporada>`.
7. Rode `npm run temporada:reset -- --verificar`.

O que o reset faz:

- **Zera:**
  - XP;
  - nível;
  - liga;
  - ofensiva e recordes;
  - anti-farm;
  - bônus de módulo;
  - diamantes (`--manter-diamantes` preserva).
- **Preserva:**
  - itens comprados e equipados;
  - congelamentos;
  - conquistas;
  - histórico de lições;
  - preferências e perfil.
- É idempotente e grava auditoria em `auditoria_admin`.
- O servidor recusa pontos de eventos com data anterior ao início da temporada (sessões offline antigas).
- O aparelho descarta as sessões offline pendentes de antes do reset.
