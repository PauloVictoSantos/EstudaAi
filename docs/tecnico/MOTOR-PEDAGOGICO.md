# Motor pedagógico — auditoria e Quality Gate (2026-12-10)

## 1. Auditoria técnica
| Função | Onde está |
|---|---|
| Geração de lições + questões (currículo 1.000) | `scripts/curriculo-1000.ts` + `content/curriculo-1000/prompts/gerar.md` (Gemini via `src/lib/gemini.ts`) |
| Revisão por IA | `prompts/revisar.md` (comando `curriculo:revisar`) |
| Geração/validação das trilhas antigas | `scripts/content.ts`, `scripts/validate-content.ts`, `src/lib/trilha/validar*.ts` |
| Publicação/aprovação humana | `content:publicar` (só trilhas). O currículo 1.000 fica sempre `draft`, nunca é ingerido no MongoDB |
| Adaptativo já existente | `src/lib/fsrs.ts` (repetição espaçada), `src/lib/tri.ts` (TRI 3PL), `src/lib/tct.ts` (estatística clássica de itens) |
| Banco auditado | 162 lotes em `project-files/curriculo/lote-*.json` (324 lições, 6.480 questões: Matemática, PLE, Inglês, Programação parcial) |

Causa na origem: os lotes foram montados com campos preenchidos por modelo fixo. O prompt também não exigia habilidade por questão, feedback por alternativa com raciocínio, posição variada da correta, nem orientação por disciplina (um prompt único para todas).

## 2. Diagnóstico do banco (medido pelo Quality Gate, sem IA)
| Problema | Questões |
|---|---|
| `raciocinio_exigido` é uma de 3 frases fixas, atreladas à dificuldade | 6.480 (100%) |
| `justificativa_alinhamento` = cópia do objetivo da lição | 6.480 (100%) |
| Explicação com menos de 40 caracteres | 6.428 (99%) |
| Feedback dos distratores = "Erro comum de leitura/posição dos algarismos." (inclusive em Inglês e Programação) | 4.752 (todas as de múltipla escolha) |
| Resposta correta sempre na alternativa "a" | 4.752 (todas as de múltipla escolha) |
| Resposta aberta com uma só forma aceita (ex.: "1000" sem "1.000") | 1.728 |
| Correta bem mais longa que as outras (pista) | 585 |
| Enunciado repetido no banco | 170 |
| Texto da correta aparece no enunciado | 53 |
| Alternativas idênticas (duas corretas) | 2 (`les_prog_003_q14`, `les_ple_070_q04`) |

Lições: todas sem comparações e aplicações (campos não existiam) e com explicação abaixo de 120 palavras.

Resultado: **nota média 6,09** nas questões e **7,29** nas lições (só critérios verificáveis). **5.704 needs_revision, 776 regenerate, 0 approved, 0 rejected**. Nenhuma pode ser aprovada porque a precisão conceitual ainda não foi conferida.

## 3. O que mudou
- **Prompts** (`gerar.md`, `revisar.md`): estrutura de lição com 14 seções, categoria da questão, habilidade/conceito/nível cognitivo por questão, justificativa da dificuldade, feedback com o raciocínio de cada distrator, critérios de correção e respostas equivalentes, posição variada, `versao`. O revisor dá nota 0–10 por critério com evidência e marca falhas críticas.
- **Disciplinas** (`src/lib/pedagogia/disciplinas.ts`): orientação específica para Matemática, Línguas (PLE/Inglês/Francês/Espanhol), Ciências (Física/Química/Biologia) e Programação/Lógica, injetada na geração, revisão e correção. O currículo não tem Ciências Humanas.
- **Quality Gate** (`src/lib/pedagogia/qualidade.ts`): pesos do pedido; nota só com critérios medidos (precisão e referências só contam quando uma revisão registra `revisao.precisao_ok`); falha crítica não é compensada pela média; faixas approved ≥ 9 com precisão verificada, needs_revision, regenerate < 6 ou falha estrutural, rejected por gabarito inválido ou erro factual.
- **Comandos**: `npm run curriculo:auditar -- --dir=<lotes> [--saida=x.json]` (sem IA, só leitura); `npm run curriculo:corrigir -- --arquivo=<lote> [--licao=id]` reescreve com Gemini só as questões reprovadas, mantendo o id, com `versao+1` e `substitui`, em `rascunhos/correcoes/`. `curriculo:gerar` passa a rodar o gate e mostrar a nota.
- **Referência revisada** (`content/curriculo-1000/referencia/les_mat_001.v2.json`): lição 1 de Matemática e as 20 questões reescritas à mão, com ids preservados e `substitui: <id>@1`. Mudanças de conteúdo: q10 e q19 trocadas (memorização → leitura com zero; soma → correção de erro), q11 passou a ter troca de centena, q15 foi reclassificada de difícil para média. Ela é o conjunto de regressão: os testes exigem zero alertas e nota ≥ 9.

## 4. Adaptativo
Não foi criado algoritmo novo. Os campos novos (`conceito`, `habilidade`, `categoria`, feedback por alternativa = tipo de erro) são o que FSRS, TRI e TCT, que já existem, precisam para identificar o conceito por questão e o erro recorrente. A dificuldade editorial (`dificuldade`) fica separada da empírica (`b` da TRI e índice de dificuldade da TCT), que só deve ser calibrada com respostas reais.

## 5. Histórico e versões
Nenhum arquivo original foi alterado. Versões novas mantêm o `id` e apontam a anterior em `substitui`. Nada é publicado automaticamente: tudo continua `draft` com `aguardando_revisao_humana: true`.

## 6. Testes
`src/lib/pedagogia/qualidade.test.ts`: 14 testes (gabarito, alternativas duplicadas, ids duplicados, feedback genérico/repetido/ausente, dificuldade incompatível, alinhamento copiado, abertas restritas, posição previsível, faixas de classificação, referência sem alertas, ids preservados, orientação para toda matéria). `tsc` sem erros.

## 7. Pendências que dependem de humano
1. Conferir a precisão de `les_mat_001.v2` e marcar `revisao.precisao_ok` (até lá ela fica needs_revision, nota 10 só nos critérios verificáveis).
2. Rodar `curriculo:corrigir` lote a lote (precisa de `GEMINI_API_KEY`; não foi rodado aqui) e revisar os rascunhos.
3. Corrigir as 2 questões com alternativas idênticas.
4. Escrever referências reais nas lições, quando aplicável.
