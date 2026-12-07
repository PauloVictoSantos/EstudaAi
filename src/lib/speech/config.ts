// Configuração única da atividade de FALAR: idiomas, tempos da captação, detecção de voz e limites da comparação.
// Tudo que é número ajustável mora aqui (Fase 1 e 2 do plano de fala). Sem dependência de navegador: roda no servidor.

export type IdiomaFala = "en" | "es" | "fr";
/** Rigor da comparação (Configurações → Reconhecimento). */
export type Rigor = "tolerante" | "normal" | "rigido";
/** Sensibilidade do microfone (limiar do detector de voz). */
export type SensMic = "baixa" | "normal" | "alta";

export const speechConfig = {
  /** Idioma do reconhecimento por trilha; instruções na tela ficam em pt-BR. */
  lang: { en: "en-US", es: "es-ES", fr: "fr-FR" } as Record<IdiomaFala, string>,
  langInstrucoes: "pt-BR",
  /** Alternativas pedidas ao reconhecedor (todas são comparadas). */
  maxAlternativas: 5,
  tempos: {
    /** Fim automático: silêncio depois de ter ouvido fala. */
    silencioFimMs: 1200,
    /** Tempo máximo de uma gravação. */
    maxFalaMs: 10_000,
    /** Sem fala nenhuma: para e pede para tentar de novo (não conta como erro). */
    semFalaMs: 5_000,
    /** Depois de pedir para parar, quanto esperar o resultado final antes de usar o parcial. */
    finalizarMs: 700,
    /** Microfone pré-aquecido: solta depois deste tempo sem uso. */
    inatividadeMs: 60_000,
    /** Mostra "Analisando…" se o resultado demorar mais que isto. */
    analisandoMs: 1_500,
    /** Desiste e oferece "Tentar de novo". */
    timeoutMs: 6_000,
    /** Reinícios silenciosos quando o reconhecedor para sozinho no meio da fala. */
    reinicios: 2,
    /** Se o volume indica fala mas o reconhecedor não ouviu nada depois deste tempo, ele está "surdo". */
    surdoMs: 1_500,
    /** Quanto de fala (pelo volume) precisa existir para considerar surdo. */
    vozParaSurdoMs: 600,
    /** Espera depois de soltar o microfone, antes de o reconhecedor usá-lo. */
    liberarMicMs: 150,
  },
  /** Detector de voz (RMS de 0 a 1, medido com AnalyserNode). */
  vad: {
    limiarFala: { baixa: 0.035, normal: 0.02, alta: 0.012 } as Record<
      SensMic,
      number
    >,
    /** Fala precisa durar isto para contar (evita estalos). */
    minFalaMs: 120,
    /** Abaixo disto, durante a fala, avisa "fale mais alto". */
    baixo: 0.03,
    /** Acima disto, avisa "fale mais baixo" (microfone estourando). */
    alto: 0.6,
    intervaloMs: 50,
  },
  /** Limites da comparação: aceita se a frase for parecida OU se a maioria das palavras-chave bater. */
  rigor: {
    tolerante: { frase: 0.78, palavras: 0.7 },
    normal: { frase: 0.85, palavras: 0.8 },
    rigido: { frase: 0.92, palavras: 0.9 },
  } as Record<Rigor, { frase: number; palavras: number }>,
  /** Ajuste pela dificuldade da questão (1 iniciante: mais tolerante; 3 avançado: mais rígido). */
  ajusteDificuldade: { 1: -0.03, 2: 0, 3: 0.03 } as Record<number, number>,
  /** Palavra "quase certa": semelhança de letras a partir deste valor. */
  quase: 0.6,
  /** Tentativas por questão antes de contar um erro (só a última conta). */
  tentativas: 3,
  /** Erros seguidos que liberam "Não posso falar agora". */
  errosParaAlternativa: 2,
} as const;

/** Limites efetivos para a comparação (rigor + dificuldade, sempre entre 0,5 e 0,98). */
export function limites(rigor: Rigor = "normal", dificuldade = 2) {
  const base = speechConfig.rigor[rigor] ?? speechConfig.rigor.normal;
  const d =
    speechConfig.ajusteDificuldade[
      Math.min(3, Math.max(1, Math.round(dificuldade)))
    ] ?? 0;
  const c = (x: number) => Math.min(0.98, Math.max(0.5, x + d));
  return { frase: c(base.frase), palavras: c(base.palavras) };
}

export const langDaFala = (idioma: IdiomaFala) => speechConfig.lang[idioma];
export const idiomaDoLang = (lang: string): IdiomaFala =>
  lang.slice(0, 2).toLowerCase() === "es"
    ? "es"
    : lang.slice(0, 2).toLowerCase() === "fr"
    ? "fr"
    : "en";
