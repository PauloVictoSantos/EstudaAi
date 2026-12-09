# SEC-002 — Segurança e LGPD

## 1. Objetivo
Requisitos de proteção de dados (LGPD, Lei 13.709/2018), proteção de crianças e adolescentes (ECA e ECA Digital, Lei 15.211/2025, em vigor desde 17/03/2026) e segurança da aplicação.

## 2. Status atual
NÃO IMPLEMENTADO. DS só tem Configurações (conta, tema, lembrete). Este documento é requisito; validar com jurídico antes do lançamento (pendência).

## 3. Inventário de dados pessoais
| Categoria | Exemplos | Base legal | Retenção |
|---|---|---|---|
| Cadastro | e-mail, nome de exibição, ano de nascimento, fuso | execução de contrato (art. 7º V) | enquanto a conta existir |
| Aprendizagem | tentativas, mastery, progresso, XP | execução de contrato | conta ativa; agregados anônimos após exclusão |
| Conteúdo do aluno | código, textos, redações | execução de contrato | código 1 ano; redações 2 anos (BR-AI-025) |
| Voz | gravações | consentimento específico (dado biométrico potencial: tratar como sensível) | 30 dias (LAB-005) |
| Uso de IA | prompts redigidos, respostas | legítimo interesse + consentimento para menores | 30 dias completo; métricas 1 ano |
| Técnicos | IP (hash), user agent, logs | legítimo interesse (segurança) | 90 dias |
| Consentimentos | `consents` | obrigação legal | 5 anos após revogação |

## 4. Crianças e adolescentes
| ID | Regra |
|---|---|
| BR-SEC-001 | Idade obrigatória no cadastro (ano de nascimento); **criança (< 12)**: conta só com consentimento específico e em destaque de um responsável (LGPD art. 14 §1º), coletado por e-mail do responsável com confirmação; **adolescente (12–17)**: melhor interesse, configurações mais protetivas por padrão. |
| BR-SEC-002 | Verificação de idade não pode se basear só em autodeclaração quando exigido pelo ECA Digital: prever mecanismo adicional (confirmação do responsável) — detalhar com jurídico. |
| BR-SEC-003 | Menores: sem perfil público, sem ranking/social, sem publicidade nem perfilamento para fins comerciais; IA e voz só com consentimento do responsável (BR-AI-009). |
| BR-SEC-004 | Sem recompensas aleatórias pagas ("loot boxes"); a gamificação não tem compras. |
| BR-SEC-005 | Painel do responsável (fora da v1, mas dados modelados): ver progresso e revogar consentimentos. |

## 5. Direitos do titular (art. 18)
| Direito | Implementação | Prazo |
|---|---|---|
| Acesso / portabilidade | `POST /me/data-export` → job gera JSON + arquivos (redações, código) em ZIP; link assinado 7 dias | até 15 dias (resposta simplificada imediata) |
| Correção | `PATCH /me` | imediato |
| Eliminação | `DELETE /me` → período de carência 15 dias (cancelável) → anonimização: apaga perfil, conteúdo, áudio, logs de IA; mantém agregados sem `user_id` (substituído por hash irreversível aleatório); evento `user.deleted` (EVT-016) | ≤ 30 dias |
| Revogação de consentimento | `POST /me/consents` com `granted=false`; efeito imediato nos recursos dependentes | imediato |
| Informação | página de privacidade versionada; `consents.version` | — |
Encarregado (DPO): contato publicado na política.

## 6. Segurança da aplicação
| Área | Controle |
|---|---|
| Transporte | HTTPS/HSTS; cookies `Secure`, `HttpOnly`, `SameSite=Lax` |
| Cabeçalhos | CSP estrita (sem `unsafe-inline` para scripts; nonce), `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy` (microfone só nas telas de idiomas) |
| Entrada | Zod em toda rota; Markdown sanitizado (rehype-sanitize); uploads com MIME/tamanho validados |
| Autorização | camadas SEC-001 §5 + RLS (DB-003) |
| Rate limit | por rota e usuário (INFRA-001) |
| Segredos | SEC-001 §6; rotação semestral |
| Dependências | Dependabot/Renovate + `pnpm audit` no CI; SBOM por release |
| Execução de código | LAB-004 §9 |
| IA | AI-001 §10 (injection, PII) |
| Backups | diários (PITR do Supabase), criptografados, retenção 30 dias; teste de restauração trimestral |
| Criptografia | em repouso pelo provedor; colunas sensíveis (e-mail do responsável) com `pgcrypto` |
| Auditoria | `audit_log` para papéis, publicação, exportação, exclusão, regrade |
| Incidentes | plano de resposta; comunicação à ANPD e titulares em prazo regulamentar |
| Testes | OWASP ASVS nível 2 como checklist; pentest antes do lançamento público |

## 7. Dados
`data_requests`, `guardian_consents` em DB-002 [SEC]; jobs de retenção em DB-004 §6.

## 8. Contratos
`POST /me/data-export`, `GET /me/data-requests`, `DELETE /me`, `POST /me/delete/cancel`, `POST /guardian/consents/:token` em API-002 [SEC].

## 9. Dependências
SEC-001, DB-003, DB-004, AI-001, LAB-004, LAB-005.

## 10. Critérios de aceitação
- Exportação contém todas as tabelas com `user_id` do titular (teste varre o schema).
- Após exclusão + carência, nenhuma linha com o `user_id` em tabelas de `public` (exceto agregados com hash).
- Conta de criança sem consentimento do responsável não acessa conteúdo além do onboarding.
- CSP sem violações nas telas principais (relatório).

## 11. Testes
Teste de completude da exportação/exclusão; e2e do fluxo do responsável; ZAP baseline no CI de staging.

## 12. Pendências
Parecer jurídico sobre verificação de idade (ECA Digital) e base legal de voz; política de privacidade; DPO.
