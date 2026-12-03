'use client';
// Voz do navegador (Web Speech API): ouvir em inglês e reconhecer a fala. Grátis, sem servidor e sem IA.

let vozes: SpeechSynthesisVoice[] = [];
function carregarVozes() {
  try { vozes = speechSynthesis.getVoices(); } catch { vozes = []; }
}
if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
  carregarVozes();
  speechSynthesis.addEventListener?.('voiceschanged', carregarVozes);
}

/** Prefere vozes naturais em inglês americano (as "Google"/"Natural" soam melhor), depois qualquer en-*. */
function vozIngles() {
  const en = vozes.filter(v => v.lang?.toLowerCase().startsWith('en'));
  return en.find(v => /en-us/i.test(v.lang) && /natural|google|samantha|aria|jenny/i.test(v.name))
    ?? en.find(v => /en-us/i.test(v.lang)) ?? en[0] ?? null;
}

export const temVoz = () => typeof window !== 'undefined' && 'speechSynthesis' in window;

/** Fala um texto em inglês. velocidade 1 = normal, 0.75 = devagar. Devolve uma promessa que termina ao acabar. */
export function ouvirIngles(texto: string, velocidade = 1): Promise<void> {
  return new Promise(resolve => {
    if (!temVoz() || !texto.trim()) return resolve();
    try {
      speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(texto);
      u.lang = 'en-US'; u.rate = 0.95 * velocidade;
      const v = vozIngles(); if (v) u.voice = v;
      u.onend = () => resolve(); u.onerror = () => resolve();
      speechSynthesis.speak(u);
    } catch { resolve(); }
  });
}

type Reconhecedor = { lang: string; interimResults: boolean; continuous: boolean; maxAlternatives: number; start(): void; stop(): void; abort(): void;
  onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }> & { isFinal: boolean }> }) => void) | null; onend: (() => void) | null; onerror: ((e: { error: string }) => void) | null };

export const temReconhecimento = () => typeof window !== 'undefined' && !!((window as unknown as { SpeechRecognition?: unknown; webkitSpeechRecognition?: unknown }).SpeechRecognition ?? (window as unknown as { webkitSpeechRecognition?: unknown }).webkitSpeechRecognition);

/** Escuta o microfone e devolve o que foi dito em inglês. `aoParcial` recebe a transcrição enquanto a pessoa fala. */
export function escutarIngles(aoParcial?: (t: string) => void): { promessa: Promise<string>; parar: () => void } {
  const W = window as unknown as { SpeechRecognition?: new () => Reconhecedor; webkitSpeechRecognition?: new () => Reconhecedor };
  const C = W.SpeechRecognition ?? W.webkitSpeechRecognition;
  if (!C) return { promessa: Promise.reject(new Error('Seu navegador não reconhece voz. Use o Chrome ou o Edge.')), parar: () => {} };
  const r = new C();
  r.lang = 'en-US'; r.interimResults = true; r.continuous = false; r.maxAlternatives = 1;
  let texto = '';
  const promessa = new Promise<string>((ok, erro) => {
    r.onresult = e => { texto = Array.from(e.results).map(x => x[0].transcript).join(' ').trim(); aoParcial?.(texto); };
    r.onerror = e => erro(new Error(e.error === 'not-allowed' ? 'Permita o uso do microfone no navegador.' : e.error === 'no-speech' ? 'Não ouvi nada. Tente de novo, falando um pouco mais alto.' : `Erro no reconhecimento de voz (${e.error}).`));
    r.onend = () => ok(texto);
  });
  r.start();
  return { promessa, parar: () => r.stop() };
}

// Detecta trechos em inglês dentro de lições escritas em português (para mostrar o botão de ouvir).
const PT = /[ãõçáéíóúâêôàü]|\b(ao|aos|de|da|das|dos|para|com|que|não|nao|se|um|uma|os|em|na|nos|nas|por|ou|mais|quando|sempre|nunca|é|são|seu|sua)\b/i;
const EN = /'|\b(i|you|he|she|it|we|they|my|your|his|her|our|their|am|is|are|was|were|be|the|an|to|of|in|on|at|for|from|and|or|not|do|does|did|have|has|what|where|how|who|when|why|can|good|morning|afternoon|evening|night|hello|hi|hey|bye|goodbye|see|nice|meet|thanks|thank|please|sorry|yes|no|name|fine|up|too|later|tomorrow|day|teacher|engineer)\b/i;
export const pareceIngles = (t: string) => t.trim().length > 1 && !PT.test(t) && EN.test(t);
