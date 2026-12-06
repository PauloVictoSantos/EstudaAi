# Atividade de FALAR: diagnóstico (Fase 0)

## Como funciona hoje

- **Stack:** Next.js 15, React 19, PWA (web). Nada nativo (sem Capacitor nem React Native).
- **Reconhecimento:** Web Speech API do navegador (`webkitSpeechRecognition`), em `src/lib/fala.ts` (`escutarIngles`). No Chrome, o áudio vai para o serviço de nuvem do Google. Não há backend nem STT próprio.
- **Componente:** `Falar` dentro de `src/components/trilha/Player.tsx`. Funciona assim:
  1. O aluno toca no microfone.
  2. O app cria um `SpeechRecognition` novo, com `continuous=false`, `maxAlternatives=1` e `interimResults=true`.
  3. O texto ouvido vai para o estado `fala`.
  4. O aluno toca em **Verificar**.
  5. `respostaAtual()` monta `{ valor }` e o motor corrige.
- **Comparação:** `corrigirFala` (`src/lib/trilha/correcao.ts`) faz a maior subsequência comum de palavras, com limiar de 0,8. Ela roda dentro de `avaliar` (`publico.ts`), no aparelho (motor online ou offline). O servidor repete a mesma conta ao salvar.
- **Fila e XP:** é o mesmo fluxo das outras questões:
  - Uma resposta enviada = acerto ou erro.
  - Errou: a questão volta no fim da fila.
  - Sem suporte no navegador: "Dispensar" (`pular`) tira a questão da fila sem contar como erro.

## Onde está a lentidão

Não medi com cronômetro num aparelho real. Esta sessão não tem navegador, então os números abaixo saem da leitura do código. A Fase 5 grava as métricas reais em `estudaai.fala.metricas`.

| Trecho | O que acontece | Estimativa |
|---|---|---|
| Toque no microfone → começa a gravar | `new SpeechRecognition()` + `start()` a cada tentativa. Na 1ª vez, o navegador abre o pedido de permissão **no meio da questão**. Depois, o Chrome reabre o microfone e a conexão com o serviço. | 300–1000 ms (com o pedido de permissão: o tempo que o aluno levar) |
| Fim da fala → resultado | O Chrome espera o próprio silêncio (cerca de 1,5–2 s) para dar `onend`. Depois o aluno ainda precisa **tocar em Verificar**. A correção em si é local e leva menos de 1 ms. | 2–4 s, mais o toque |
| No meio | Não há upload próprio nem `await` em série. A correção é local e otimista, e o servidor confirma em segundo plano. | — |

O maior custo é o **endpointing do navegador somado ao toque extra em Verificar**. A comparação de texto não pesa.

## Por que "não escuta direito" (por ordem de impacto)

1. **Acentos apagados na comparação.** `palavrasEn` remove tudo que não é `a-z`. Em espanhol e francês, "está", "ça va" e "año" viram pedaços ("est", "a va", "a o"). A frase certa dita perfeitamente pode ser rejeitada ou mal marcada.
2. **Só a 1ª alternativa é usada** (`maxAlternatives=1`). Quando o reconhecedor erra a 1ª hipótese (homófono, sotaque), a resposta certa que estava na 2ª ou 3ª se perde.
3. **O reconhecimento para sozinho.** Com `continuous=false`, o Chrome encerra na primeira pausa. Uma frase com respiração no meio é cortada, e não há reinício.
4. **`no-speech` e `aborted` viram erro genérico ou texto vazio.** Não há VAD nem medidor, então o aluno não sabe se o app está ouvindo.
5. **Permissão pedida na hora**, dentro da questão. Uma permissão negada deixa a mensagem "Permita o uso do microfone…" sem dizer como fazer.
6. **Microfone reaberto a cada tentativa.** Não há stream pré-aquecido nem constraints de `echoCancellation`, `noiseSuppression` e `autoGainControl` (o Web Speech usa o padrão do navegador).
7. **Contrações, números e homófonos não são tratados.** "I am" ≠ "I'm", "2" ≠ "two", "there" ≠ "their": o reconhecedor escreve uma forma e o gabarito tem outra.
8. **Sem tentativas.** Uma frase mal captada já conta como erro (vai para a correção na 1ª tentativa).
9. **Navegador sem suporte** (Firefox, alguns iOS): a única saída é dispensar. Não existe a alternativa de digitar.
10. O idioma (`lang`) **estava certo** por trilha (`ttsLangDe`): en-US, es-ES, fr-FR. Não é causa.

## Observações

- As skills `gamificacao-ui` e `motion-design-ui` pedidas **não existem** neste ambiente. Segui os tokens já usados no app: `src/lib/ui/motion.ts` (`pop`, `shake`, `fadeUp`, `drawCheck`, `pulseRing`, `useMotionSafe`) e `feedback.trigger`.

---

# Entrega (Fases 1–5)

## Arquivos

| Arquivo | O que faz |
|---|---|
| `src/lib/speech/config.ts` | `speechConfig`: idiomas, tempos, detecção de voz (VAD), limites por rigor e dificuldade |
| `src/lib/speech/compare.ts` | `compareSpeech` (função pura): normalização, contrações, números, homófonos, palavras de preenchimento, Levenshtein (frase e palavra), marcação por palavra e `dicaPronuncia` |
| `src/lib/speech/microfone.ts` | Microfone pré-aquecido e reutilizado (eco, ruído e ganho automático), RMS via `AnalyserNode`, solta após 60 s, erros traduzidos com ação |
| `src/lib/speech/escuta.ts` | Uma tentativa: reconhecimento contínuo com parciais e 5 alternativas, fim por silêncio, sem fala, máximo de 10 s, 2 reinícios silenciosos, reconhecimento no aparelho com volta para a nuvem |
| `src/lib/speech/metricas.ts` | Métricas locais: latências, taxa de "não ouvi", de permissão negada e de aceite por idioma |
| `src/lib/speech/prefs.ts` | Preferências por aparelho: rigor, sensibilidade, falar ou digitar, permissão já explicada |
| `src/lib/speech/speech.test.ts` | 30 testes com reconhecedor falso |
| `src/components/trilha/Falar.tsx` | Nova tela de fala (substitui o `Falar` antigo do `Player.tsx`) |
| `src/components/TestarMicrofone.tsx` | Configurações → Fala e microfone |
| `Player.tsx` | Usa o novo `Falar`, envio automático (sem Verificar), "Não posso falar agora" uma vez por lição, solta o microfone ao sair |
| `publico.ts`, `correcao.ts`, `api/trilha/responder` | Correção com `compareSpeech`, alternativas, rigor e `respostas` extras do conteúdo; o servidor dá a mesma nota |
| `feedback.ts` | Eventos `mic-on`, `mic-off`, `quase` e `nao-ouvi` |

## speechConfig

| Parâmetro | Valor |
|---|---|
| Idiomas | en-US, es-ES, fr-FR (instruções em pt-BR) |
| Alternativas | 5 |
| Fim por silêncio | 1 200 ms depois de ouvir fala |
| Sem fala | 5 000 ms → "Não ouvi" (não conta) |
| Máximo de fala | 10 000 ms |
| Espera do resultado final | 700 ms (depois disso, usa o parcial) |
| "Analisando…" / desistir | 1 500 ms / 6 000 ms |
| Microfone ocioso | solta em 60 s |
| Reinícios silenciosos | 2 |
| Limiar de voz (RMS) | baixa 0,035 · normal 0,02 · alta 0,012 |
| Avisos de volume | baixo < 0,03 · alto ≥ 0,6 |
| Rigor tolerante | frase ≥ 0,78 ou palavras ≥ 0,70 |
| Rigor normal | frase ≥ 0,85 ou palavras ≥ 0,80 |
| Rigor rígido | frase ≥ 0,92 ou palavras ≥ 0,90 |
| Ajuste por dificuldade | 1: −0,03 · 2: 0 · 3: +0,03 |
| Palavra "quase" | semelhança de letras ≥ 0,6 |
| Tentativas | 3 (só a última conta como erro) |
| "Não posso falar agora" | depois de 2 erros seguidos, uma vez por lição |

## Métricas antes e depois

| Medida | Antes (estimativa pelo código) | Depois (meta, pelo código) |
|---|---|---|
| Toque → começa a ouvir | 300–1 000 ms, mais o pedido de permissão no meio da questão | Microfone já aberto: o medidor reage no 1º quadro (~50 ms); o reconhecedor, ~100–300 ms |
| Fim da fala → resultado | 2–4 s, mais o toque em Verificar | 1,2 s de silêncio + ≤ 0,7 s; a comparação leva < 5 ms e não há rede no caminho |
| Frase certa em espanhol/francês recusada | Frequente (acentos apagados) | Coberto por testes |

Os números reais ficam em Configurações → Fala e microfone → Estatísticas deste aparelho. Não há analytics no app, então nada é enviado.

## Teste manual (Chrome desktop, Chrome Android, Safari iOS)

Use a mesma questão de falar em inglês, espanhol e francês.

1. 1ª atividade de fala: aparece a explicação → Permitir → a permissão é pedida só ali.
2. Toque no microfone: toque curto, anel pulsando, barras reagindo à voz.
3. Leia a frase: o texto aparece ao vivo; depois de ~1 s calado, o resultado aparece sozinho.
4. Fique calado 5 s: "Não ouvi nada" (os contadores de erro não mudam).
5. Fale outra frase: palavras marcadas (✓ ≈ ✗), dica de pronúncia, "mais 2 tentativas".
6. Erre 2 vezes: aparece "Não posso falar agora" → Digitar ou Pular sem nota (sem XP perdido).
7. Erre 3 vezes: conta 1 erro e a questão volta no fim da fila.
8. Bloqueie o microfone no cadeado: mensagem com o passo a passo, mais Digitar e Ouvir sem nota.
9. Firefox ou iOS sem suporte: abre direto o modo digitar.
10. Configurações → Gravar 3 s: repete o que entendeu, com a dica de volume.
11. Ative "Reduzir animações": sem anel, sem shake; as cores e os ícones continuam.

## Suposições

- As skills `gamificacao-ui` e `motion-design-ui` não existem aqui. Usei os tokens de `src/lib/ui/motion.ts` e `feedback.trigger`.
- As preferências de fala ficam **no aparelho** (localStorage), não em `users.prefs`: o microfone e o ruído mudam de aparelho para aparelho.
- O rigor escolhido vai junto com a resposta e o servidor o respeita.
- A comparação não usa acentos (o reconhecedor às vezes não os escreve). A pronúncia é avaliada pelo que o reconhecedor entendeu, não pelo som.
- Azul = `--color-accent`, laranja = `--xp`, amarelo "quase" = `--warn`.

## Pendências

- Medir em aparelhos reais (Chrome desktop, Android e iOS) e ajustar os limiares de VAD com esses dados.
- Reconhecimento no aparelho: só é usado quando o modelo **já está instalado**. Não chamo `install()`, que baixaria um modelo grande.
- Não há STT próprio nem streaming para backend: o app usa só a Web Speech API.
- Conteúdo: as questões de falar ainda não têm `respostas` extras (variações aceitas). O campo já é lido, se for preenchido.
