# GLOSSARY

Termo canônico → nome técnico (código/BD). Usar sempre o nome técnico em código; o termo de UI só na interface.

## Conteúdo
| Termo (UI) | Técnico | Definição |
|---|---|---|
| Disciplina | `subject` | Área de conhecimento (matemática, programação, idiomas, português, biologia, física, química, lógica). Taxonomia única (resolve P3). |
| Trilha | `trail` | Sequência ordenada de cursos de uma disciplina. Pode ser estática ou dinâmica (LEARN-003). |
| Curso | `course` | Conjunto de unidades. Ex.: Álgebra. |
| Unidade | `unit` | Grupo de módulos dentro do curso. |
| Módulo | `module` | Aulas curtas + avaliação do módulo. |
| Aula | `lesson` | Uma ideia por tela; contém passos (`lesson_step`) e atividades. |
| Atividade | `activity` | Unidade avaliável de qualquer tipo (questão, blocos, código, fala). Versionada. |
| Questão | `item` | Atividade de resposta objetiva ou curta do banco de questões (QBK-001). Toda questão é atividade; nem toda atividade é questão. |
| Tipo de atividade | `activity_type` | `multiple_choice`, `true_false`, `drag_and_drop`, `fill_the_gap`, `matching`, `math_problem`, `logic_challenge`, `interactive_explanation`, `block_order`, `code_editor`, `speaking`, `listening`, `essay`, … (lista fechada em QBK-001). |
| Habilidade | `skill` | Menor unidade de domínio medida. ID hierárquico: `prog.io.ler-e-escrever-inteiro`. |
| Avaliação do módulo | `module_assessment` | Atividade composta que fecha o módulo; custa 3 de energia (BR-GAM-004). |
| Revisão | `review` | Sessão de itens vencidos no agendador FSRS (LEARN-005). Não gasta energia. |

## Avaliação e aprendizagem
| Termo | Técnico | Definição |
|---|---|---|
| Tentativa | `attempt` | Envio de resposta a uma atividade. Imutável. Chave de idempotência obrigatória. |
| Correção | `grading` | Resultado do corretor do tipo (`score` 0–1, `is_correct`, `feedback`). |
| Corretor | `grader` | Função servidor por `activity_type` (QBK-002). |
| Domínio | `mastery` | Estimativa 0–1 de que o aluno domina uma habilidade (LEARN-001). |
| Habilidade dominada | `skill_mastered` | `mastery ≥ limiar` com evidência mínima (BR-LEARN-*). |
| Próxima melhor ação | `next_best_action` (NBA) | Recomendação da próxima atividade (LEARN-002). |
| Teste visível / oculto | `visible_test` / `hidden_test` | Casos de teste de código; ocultos só retornam passou/falhou. |
| Job de execução | `code_job` | Execução assíncrona no executor (LAB-004). Status: `queued`, `compiled`, `executed`, `passed`, `submitted`, `failed`, `error`. |

## Gamificação (nomes distintos — resolve P6)
| Termo (UI) | Técnico | Definição |
|---|---|---|
| XP | `xp` | Pontos de experiência; só o servidor concede. |
| Nível do aluno | `user_level` | Inteiro derivado do XP total. Faixas nomeadas: Curioso 1–9, Pensador 10–19, Analista 20–29, Mestre 30+ (`user_rank`). |
| Faixa | `user_rank` | Nome da faixa do nível do aluno. |
| Raio / Energia | `energy` | Único recurso de jogo. Máx. 25 (BR-GAM-*). |
| Coração | `heart` | **NÃO ADOTADO** (ADR-008). |
| Sequência | `streak` | Dias seguidos com meta mínima cumprida, no fuso do aluno. |
| Meta diária | `daily_goal_xp` | 20/30/50/80 XP (Casual/Regular/Séria/Intensa). |
| Desafio diário | `daily_quest` | Missão diária com recompensa; renova no corte diário. |
| Conquista | `achievement` | Série com métrica e 1–7 níveis. Termo técnico único para "medalha" (resolve P5). |
| Medalha | `achievement` (visual) | Representação 3D de uma conquista. Marco único = conquista de 1 nível. |
| Nível da medalha | `achievement_tier` | LV-1..LV-7: Iniciante, Aprendiz, Dedicado, Avançado, Especialista, Mestre, Lendário. Nunca chamar de "nível" sem qualificador. |
| Raridade | `rarity` | Derivada do tier: comum (1–2), rara (3–4), épica (5–6), lendária (7). PROPOSTA (P8). |
| Estado da medalha | `achievement_state` | `locked`, `progress`, `unlocked`, `new`, `evolving`. |

## Técnico
| Termo | Definição |
|---|---|
| Outbox | Tabela `domain_events` gravada na mesma transação; publicada depois ao worker (ARCH-004). |
| RLS | Row Level Security do Postgres/Supabase (DB-003). |
| RAG | Recuperação de trechos do conteúdo curado (pgvector) para fundamentar respostas da IA (AI-002). |
| FSRS | Free Spaced Repetition Scheduler (LEARN-005). |
| Elo | Rating pareado aluno×item por habilidade (ADR-005). |
| Feature flag | Liga código novo por ambiente/usuário (`feature_flags`). |
| DS | Design System EstudaAI v1.0 (4 HTML). Telas citadas como `SCR-*`. |
