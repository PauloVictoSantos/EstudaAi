'use client';
// Som + vibração centralizados. Todo evento visual da biblioteca (components/art, components/game) chama
// feedback.trigger(evento). O som respeita a opção "Sons" (localStorage estudaai.som = '0' desliga); a vibração é
// curta e só acontece onde o aparelho tem. Ganchos: feedback.on(fn) recebe cada evento (analytics, testes, legendas).
//
//   evento        som                          vibração
//   inicio        subida curta                 15 ms
//   acerto        dois toques                  20 ms
//   erro          dois tons descendo           40-60-40
//   conclusao     arpejo                       30-60-30-60-120
//   moedas        tilintar agudo               10 ms
//   bau           abrir (grave → agudo)        25-40-60
//   conquista     fanfarra curta               30-50-80
//   liga-sobe     subida longa                 30-40-30-40-90
//   liga-desce    descida suave                40
//   congelar      cristais subindo             15 ms
//   descongelar   cristais descendo            15 ms
//   mic-on        toque curto agudo            10 ms   (fala: começou a gravar)
//   mic-off       toque curto grave            —       (fala: parou de gravar)
//   quase         tom suave descendo           20 ms   (fala: tentativa que não passou, sem contar erro)
//   nao-ouvi      toque abafado                —       (fala: não ouviu nada)

export type Som = 'inicio' | 'ok' | 'erro' | 'fim' | 'moeda' | 'bau' | 'conquista' | 'liga' | 'liga-desce' | 'congelar' | 'descongelar' | 'mic-on' | 'mic-off' | 'quase' | 'nao-ouvi';
export type FeedbackEvent = 'inicio' | 'acerto' | 'erro' | 'conclusao' | 'moedas' | 'bau' | 'conquista' | 'liga-sobe' | 'liga-desce' | 'congelar' | 'descongelar' | 'mic-on' | 'mic-off' | 'quase' | 'nao-ouvi';

interface Toque { notas: number[]; passo: number; onda: OscillatorType; dur: number; fim: number; vol: number }
const SONS: Record<Som, Toque> = {
  inicio: { notas: [440, 554, 659], passo: 0.08, onda: 'sine', dur: 0.12, fim: 0.25, vol: 0.09 },
  ok: { notas: [660, 880], passo: 0.09, onda: 'sine', dur: 0.14, fim: 0.14, vol: 0.12 },
  erro: { notas: [330, 262], passo: 0.12, onda: 'triangle', dur: 0.16, fim: 0.22, vol: 0.1 },
  fim: { notas: [523, 659, 784, 1047, 784, 1047], passo: 0.12, onda: 'triangle', dur: 0.14, fim: 0.6, vol: 0.12 },
  moeda: { notas: [1319, 1760], passo: 0.05, onda: 'sine', dur: 0.06, fim: 0.12, vol: 0.07 },
  bau: { notas: [262, 392, 523, 784], passo: 0.07, onda: 'triangle', dur: 0.1, fim: 0.35, vol: 0.1 },
  conquista: { notas: [784, 988, 1175, 1568], passo: 0.1, onda: 'triangle', dur: 0.12, fim: 0.5, vol: 0.11 },
  liga: { notas: [392, 523, 659, 784, 1047], passo: 0.09, onda: 'triangle', dur: 0.12, fim: 0.55, vol: 0.11 },
  'liga-desce': { notas: [523, 440, 392], passo: 0.12, onda: 'sine', dur: 0.14, fim: 0.3, vol: 0.08 },
  congelar: { notas: [1568, 2093, 2637], passo: 0.06, onda: 'sine', dur: 0.12, fim: 0.12, vol: 0.06 },
  descongelar: { notas: [2637, 1976, 1319], passo: 0.06, onda: 'sine', dur: 0.12, fim: 0.12, vol: 0.06 },
  'mic-on': { notas: [880], passo: 0.05, onda: 'sine', dur: 0.08, fim: 0.08, vol: 0.07 },
  'mic-off': { notas: [523], passo: 0.05, onda: 'sine', dur: 0.08, fim: 0.08, vol: 0.06 },
  quase: { notas: [440, 392], passo: 0.1, onda: 'sine', dur: 0.12, fim: 0.16, vol: 0.07 },
  'nao-ouvi': { notas: [196], passo: 0.05, onda: 'triangle', dur: 0.14, fim: 0.14, vol: 0.05 },
};
const VIBRACAO: Record<Som, number | number[]> = {
  inicio: 15, ok: 20, erro: [40, 60, 40], fim: [30, 60, 30, 60, 120], moeda: 10, bau: [25, 40, 60], conquista: [30, 50, 80],
  liga: [30, 40, 30, 40, 90], 'liga-desce': 40, congelar: 15, descongelar: 15, 'mic-on': 10, 'mic-off': 0, quase: 20, 'nao-ouvi': 0,
};
const DO_EVENTO: Record<FeedbackEvent, Som> = {
  inicio: 'inicio', acerto: 'ok', erro: 'erro', conclusao: 'fim', moedas: 'moeda', bau: 'bau', conquista: 'conquista',
  'liga-sobe': 'liga', 'liga-desce': 'liga-desce', congelar: 'congelar', descongelar: 'descongelar',
  'mic-on': 'mic-on', 'mic-off': 'mic-off', quase: 'quase', 'nao-ouvi': 'nao-ouvi',
};

let audio: AudioContext | null = null;

/** Toca o som (se ligado) e vibra. */
export function som(tipo: Som) {
  try { if (VIBRACAO[tipo]) navigator.vibrate?.(VIBRACAO[tipo]); } catch { /* sem vibração */ }
  try {
    if (localStorage.getItem('estudaai.som') === '0') return;
    audio ??= new AudioContext();
    if (audio.state === 'suspended') audio.resume().catch(() => {});
    const c = SONS[tipo];
    c.notas.forEach((f, i) => {
      const o = audio!.createOscillator(), g = audio!.createGain(), t = audio!.currentTime + i * c.passo;
      const dur = i === c.notas.length - 1 ? c.fim : c.dur;
      o.frequency.value = f; o.type = c.onda;
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(c.vol, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g).connect(audio!.destination); o.start(t); o.stop(t + dur + 0.01);
    });
  } catch { /* sem áudio */ }
}

const ouvintes = new Set<(e: FeedbackEvent) => void>();

export const feedback = {
  /** Dispara som + vibração do evento e avisa os ouvintes. */
  trigger(e: FeedbackEvent) {
    ouvintes.forEach(f => { try { f(e); } catch { /* ouvinte com erro não para o resto */ } });
    if (typeof window !== 'undefined') som(DO_EVENTO[e]);
  },
  /** Gancho para ouvir os eventos; devolve a função que desliga. */
  on(f: (e: FeedbackEvent) => void) { ouvintes.add(f); return () => { ouvintes.delete(f); }; },
};
