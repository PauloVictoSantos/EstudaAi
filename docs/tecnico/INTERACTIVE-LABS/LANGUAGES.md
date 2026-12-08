# LAB-005 — Laboratório de idiomas

## 1. Objetivo
Exercícios de listening, speaking, reading, writing e vocabulário com microfone, reconhecimento de fala, reprodução de áudio, pronúncia e conversação com IA.

## 2. Status atual
PROPOSTA DE ARQUITETURA. DS: categoria de medalhas Idiomas (Vocabulário, Conversador, Pronúncia, Ritmo de idiomas) e regra "compreensão (objetiva), escrita (normalização e variações aceitas) e reconhecimento de fala, separado da análise de pronúncia" (BR-LAB-009). Não há telas de idiomas nem trilha de idiomas no DS (PEND-002, PEND-004).

## 3. Habilidades e tipos
| Habilidade | Tipos | Correção |
|---|---|---|
| Listening | `listening` (áudio + escolha/ditado), `fill_the_gap` com áudio | objetiva / normalizada |
| Speaking | `speaking` (repetir frase, responder pergunta) | ASR + pronúncia (§5) |
| Reading | `multiple_choice`, `true_false`, `matching` sobre texto | objetiva |
| Writing | `short_text`, `fill_the_gap`, `open_response` (frase/parágrafo) | normalização + variações; rubrica IA para livre |
| Vocabulário | `vocab_card` (flashcard ativo), `matching`, `listening` | objetiva; cartões FSRS `vocab` (LEARN-005) |
| Conversação | `conversation` (diálogo com IA por cenário) | rubrica IA ao final |
Níveis CEFR A1–C1 como tag (`cefr:a1`) nas atividades e itens de vocabulário.

## 4. Áudio
| Item | Definição |
|---|---|
| Reprodução | áudios de atividades pré-gerados (TTS neural do provedor, voz por idioma) e armazenados no Storage; velocidade 1× e 0,75×; até 3 reproduções por item em listening avaliado |
| Gravação | `MediaRecorder` (WebM/Opus; fallback MP4/AAC no Safari), 16 kHz mono, máx. 30 s por fala, 3 min por conversa por voz; upload por URL assinada |
| Permissão de microfone | pedida no 1º uso com explicação; negada → atividade `speaking` vira "Pular sem penalidade" e alternativa escrita |
| Ambiente | medidor de nível antes de gravar; silêncio > 3 s encerra |
| Privacidade | áudio retido 30 dias para revisão e apagado (SEC-002); nunca usado para treinar modelos; menores exigem consentimento (BR-AI-009) |

## 5. Speaking: ASR separado de pronúncia (BR-LAB-009)
```
1. ASR (provedor via adaptador `SpeechProvider.transcribe`) → texto + confiança por palavra
2. Compreensão: similaridade normalizada entre transcrição e alvo/respostas aceitas
   (WER com tolerância a contrações; ≥ 0,8 → "entendido")
3. Pronúncia (`SpeechProvider.assessPronunciation`, opcional por flag): precisão, fluência, completude 0–100 por palavra/fonema
4. score = 0,7·compreensão + 0,3·pronúncia (se disponível), is_correct = compreensão ≥ 0,8
```
Adaptadores: ASR com Gemini (áudio como entrada, AI-001) ou serviço de speech-to-text dedicado; avaliação de pronúncia requer serviço especializado (decisão pendente de fornecedor). Web Speech API do navegador só como fallback não avaliativo (inconsistente entre navegadores).

## 6. Conversação com IA
| Item | Definição |
|---|---|
| Cenários | catálogo `conversation_scenarios` (ex.: pedir comida, apresentar-se), com nível CEFR, papel da IA, objetivos e palavras-alvo |
| Modo | texto ou voz (voz = gravação → ASR → IA → TTS da resposta) |
| Regras da IA | fala só no idioma-alvo; frases curtas no nível do aluno; corrige no fim, não a cada fala (salvo erro que impede compreensão); recusa assuntos fora do cenário |
| Encerramento | objetivos cumpridos ou 12 turnos; avaliação por rubrica: cumprimento de objetivos, gramática, vocabulário, fluência (0–4 cada) + 3 correções sugeridas |
| Limites | 5 conversas/dia; orçamento AI-001 |

## 7. Regras
| ID | Regra |
|---|---|
| BR-LAB-009 | Reconhecimento de fala avaliado separado da pronúncia. |
| BR-LAB-025 | Falha de ASR/microfone nunca conta como erro (status `error` ou pular). |
| BR-LAB-026 | Escrita aceita variações cadastradas (contrações, grafias britânica/americana quando permitido). |
| BR-LAB-027 | Palavra "aprendida" (métrica `vocab_learned`) = cartão `vocab` com 2 revisões `Good` em dias diferentes. |
| BR-LAB-028 | Conversa concluída (métrica `conversations_completed`) exige ≥ 6 turnos do aluno e ≥ 1 objetivo cumprido. |
| BR-LAB-029 | `longest_streak_languages` conta dias com ≥ 1 sessão de idiomas concluída. |

## 8. Dados
`vocab_items`, `audio_submissions`, `speech_assessments`, `conversation_scenarios`, `conversations`, `conversation_turns` em DB-002 [LAB-LANG].

## 9. Contratos
`POST /media/upload-url`, `GET /vocab/due`, `POST /conversations`, `POST /conversations/:id/turns`, `POST /conversations/:id/finish` em API-002 [LAB-LANG]. `speaking` usa `POST /attempts` com `response.audio_submission_id` (202).

## 10. Segurança
Upload só de áudio (MIME e duração checados no servidor, transcodificação), URL de 5 min. Moderação nas conversas (BR-AI-010).

## 11. Dependências
LAB-001, AI-001, AI-002 (TTS do tutor), LEARN-005, GAM-002, SEC-002.

## 12. Critérios de aceitação
- `speaking` com áudio de referência correto → compreensão ≥ 0,8; áudio em silêncio → `error`, não erro do aluno.
- Microfone negado → atividade pulada sem impacto em XP/sequência/mastery.
- Conversa de 6 turnos com objetivo cumprido incrementa `conversations_completed` 1×.

## 13. Testes
Corpus de áudios de teste (nativos/não nativos, ruído) por idioma; adaptador fake; e2e de permissões no Chrome/Safari/Android.

## 14. Pendências
Fornecedor de avaliação de pronúncia; idiomas da v1 (inglês? espanhol?) e trilhas (PEND-002); telas no DS.
