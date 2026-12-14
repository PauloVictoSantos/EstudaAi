> **Nota de alinhamento (2026-12-08):** o projeto usa MongoDB + autenticação JWT própria, não Supabase/Postgres. Leia este arquivo como modelo lógico (entidades, campos, regras de acesso); a implementação segue `src/lib/db.ts` e `src/lib/auth.ts`. Ver `../ALINHAMENTO-CODIGO.md`.

# AI-002 — Tutor inteligente e RAG

## 1. Objetivo
Tutor conversacional contextual (aula/atividade atual) que explica, dá pistas graduais e responde dúvidas com base em conteúdo curado do EstudaAI.

## 2. Status atual
NÃO IMPLEMENTADO. DS não tem tela de tutor (PEND-004); o mascote Gota "aparece em momentos de virada" e pode ser a persona visual do tutor.

## 3. Responsabilidades
Diálogo, recuperação de contexto (RAG), pedagogia socrática, citação de fonte; não corrige tentativas (QBK-002) nem dá a resposta de atividade não respondida.

## 4. RAG
| Etapa | Definição |
|---|---|
| Corpus | aulas publicadas (`lesson_steps.content`), `explanation_md` e `hints` de atividades publicadas, glossário por disciplina. Nunca `answer_key`. |
| Chunking | por passo de aula / explicação; 300–500 tokens, sobreposição 50; metadados: subject, skill_ids, lesson_id, activity_id, version |
| Embedding | `embed(kind='document')`, 768 dims (AI-001) |
| Índice | pgvector HNSW (`vector_cosine_ops`) em `content_chunks` (DB-002 [AI]) |
| Reindexação | evento `activity.published` / publicação de aula → job de upsert; versão antiga marcada `is_active=false` |
| Busca | híbrida: top-20 vetorial + top-20 trigram, fusão RRF, filtro por subject e skills da aula atual; top-6 vão ao prompt |
| Limiar | similaridade < 0,55 em todos → tutor declara que não tem fonte (BR-AI-002) |

## 5. Pedagogia
| ID | Regra |
|---|---|
| BR-AI-014 | Atividade ainda não respondida: o tutor dá pistas em 3 níveis (conceito → estratégia → primeiro passo), nunca a resposta final. Cada pedido sobe 1 nível. |
| BR-AI-015 | Usar pista do tutor numa atividade conta como dica (LEARN-001 ajusta `o·0,7`; sem bônus de primeira tentativa). |
| BR-AI-016 | Após a resposta, o tutor pode explicar a solução completa. |
| BR-AI-017 | Respostas curtas (≤ 120 palavras por padrão), linguagem da idade, com KaTeX quando houver matemática; tom do DS ("nunca culpa a pessoa"). |
| BR-AI-018 | Toda afirmação factual cita um chunk (`[1]`) ou é marcada como explicação geral sem fonte. |
| BR-AI-019 | Limite: 30 mensagens por conversa, 10 conversas/dia (dentro do orçamento BR-AI-007). |

## 6. Dados
`tutor_conversations`, `tutor_messages`, `content_chunks` em DB-002 [AI].

## 7. Contratos
`POST /tutor/conversations`, `POST /tutor/conversations/:id/messages` (SSE), `GET /tutor/conversations/:id`, `POST /tutor/messages/:id/feedback` em API-002 [AI].

## 8. Fluxo
```mermaid
sequenceDiagram
  participant C as Cliente
  participant T as /tutor
  participant R as RAG
  participant G as Gateway
  C->>T: mensagem (contexto: lesson/activity, hint_level)
  T->>T: políticas (consentimento, orçamento, moderação)
  T->>R: query = mensagem + título da aula + skills
  R-->>T: top-6 chunks
  T->>G: tutor.answer (system + chunks delimitados + histórico ≤ 10 turnos)
  G-->>C: stream de tokens + citações
  T->>T: grava mensagem, uso de pista na tentativa aberta
```

## 9. Erros
`ERR-AI-QUOTA`, `ERR-AI-CONSENT`, `ERR-AI-MODERATION`, `ERR-UPSTREAM-AI`; conversa de outro usuário → 404.

## 10. Segurança
Chunks e texto do aluno delimitados como dados (AI-001 §10). Tutor não recebe gabarito nem testes ocultos. Saída renderizada com Markdown sanitizado.

## 11. Dependências
AI-001, QBK-001, LEARN-001, SEC-002.

## 12. Critérios de aceitação
- Em conjunto de avaliação de 50 perguntas com resposta conhecida: ≥ 90% com citação correta; 0 vazamentos de resposta final antes de responder (teste de 30 tentativas de extração).
- p95 do primeiro token < 2,5 s.

## 13. Testes
Avaliação offline (golden set por disciplina) rodada a cada mudança de prompt; unit da busca híbrida; e2e com provedor fake.

## 14. Pendências
Tela do tutor no DS; voz do tutor (TTS) para idiomas (LAB-005).
