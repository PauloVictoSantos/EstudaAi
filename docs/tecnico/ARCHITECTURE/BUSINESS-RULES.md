# ARCH-006 — Registro de regras de negócio

Registro único de regras. Documentos de domínio detalham implementação e citam `BR-*`. Origem: **DS** = consta no design system; **PA** = proposta desta documentação. Partes seguintes acrescentam seções; não reescrever IDs existentes.

## CORE — tentativas e correção
| ID | Regra | Origem |
|---|---|---|
| BR-CORE-001 | Front envia só a resposta; correção, XP, energia e conquistas são decididos no servidor. | DS |
| BR-CORE-002 | Toda tentativa tem chave de idempotência; reenviar não duplica recompensa. | DS |
| BR-CORE-003 | Uma atividade conta como correta uma única vez por aluno para XP e métricas de conquista. | DS |
| BR-CORE-004 | Tentativa referencia a versão da atividade usada; mudar a atividade cria nova versão, nunca altera a antiga. | DS (`versao`) |
| BR-CORE-005 | Tentativas são imutáveis; correções posteriores geram registro de regrade auditado. | PA |
| BR-CORE-006 | Rejeitar antes de premiar tentativas com tempo impossível (< limite mínimo por tipo) ou em lote suspeito. | DS |
| BR-CORE-007 | Toda resposta incorreta retorna explicação do raciocínio. | DS |

## LEARN — aprendizagem
| ID | Regra | Origem |
|---|---|---|
| BR-LEARN-001 | Toda atividade referencia ≥ 1 habilidade. | DS (`habilidade`) |
| BR-LEARN-002 | Dificuldade da atividade em escala 1–5 (autor); dificuldade calibrada pelo Elo é separada. | DS + PA |
| BR-LEARN-003 | Desbloqueio padrão linear: próximo módulo após concluir o anterior; trilhas dinâmicas podem liberar por mastery (LEARN-003). | DS + PA |
| BR-LEARN-004 | Módulo = aulas + avaliação do módulo; módulo concluído exige avaliação aprovada. | DS |
| BR-LEARN-005 | Trilha de programação tem 8 níveis; 1 só blocos, 2–4 blocos + editor, 5–8 editor. | DS |
| BR-LEARN-006 | Habilidade dominada: mastery ≥ 0,85, n ≥ 5 e ≥ 2 acertos sem dica nos últimos 3 itens (LEARN-001). | PA |
| BR-LEARN-007 | Perda de domínio (`mastery_efetiva < 0,70`) → `needs_review`; conquistas não são removidas. | PA |
| BR-LEARN-008 | Níveis de domínio: not_started, learning (<0,5), practicing (0,5–0,85), mastered, needs_review. | PA |
| BR-LEARN-009 | Mastery só muda no servidor, no passo 4 da tentativa. | DS + PA |
| BR-LEARN-010 | Remediação de pré-requisito tem prioridade máxima na NBA. | PA |
| BR-LEARN-011 | Sem energia, a 1ª ação sugerida não gasta energia. | DS + PA |
| BR-LEARN-012 | Toda recomendação tem motivo legível. | PA |
| BR-LEARN-013 | NBA recalculada após cada tentativa corrigida. | DS (passo 9) |
| BR-LEARN-014 | Trilha dinâmica nunca esconde conteúdo; pulado não dá XP de conclusão. | PA |
| BR-LEARN-015 | Pular módulo exige avaliação com score ≥ 0,8. | PA |
| BR-LEARN-016 | Nó de reforço some quando a habilidade se recupera. | PA |
| BR-LEARN-017 | Republicar trilha não apaga progresso. | PA |
| BR-LEARN-018..025 | Conclusão de aula/módulo/curso, desbloqueio, refazer e avaliação: ver LEARN-004 §3. | DS + PA |
| BR-LEARN-026..031 | Fila e regras de revisão espaçada: ver LEARN-005 §6. | PA |

## QBK — banco de questões (Parte 3)
| ID | Regra | Origem |
|---|---|---|
| BR-QBK-001 | Item não se repete na mesma sessão. | PA |
| BR-QBK-002 | Item errado volta ao fim da sessão uma vez; a 2ª tentativa não altera mastery nem bônus de primeira tentativa. | DS ("Tentar de novo") + PA |
| BR-QBK-003 | Seleção determinística por seed da sessão. | PA |
| BR-QBK-004 | Item com ≥ 3 relatos ou taxa de acerto fora de [5%, 98%] após 50 respostas sai da seleção e vai para revisão. | PA |
| BR-QBK-005 | Energia é cobrada no início da sessão de aula nova/avaliação, não por item. | DS + PA |
| BR-QBK-006 | Publicação exige habilidade, explicação, gabarito consistente e mídia com texto alternativo. | PA |
| BR-QBK-007 | Atividade publicada é imutável; edição cria nova versão. | DS (`versao`) |

## GAM — gamificação
| ID | Regra | Origem |
|---|---|---|
| BR-GAM-001 | Energia máx. 25. | DS |
| BR-GAM-002 | Aula nova custa 1 energia; avaliação do módulo custa 3; revisão e desafio diário custam 0. | DS |
| BR-GAM-003 | Errar não custa energia nem outro recurso. | DS |
| BR-GAM-004 | Energia recarrega +1 a cada 20 min até o máximo; enche ao bater a meta diária. | DS |
| BR-GAM-005 | XP por atividade definido na atividade (`pontuacao.xp`) + bônus de primeira tentativa / precisão. | DS |
| BR-GAM-006 | Meta diária: 20, 30, 50 ou 80 XP. | DS |
| BR-GAM-007 | Sequência conta dias no fuso do aluno com corte diário configurável. | DS |
| BR-GAM-008 | Faixas de nível do aluno: Curioso 1–9, Pensador 10–19, Analista 20–29, Mestre 30+. | DS |
| BR-GAM-009 | Conquista tem 1–7 tiers; limiares e XP por tier ficam no banco, não no app. | DS |
| BR-GAM-010 | Métricas de conquista vêm de contadores do servidor, nunca de valores enviados pelo app. | DS |
| BR-GAM-011 | Ao subir de tier: grava histórico e devolve estado `new` (primeiro tier) ou `evolving`; estado é limpo ao abrir o detalhe. | DS |
| BR-GAM-012 | Conquistas de domínio (ex. Laços, Funções) leem o modelo de mastery, não contagem de exercícios. | DS |
| BR-GAM-013 | Conquista bloqueada mostra o critério; nunca "???". | DS |
| BR-GAM-014 | Corações não existem (ADR-008, pendente). | DS |
| BR-GAM-015..017 | XP idempotente por fonte, teto de revisão 100/dia, XP não é removido salvo fraude — GAM-001 §4. | PA |
| BR-GAM-018..020 | Dia válido para sequência, quebra, mudança de fuso — GAM-001 §6. | DS + PA |
| BR-GAM-021..023 | Energia: cálculo preguiçoso, estorno por erro do sistema, erro com próxima recarga — GAM-001 §7. | PA |
| BR-GAM-024..025 | 3 desafios diários renovados no corte; progresso por eventos — GAM-001 §8. | DS + PA |
| BR-GAM-026..029 | Conquistas: múltiplos tiers por tentativa, sem regressão, limiares versionados, idempotência — GAM-002 §7. | PA |

## LAB — laboratórios
| ID | Regra | Origem |
|---|---|---|
| BR-LAB-001 | Sem executor real conectado, UI mostra "PRÉVIA" e nunca marca teste como aprovado. | DS |
| BR-LAB-002 | Código ≤ 64 KB por envio. | DS |
| BR-LAB-003 | Atividade de código só conta como concluída no status `submitted` (visíveis + ocultos). | DS |
| BR-LAB-004 | Testes ocultos retornam só passou/falhou, sem entrada nem saída esperada. | DS |
| BR-LAB-005 | Blocos: ordem comparada com uma ou mais ordens válidas. | DS |
| BR-LAB-006 | Física: valor numérico com tolerância + unidade correta (+ etapas quando exigido). | DS |
| BR-LAB-007 | Química: balanceamento verificado por conservação de átomos. | DS |
| BR-LAB-008 | Português com várias respostas válidas: avaliação semântica por rubrica, nunca comparação literal. | DS |
| BR-LAB-009 | Idiomas: reconhecimento de fala avaliado separado da análise de pronúncia. | DS |
| BR-LAB-010..013 | Framework de labs: correção no servidor, alternativa ao arrastar, mídia assinada, assíncrono via SSE — LAB-001 §6. | DS + PA |
| BR-LAB-014..016 | Blocos: 3–12 blocos, Verificar só completo, mostrar saída no acerto — LAB-002 §6. | DS + PA |
| BR-LAB-017..019 | Editor: limites de run/submit, conclusão em qualquer linguagem, tutor após 3 reprovações — LAB-003 §8. | PA |
| BR-LAB-025..029 | Idiomas: falha de ASR não é erro, variações de escrita, palavra aprendida, conversa concluída, sequência de idiomas — LAB-005 §7. | PA |
| BR-LAB-030..032 | Português: acento conta em ortografia, licença de textos, variante brasileira — LAB-006 §6. | PA |
| BR-LAB-033..035 | Biologia: acessibilidade de diagramas, genótipos normalizados, licença de imagens — LAB-007 §5. | PA |
| BR-LAB-036..040 | Física: tolerância, unidades equivalentes, erro carregado, simulação recalculada no servidor, formatos numéricos — LAB-008 §5. | DS + PA |
| BR-LAB-041..044 | Química: coeficientes mínimos, fórmulas, valência, massas molares — LAB-009 §5. | DS + PA |
| BR-LAB-020..024 | Executor: sem PII, sandbox novo por execução, prioridade de submit, falha de infra sem penalidade, solução de referência obrigatória — LAB-004 §8. | DS + PA |

## AI
| ID | Regra | Origem |
|---|---|---|
| BR-AI-001 | Questão gerada por IA só é publicada após validação automática + revisão humana. | PA |
| BR-AI-002 | Tutor responde fundamentado em conteúdo recuperado (RAG) e cita a fonte; sem fonte, declara incerteza. | PA |
| BR-AI-003 | Nota de redação por IA é marcada como estimativa; competências com justificativa. | PA |
| BR-AI-004 | Dados pessoais não são enviados ao provedor de IA além do necessário (SEC-002). | PA |
| BR-AI-005..013 | Gateway: validação de saída, versionamento de prompt, orçamento, PII, consentimento de menores, moderação, cache, temperatura, fallback — ver AI-001 §5. | PA |
| BR-AI-014 | Tutor dá pistas em 3 níveis e nunca a resposta de atividade não respondida. | PA |
| BR-AI-015 | Pista do tutor conta como dica na tentativa. | PA |
| BR-AI-016..019 | Explicação pós-resposta, tamanho e tom, citação, limites do tutor — ver AI-002 §5. | PA |
| BR-AI-020 | Validador de questão usa modelo/prompt diferente e não vê o gabarito. | PA |
| BR-AI-021..023 | Auditoria de itens de IA, limite diário de geração, não copiar questões protegidas — ver AI-003 §5. | PA |
| BR-AI-024..027 | Redação: evidências com trecho real, retenção do texto, 3 correções/dia, reescrita — ver AI-004 §5. | PA |
| BR-AI-028 | Números exibidos nunca vêm da IA. | PA |
| BR-AI-029..030 | Insights sem comparação nominal; explicação personalizada consome orçamento — ver AI-005 §4. | PA |

## SEC e OPS — segurança, privacidade e operação (Parte 9)
| ID | Regra | Origem |
|---|---|---|
| BR-SEC-001 | Criança (< 12) só com consentimento específico do responsável; adolescente com padrões protetivos. | LGPD art. 14 |
| BR-SEC-002 | Verificação de idade além da autodeclaração quando exigida pelo ECA Digital (validar com jurídico). | Lei 15.211/2025 |
| BR-SEC-003 | Menores sem perfil público, ranking, publicidade ou perfilamento comercial; IA/voz com consentimento. | PA |
| BR-SEC-004 | Sem recompensas aleatórias pagas. | PA |
| BR-SEC-005 | Painel do responsável (dados modelados; UI fora da v1). | PA |
| BR-OPS-001..003 | request_id propagado, logs sem PII, retenção de logs/traces/métricas — INFRA-002 §6. | PA |
