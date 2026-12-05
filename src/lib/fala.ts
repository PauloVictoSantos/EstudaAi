'use client';
// Voz do navegador (Web Speech API): ouvir em inglês, espanhol ou francês e reconhecer a fala. Grátis, sem servidor e sem IA.

let vozes: SpeechSynthesisVoice[] = [];
function carregarVozes() {
  try { vozes = speechSynthesis.getVoices(); } catch { vozes = []; }
}
if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
  carregarVozes();
  speechSynthesis.addEventListener?.('voiceschanged', carregarVozes);
}

/** Vozes do idioma (ex.: "es-ES"): prefere o país pedido e vozes naturais ("Google"/"Natural"), depois qualquer do idioma. */
function vozPara(lang: string) {
  const base = lang.slice(0, 2).toLowerCase();
  const doIdioma = vozes.filter(v => v.lang?.toLowerCase().replace('_', '-').startsWith(base));
  const doPais = doIdioma.filter(v => v.lang.toLowerCase().replace('_', '-') === lang.toLowerCase());
  const natural = (xs: SpeechSynthesisVoice[]) => xs.find(v => /natural|google|neural|samantha|aria|jenny|helena|amelie|thomas|monica|paulina/i.test(v.name));
  return natural(doPais) ?? doPais[0] ?? natural(doIdioma) ?? doIdioma[0] ?? null;
}

export const temVoz = () => typeof window !== 'undefined' && 'speechSynthesis' in window;

/**
 * Há voz para o idioma? `null` = ainda não dá para saber (as vozes carregam depois); `false` = o aparelho não tem
 * voz nesse idioma (o navegador leria com sotaque de outra língua: melhor avisar).
 */
export function temVozPara(lang: string): boolean | null {
  if (!temVoz()) return false;
  if (!vozes.length) carregarVozes();
  if (!vozes.length) return null;
  return vozPara(lang) != null;
}

/** Espera as vozes carregarem (até `ms`); no Chrome a lista chega depois do 1º acesso. */
export function vozesProntas(ms = 1500): Promise<void> {
  if (!temVoz() || vozes.length) return Promise.resolve();
  return new Promise(resolve => {
    const fim = () => { carregarVozes(); resolve(); };
    const t = setTimeout(fim, ms);
    speechSynthesis.addEventListener?.('voiceschanged', () => { clearTimeout(t); fim(); }, { once: true });
  });
}

/** Velocidades do botão de áudio: normal e devagar. */
export const VELOCIDADE_NORMAL = 1;
export const VELOCIDADE_DEVAGAR = 0.7;

/** Fala um texto no idioma `lang` (en-US, es-ES, fr-FR…). velocidade 1 = normal, 0.7 = devagar. Termina ao acabar. */
export function ouvir(texto: string, lang = 'en-US', velocidade = VELOCIDADE_NORMAL): Promise<void> {
  return new Promise(resolve => {
    if (!temVoz() || !texto.trim()) return resolve();
    try {
      speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(texto);
      u.lang = lang; u.rate = 0.95 * velocidade;
      const v = vozPara(lang); if (v) u.voice = v;
      u.onend = () => resolve(); u.onerror = () => resolve();
      speechSynthesis.speak(u);
    } catch { resolve(); }
  });
}

/** Para qualquer fala em andamento. */
export const pararFala = () => { try { if (temVoz()) speechSynthesis.cancel(); } catch { /* nada */ } };

/** Fala em inglês (atalho mantido para o código antigo). */
export const ouvirIngles = (texto: string, velocidade = 1) => ouvir(texto, 'en-US', velocidade);

type Reconhecedor = { lang: string; interimResults: boolean; continuous: boolean; maxAlternatives: number; start(): void; stop(): void; abort(): void;
  onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }> & { isFinal: boolean }> }) => void) | null; onend: (() => void) | null; onerror: ((e: { error: string }) => void) | null };

export const temReconhecimento = () => typeof window !== 'undefined' && !!((window as unknown as { SpeechRecognition?: unknown; webkitSpeechRecognition?: unknown }).SpeechRecognition ?? (window as unknown as { webkitSpeechRecognition?: unknown }).webkitSpeechRecognition);

/** Escuta o microfone e devolve o que foi dito em inglês. `aoParcial` recebe a transcrição enquanto a pessoa fala. */
export function escutarIngles(aoParcial?: (t: string) => void, lang = 'en-US'): { promessa: Promise<string>; parar: () => void } {
  const W = window as unknown as { SpeechRecognition?: new () => Reconhecedor; webkitSpeechRecognition?: new () => Reconhecedor };
  const C = W.SpeechRecognition ?? W.webkitSpeechRecognition;
  if (!C) return { promessa: Promise.reject(new Error('Seu navegador não reconhece voz. Use o Chrome ou o Edge.')), parar: () => {} };
  const r = new C();
  r.lang = lang; r.interimResults = true; r.continuous = false; r.maxAlternatives = 1;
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

// Espanhol e francês dentro de lições em português: marcas e palavras que o português não tem.
// \b do JS só entende a-z; esta fronteira entende letras acentuadas.
const palavras = (marcas: string, lista: string) => new RegExp(`${marcas ? `[${marcas}]|` : ''}(?<![\\p{L}'])(?:${lista})(?![\\p{L}'])`, 'iu');
const PT_FORTE = palavras('ãõ', 'ção|ções|não|você|vocês|obrigad[oa]|também|então|isso|isto|muito|muita|eu|ele|ela|nós|seu|sua|com|em|no|na|nos|nas|um|uma|do|da|dos|das');
const ES = palavras('ñ¿¡', 'el|los|las|yo|usted|ustedes|hola|gracias|buenos|buenas|días|noches|tardes|adiós|hasta|luego|soy|eres|es|está|estoy|muy|bien|cómo|qué|dónde|me|llamo|mucho|gusto|por|favor|perdón|sí|tengo|quiero|hay|una|un|y|con|en');
const FR = palavras('çœèêëîïûù', "le|la|les|je|tu|il|elle|nous|vous|ils|elles|suis|es|est|sommes|êtes|sont|bonjour|bonsoir|salut|merci|beaucoup|au|revoir|oui|non|très|bien|comment|appelle|ça|va|et|un|une|des|du|de|avec|pour|s'il|plaît");
const ES_FORTE = palavras('ñ¿¡', 'el|los|yo|usted|hola|gracias|buenos|buenas|soy|eres|estoy|muy|llamo|adiós|hasta|luego|perdón|quiero|tengo|hay|y');
const FR_FORTE = palavras('œèëîïûù', "le|les|je|tu|il|nous|vous|ils|suis|sommes|êtes|sont|bonjour|bonsoir|salut|merci|beaucoup|revoir|oui|très|comment|ça|et|avec|du|des|s'il|plaît|c'est|j'ai");

/** O trecho parece estar no idioma da trilha (para mostrar o botão de ouvir numa lição escrita em português)? */
export function pareceIdioma(t: string, idioma: 'en' | 'es' | 'fr'): boolean {
  if (idioma === 'en') return pareceIngles(t);
  if (t.trim().length < 2) return false;
  if (PT_FORTE.test(t) && !(idioma === 'es' ? /[ñ¿¡]/ : /[œèëîïûù]/).test(t)) return false;
  return idioma === 'es' ? ES.test(t) && ES_FORTE.test(t) : FR.test(t) && FR_FORTE.test(t);
}
