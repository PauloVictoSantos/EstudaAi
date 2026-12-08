# LEARN-003 — Trilhas dinâmicas

## 1. Objetivo
Permitir trilhas que se adaptam ao aluno: pular conteúdo já dominado, inserir reforço e reordenar módulos opcionais, mantendo a estrutura visual do DS (PathMap em zigue-zague).

## 2. Status atual
PROPOSTA DE ARQUITETURA. DS: Trilhas (Matemática, Lógica, Ciência, Computação), "Trilha recomendada: Fundamentos de matemática — 4 cursos", PathMap com estados (concluído, atual, disponível, bloqueado, opcional). Trilha é estática no DS. Tabelas base `trails`, `trail_courses` (DB-002 §4.3, `kind static|dynamic`).

## 3. Responsabilidades
Gerar e manter o **plano de trilha do aluno** (`user_trail_plans`) a partir da trilha publicada + mastery; não altera o conteúdo publicado.

## 4. Modelo
Trilha estática = sequência fixa (curso → unidade → módulo → aula). Trilha dinâmica = mesma sequência + regras de adaptação aplicadas por aluno:

| Regra | Gatilho | Efeito no plano |
|---|---|---|
| Teste de nivelamento | início da trilha (opcional, DS: Onboarding) | módulos cujas habilidades ficam `mastered` são marcados `skipped_mastered` |
| Pular por domínio | todas as habilidades do módulo `mastered` antes de começá-lo | oferece "pular com avaliação": aprovado na avaliação → `skipped_mastered` |
| Reforço | avaliação do módulo reprovada 2× ou habilidade `needs_review` | insere nó `remediation` (sessão de prática) antes do próximo módulo |
| Opcionais | módulos `is_optional` | aparecem como desvio; não bloqueiam |
| Ritmo | meta diária (BR-GAM-006) | não altera ordem; só estimativa de conclusão |

| ID | Regra |
|---|---|
| BR-LEARN-014 | A trilha dinâmica nunca esconde conteúdo: módulo pulado continua acessível e não dá XP de conclusão. |
| BR-LEARN-015 | Pular módulo exige avaliação aprovada (score ≥ 0,8), nunca só a estimativa de mastery. |
| BR-LEARN-016 | Nó de reforço some quando as habilidades-alvo voltam a `practicing` ou `mastered`. |
| BR-LEARN-017 | Mudança de versão da trilha publicada não apaga progresso: plano é recomputado preservando nós concluídos. |

## 5. Dados
`user_trails` (trilhas que o aluno segue), `user_trail_plans` (nós por aluno) em DB-002 [LEARN].

```ts
type TrailNode = {
  kind: 'module'|'remediation'|'assessment_skip';
  module_id?: Uuid; skill_codes?: string[];
  state: 'completed'|'current'|'available'|'locked'|'optional'|'skipped_mastered';  // estados do PathMap
  position: number;
};
```

## 6. Contratos
`GET /me/trails`, `POST /me/trails` (seguir trilha), `GET /me/trails/:trail_id/plan`, `POST /me/trails/:trail_id/placement` (iniciar nivelamento) em API-002 [LEARN].

## 7. Fluxo
```mermaid
flowchart TD
  A[seguir trilha] --> B{nivelamento?}
  B -- sim --> C[sessão practice nas habilidades-chave] --> D[marcar skipped_mastered]
  B -- não --> E[plano = sequência estática]
  D --> F[plano]
  E --> F
  F --> G[eventos module.completed / skill.mastered / assessment reprovada]
  G --> H[recompute plano] --> F
```

## 8. Validações e erros
Trilha não publicada → `ERR-NOT-FOUND`. Nivelamento já feito → 409 `ERR-PLACEMENT-DONE` (1 por trilha a cada 30 dias).

## 9. Segurança
Plano é do aluno (DB-003). Recomputação só no servidor.

## 10. Dependências
LEARN-001, LEARN-004, QBK-003, DB-002 §4.3.

## 11. Critérios de aceitação
- Aluno que domina todo o módulo 1 e passa na avaliação de pulo vê módulo 1 como `skipped_mastered` e módulo 2 como `current`.
- Duas reprovações na avaliação inserem nó `remediation`.
- Republicar a trilha com novo módulo no meio mantém os concluídos.

## 12. Testes
Unit do recompute (estado → plano); integração com eventos; e2e PathMap.

## 13. Pendências
PEND-002 (taxonomia/trilhas de Idiomas, Português, ciências). Visual de `remediation` e `skipped_mastered` não existe no DS.
