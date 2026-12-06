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
