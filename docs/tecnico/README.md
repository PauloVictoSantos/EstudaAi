# EstudaAI — Documentação técnica

Fonte única da verdade para implementar o EstudaAI com Claude Code.

## Como usar
1. Ler `MASTER-INDEX.md` (mapa e status de cada documento) e `GLOSSARY.md`.
2. Ler o documento do módulo + os IDs que ele cita em "Dependências". Não ler o resto.
3. Implementar na ordem de `IMPLEMENTATION-ROADMAP.md` (Parte 10).

## Regras para agentes (obrigatórias)
| ID | Regra |
|---|---|
| R-01 | Status: IMPLEMENTADO, PARCIALMENTE IMPLEMENTADO, NÃO IMPLEMENTADO, PROPOSTA DE ARQUITETURA. Hoje nada é IMPLEMENTADO (ARCH-001 §3). |
| R-02 | Schema SQL existe só em `DATABASE/SCHEMA.md` (DB-002). Contratos HTTP só em `API/CONTRACTS.md` (API-002). Outros docs referenciam por ID. |
| R-03 | Decisões arquiteturais só em `ARCHITECTURE/ADR.md` (ARCH-003). Regras de negócio só em `ARCHITECTURE/BUSINESS-RULES.md` (ARCH-006). |
| R-04 | Migrations destrutivas (DROP, rename, mudança de tipo com perda, DELETE em massa) exigem autorização explícita do dono do produto. Padrão: expand → migrate → contract. |
| R-05 | Correção, XP, energia, mastery e conquistas são calculados só no servidor (BR-CORE-001). |
| R-06 | Não misturar planejado com existente: código novo atrás de feature flag até cumprir os critérios de aceitação do doc. |
| R-07 | Preservar funcionalidades existentes: toda mudança roda a suíte de regressão (TEST-001) antes de merge. |
| R-08 | Nenhum segredo no repositório; chaves via variáveis de ambiente (SEC-001). |

## Estrutura
```
docs/
├── README.md · MASTER-INDEX.md · GLOSSARY.md · IMPLEMENTATION-ROADMAP.md
├── 00-DIAGNOSTICO-E-PLANO.md
├── ARCHITECTURE/  ARCH-001..006
├── DATABASE/      DB-001..004
├── QUESTION-BANK/ QBK-001..003
├── LEARNING-ENGINE/ LEARN-001..005
├── AI/            AI-001..005
├── GAMIFICATION/  GAM-001..002
├── INTERACTIVE-LABS/ LAB-001..009
├── API/           API-001..002
├── SECURITY/      SEC-001..002
├── INFRASTRUCTURE/ INFRA-001..002
└── TESTING/       TEST-001
```
