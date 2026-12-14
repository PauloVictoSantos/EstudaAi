# TEST-001 — Testes e qualidade

## 1. Objetivo
Estratégia única de testes, gates de qualidade e suíte de regressão (R-07). Os testes obrigatórios de cada módulo estão no próprio doc; aqui ficam níveis, ferramentas, padrões e gates.

## 2. Status atual
NÃO IMPLEMENTADO.

## 3. Pirâmide
| Nível | Ferramenta | Escopo | Meta |
|---|---|---|---|
| Unit | Vitest | funções puras `*.rules.ts`, corretores, fórmulas (mastery, FSRS, XP, energia, tiers), parsers (unidades, fórmulas químicas) | cobertura ≥ 90% em `packages/domain` |
| Propriedade | fast-check | corretores, normalização, equivalência, idempotência | invariantes por módulo |
| Contrato | Zod + OpenAPI | toda rota: entrada inválida → 400; saída valida schema; sem `answer_key`/ocultos | 100% das rotas |
| Integração | Vitest + Supabase local (Testcontainers) | pipeline de tentativa, RLS, migrations, outbox/consumidores | caminhos críticos |
| Componentes | Testing Library + jsdom | estados de UI dos labs (LAB-001 §5), acessibilidade (axe) | todos os componentes de atividade |
| E2E | Playwright (Chromium, WebKit, mobile viewport) | jornadas §5 | 100% das jornadas |
| Visual | Playwright screenshots | `<Medal>` 7×7×5, PathMap, telas DS | diffs aprovados em PR |
| Simulação | scripts Monte Carlo | Elo, seleção (QBK-003 §13), NBA | noturno |
| Avaliação de IA | golden sets por task | tutor, geração, redação, rubrica semântica | a cada mudança de prompt |
| Carga | k6 | INFRA-001 §8 | antes de release maior |
| Segurança | ZAP baseline, suíte do runner, gitleaks, `pnpm audit` | SEC-002, LAB-004 | CI |

## 4. Padrões
| Item | Regra |
|---|---|
| Dados de teste | factories tipadas (`packages/db/test/factories`); nunca dados reais |
| Tempo | relógio injetável (`now` como parâmetro) em toda regra que depende de data/fuso |
| IA | provedor fake determinístico com fixtures; chamada real só em suíte de avaliação manual/noturna |
| Executor | runner fake para e2e; runner real só na suíte do runner |
| Flaky | teste instável vai para quarentena com issue; > 7 dias → corrigir ou remover com aprovação |
| Nomes | `describe('<ID do doc>')` (ex. `describe('LEARN-005 FSRS')`) para rastrear requisito → teste |

## 5. Jornadas E2E obrigatórias
1. Cadastro → onboarding → seguir trilha → 1ª aula → feedback → XP/sequência.
2. Errar e acertar no retry (sem XP extra) → resultado da sessão.
3. Concluir módulo → avaliação (−3 energia) → desbloqueio do próximo.
4. Sem energia → NBA sugere revisão → revisão não gasta energia.
5. Conquista sobe de tier → estado `evolving` → abrir detalhe → `unlocked`.
6. Blocos (exercício DS) e código (Executar/Enviar com runner fake).
7. Tutor: pista nível 1→3 sem revelar resposta.
8. Redação enviada → correção assíncrona → nota por competência.
9. Speaking com microfone negado → pular sem penalidade.
10. Exportar dados e excluir conta.

## 6. Gates de CI (bloqueiam merge)
| Gate | Critério |
|---|---|
| lint + typecheck | zero erros |
| unit + propriedade + contrato | 100% passando; cobertura de `packages/domain` ≥ 90% |
| integração | 100% passando |
| migration-guard | sem DDL destrutivo sem marcador (DB-001) |
| e2e smoke | jornadas 1, 3, 6 |
| bundle | ≤ orçamento INFRA-001 §3 |
| segurança | gitleaks limpo; sem vulnerabilidade alta/crítica nova |
Noturno: e2e completo, simulações, visual, avaliação de IA, suíte do runner.

## 7. Regressão e preservação
Toda correção de bug inclui teste que falha antes. Mudança em regra `BR-*` exige atualizar ARCH-006 e o teste com o mesmo ID. Funcionalidades marcadas IMPLEMENTADO só mudam com a suíte completa verde (R-07).

## 8. Dependências
Todos os documentos (cada um lista seus testes obrigatórios).

## 9. Critérios de aceitação
- Pipeline de CI com os gates §6 ativo antes do primeiro módulo de domínio.
- Matriz requisito → teste gerada automaticamente pelos `describe('<ID>')`.
