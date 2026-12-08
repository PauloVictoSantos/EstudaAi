# LAB-004 — Executor seguro de código

## 1. Objetivo
Compilar e executar código não confiável de alunos em sandbox isolado, com limites, e julgar contra testes.

## 2. Status atual
PROPOSTA DE ARQUITETURA. Spec DS etapa 1: pipeline API → Fila → Sandbox (microVM ou contêiner com gVisor, imagem por linguagem, sem rede, usuário sem privilégio) → Juiz → Resultado; limites e status listados abaixo. ADR-011.

## 3. Arquitetura
```mermaid
flowchart LR
  W[apps/web /code/run|submit] -->|valida, cria code_job| PG[(code_jobs)]
  W -->|enqueue| Q[(Redis/BullMQ: code-run, code-submit)]
  Q --> R[services/code-runner<br/>pool de workers]
  R -->|runsc gVisor| S1[sandbox python]
  R --> S2[sandbox node/ts]
  R --> S3[sandbox gcc/g++]
  R --> S4[sandbox java]
  R -->|resultado assinado HMAC| Q2[(code-results)]
  Q2 --> WK[apps/worker] --> PG
  WK -->|attempt submit| ATT[attempts passos 4–8]
  WK -.SSE.-> W
```
| Decisão | Escolha | Alternativa avaliada |
|---|---|---|
| Isolamento | contêiner efêmero por execução com runtime **gVisor (runsc)**, seccomp, cgroups v2 | Firecracker (mais isolamento, mais ops); isolate/Judge0 CE (rápido de subir; usar se prazo curto, mantendo os mesmos contratos) |
| Hospedagem | VMs dedicadas (não serverless), rede de saída bloqueada no host | — |
| Imagens | 1 por linguagem, versões fixadas por digest; Python 3.x, Node LTS (JS; TS compilado com `tsc --noEmit false` ou `esbuild`), GCC (C17/C++20), OpenJDK LTS | — |
| Comunicação | só via fila; runner não acessa BD nem segredos do app; mensagens assinadas (`RUNNER_SHARED_SECRET`, SEC-001) | — |

## 4. Limites por execução (DS)
| Recurso | Limite |
|---|---|
| Tempo | da atividade (padrão 1 s CPU por teste), teto global 10 s por job |
| Memória | 128 MB (256 MB Java) |
| CPU | 1 vCPU, prioridade baixa |
| Rede | bloqueada (sem interface de rede) |
| Arquivos | raiz somente leitura; `/tmp` de 16 MB descartado no fim |
| Processos | máximo 32 (sem fork bomb) |
| Saída | truncada em 64 KB |
| Compilação | 10 s, 512 MB |

## 5. Juiz
1. Compila (se aplicável) → `compiled` ou `compile_error` (mensagem com linha).
2. Para cada teste: roda com stdin = `input`; coleta stdout, stderr, exit code, tempo, memória.
3. Compara conforme `comparison` (QBK-001 `code_editor`): `exact_ignore_trailing_ws` padrão (DS: "Saída exata, espaço final ignorado").
4. Veredito por teste: `ok | wrong_answer | runtime_error | time_limit | memory_limit | output_limit`.
5. Job: `executed` (sem erros de execução), `passed` (visíveis 100%), `submitted` (submit concluído; `is_correct` só com 100% de visíveis+ocultos).
6. Ocultos retornam só `{id, ok}` (BR-LAB-004); stderr de ocultos nunca vai ao cliente.

## 6. Dados
`code_jobs`, `code_job_results` em DB-002 [LAB].

## 7. Contratos (spec DS etapa 1)
`POST /code/run`, `POST /code/submit`, `GET /code/jobs/:id` em API-002 [LAB].

## 8. Regras
| ID | Regra |
|---|---|
| BR-LAB-020 | Runner nunca recebe dados pessoais: só código, linguagem, testes e limites. |
| BR-LAB-021 | Cada execução em sandbox novo; nada persiste entre jobs. |
| BR-LAB-022 | Fila com prioridade: `submit` > `run`; `run` descartado se o aluno disparar outro para a mesma atividade. |
| BR-LAB-023 | Falha de infraestrutura (não do código) → job `error`, tentativa sem penalidade e reenfileirada até 2×. |
| BR-LAB-024 | Publicação de `code_editor` exige `reference_solution` passando em todos os testes (QBK-001 §10). |

## 9. Segurança
Ameaças e mitigação: fuga de contêiner (gVisor + seccomp + usuário sem privilégio + host dedicado), mineração/abuso de CPU (limites + rate limit BR-LAB-017), exfiltração (sem rede), DoS por saída (truncagem), fork bomb (pids.max), leitura de testes ocultos (testes montados só durante a execução do caso, fora do diretório do aluno; ocultos nunca no stdout retornado). Pentest antes de abrir ao público.

## 10. Observabilidade
Métricas: tempo na fila (p95 < 2 s), tempo de execução, taxa de `error` de infraestrutura (< 0,5%), uso por linguagem (INFRA-002). Alerta se fila > 200 jobs.

## 11. Dependências
ADR-011, LAB-003, ARCH-004, SEC-001, INFRA-001/002.

## 12. Critérios de aceitação
- Suíte de ataques (fork bomb, loop infinito, alocação de 2 GB, `socket()`, leitura de `/etc`, escrita fora de `/tmp`, 10 MB de saída) → todos contidos com veredito correto e host íntegro.
- Exercício DS executa em < 3 s ponta a ponta (p95) com fila vazia.
- Testes ocultos nunca aparecem em respostas da API (teste de contrato).

## 13. Testes
Suíte por linguagem (hello world, erro de compilação, runtime error, TLE, MLE); suíte de segurança no CI do runner; carga: 50 jobs/s sustentados.

## 14. Pendências
Hospedagem do runner (provedor de VM); teto de custo; suporte a bibliotecas (numpy etc.) fora da v1.
