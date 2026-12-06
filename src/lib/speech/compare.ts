// compareSpeech: compara o que o reconhecedor ouviu com a frase esperada. Função pura (sem navegador), usada no
// aparelho (feedback na hora) e no servidor (mesma nota ao salvar).
import { limites, speechConfig, type IdiomaFala, type Rigor } from './config';

export type EstadoPalavra = 'ok' | 'quase' | 'falta';
export interface PalavraMarcada { palavra: string; estado: EstadoPalavra }
export interface ResultadoFala {
  /** 0 a 1. */
  score: number;
  accepted: boolean;
  matchedWords: string[];
  /** Palavras parecidas ("quase"). */
  nearWords: string[];
  missingWords: string[];
  /** Palavras ouvidas que não estão na frase. */
  wrongWords: string[];
  /** A alternativa do reconhecedor que deu a melhor nota. */
  bestAlternative: string;
  /** A resposta aceita mais próxima (a que é mostrada palavra por palavra). */
  bestExpected: string;
  /** A frase esperada, palavra por palavra, com a marcação. */
  words: PalavraMarcada[];
  fraseSim: number;
  palavrasRatio: number;
}
export interface OpcoesFala { idioma?: IdiomaFala; rigor?: Rigor; dificuldade?: number; limites?: { frase: number; palavras: number } }

// ---------- normalização ----------

const CONTRACOES_EN: [RegExp, string][] = [
  [/\bcan't\b/g, 'can not'], [/\bcannot\b/g, 'can not'], [/\bwon't\b/g, 'will not'], [/\bshan't\b/g, 'shall not'], [/\bain't\b/g, 'is not'],
  [/\blet's\b/g, 'let us'], [/\bi'm\b/g, 'i am'],
  [/\b(\w+)n't\b/g, '$1 not'], [/\b(\w+)'re\b/g, '$1 are'], [/\b(\w+)'ve\b/g, '$1 have'], [/\b(\w+)'ll\b/g, '$1 will'], [/\b(\w+)'d\b/g, '$1 would'],
  // 's: "it's/he's/what's" = is; o possessivo ("Ana's") fica igual dos dois lados
  [/\b(it|he|she|that|what|where|who|there|here|how|when|why|this)'s\b/g, '$1 is'],
];
const NUM: Record<IdiomaFala, Record<string, number>> = {
  en: { zero: 0, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12, thirteen: 13, fourteen: 14, fifteen: 15, sixteen: 16, seventeen: 17, eighteen: 18, nineteen: 19, twenty: 20, thirty: 30, forty: 40, fifty: 50, sixty: 60, seventy: 70, eighty: 80, ninety: 90, hundred: 100 },
  es: { cero: 0, uno: 1, una: 1, un: 1, dos: 2, tres: 3, cuatro: 4, cinco: 5, seis: 6, siete: 7, ocho: 8, nueve: 9, diez: 10, once: 11, doce: 12, trece: 13, catorce: 14, quince: 15, dieciseis: 16, diecisiete: 17, dieciocho: 18, diecinueve: 19, veinte: 20, treinta: 30, cuarenta: 40, cincuenta: 50, sesenta: 60, setenta: 70, ochenta: 80, noventa: 90, cien: 100 },
  fr: { zero: 0, un: 1, une: 1, deux: 2, trois: 3, quatre: 4, cinq: 5, six: 6, sept: 7, huit: 8, neuf: 9, dix: 10, onze: 11, douze: 12, treize: 13, quatorze: 14, quinze: 15, seize: 16, vingt: 20, trente: 30, quarante: 40, cinquante: 50, soixante: 60, cent: 100 },
};
/** Ligam dezena + unidade: "twenty one", "treinta y uno", "vingt et un". */
const LIGA: Record<IdiomaFala, string | null> = { en: null, es: 'y', fr: 'et' };
/** Homófonos que o reconhecedor troca: todos viram o primeiro do grupo (depois dos números e sem acentos). */
const HOMOFONOS: Record<IdiomaFala, string[][]> = {
  en: [['there', 'their'], ['2', 'to', 'too'], ['4', 'for', 'fore'], ['no', 'know'], ['right', 'write'], ['here', 'hear'], ['see', 'sea'], ['by', 'buy', 'bye'],
    ['i', 'eye'], ['where', 'wear'], ['weather', 'whether'], ['son', 'sun'], ['8', 'ate'], ['1', 'won'], ['new', 'knew'], ['meet', 'meat'], ['week', 'weak'],
    ['hour', 'our'], ['its', 'it is'], ['your', 'you are'], ['whose', 'who is'], ['hi', 'high'], ['flour', 'flower'], ['tail', 'tale'], ['red', 'read'], ['ok', 'okay']],
  es: [['hay', 'ahi', 'ay'], ['hola', 'ola'], ['hecho', 'echo'], ['a', 'ha'], ['vaya', 'valla', 'baya'], ['casa', 'caza'], ['tubo', 'tuvo'], ['bello', 'vello'], ['haber', 'a ver'], ['si', 'sí'], ['ok', 'vale']],
  fr: [['et', 'est', 'ai', 'es'], ['ou', 'où'], ['ces', 'ses', "c'est", "s'est"], ['son', 'sont'], ['vert', 'vers', 'verre', 'ver'], ['mer', 'mere', 'maire'],
    ['100', 'sans', 'sang'], ['7', 'cette', 'set'], ['a', 'as'], ['la', 'là'], ['peu', 'peut', 'peux'], ['ok', "d'accord"], ['oui', 'ouais']],
};
const PREENCHIMENTO = new Set(['uh', 'um', 'umm', 'uhm', 'hmm', 'hm', 'mm', 'mmm', 'er', 'erm', 'ah', 'eh', 'euh', 'bah', 'ne', 'tipo', 'ehh', 'aham']);
// "ne" é da negação em francês: só é preenchimento ("né") fora do francês
const preenche = (t: string, idioma: IdiomaFala) => PREENCHIMENTO.has(t) && !(idioma === 'fr' && t === 'ne');

const semAcento = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/œ/g, 'oe').replace(/æ/g, 'ae').replace(/ß/g, 'ss');

interface Token { t: string; o: number }

/** Quebra uma frase em fichas normalizadas; `o` = índice da palavra original (para marcar a frase na tela). */
export function tokenizar(frase: string, idioma: IdiomaFala = 'en', ouvido = false): Token[] {
  const palavras = frase.normalize('NFC').split(/\s+/).filter(Boolean);
  const brutos: Token[] = [];
  palavras.forEach((p, o) => {
    let s = p.toLocaleLowerCase(idioma).replace(/[’‘`´ʼ]/g, "'").replace(/[-‐–—_/]/g, ' ');
    if (idioma === 'en') for (const [re, sub] of CONTRACOES_EN) s = s.replace(re, sub);
    // francês e espanhol: elisão e ligação viram palavras separadas (l'ami = l ami); o resto do apóstrofo some
    s = semAcento(s).replace(/'/g, idioma === 'en' ? '' : ' ').replace(/[^a-z0-9 ]+/g, ' ');
    for (const t of s.split(/\s+/).filter(Boolean)) brutos.push({ t, o });
  });
  // números por extenso → algarismos (inclui dezena + unidade)
  const nums = NUM[idioma], liga = LIGA[idioma], out: Token[] = [];
  for (let i = 0; i < brutos.length; i++) {
    const v = nums[brutos[i].t];
    if (v === undefined) { out.push(brutos[i]); continue; }
    let total = v, j = i;
    if (v >= 20 && v % 10 === 0 && v < 100) {
      const k = liga && brutos[j + 1]?.t === liga ? j + 2 : j + 1;
      const u = nums[brutos[k]?.t ?? ''];
      if (u !== undefined && u >= 1 && u <= 9) { total += u; j = k; }
    }
    out.push({ t: String(total), o: brutos[i].o });
    i = j;
  }
  // homófonos: troca pelo representante do grupo (grupos de duas palavras, como "a ver", ficam de fora daqui)
  const mapa = new Map<string, string>();
  for (const g of HOMOFONOS[idioma]) for (const w of g) if (!w.includes(' ')) mapa.set(semAcento(w).replace(/'/g, idioma === 'en' ? '' : ' '), semAcento(g[0]));
  let res = out.map(x => ({ ...x, t: mapa.get(x.t) ?? x.t }));
  if (ouvido) {
    res = res.filter(x => !preenche(x.t, idioma));
    res = res.filter((x, i) => i === 0 || x.t !== res[i - 1].t); // "I I am" → "I am"
  }
  return res;
}

/** Texto normalizado (útil para pré-calcular a resposta esperada). */
export const normalizarFala = (frase: string, idioma: IdiomaFala = 'en') => tokenizar(frase, idioma).map(x => x.t).join(' ');

// ---------- distâncias ----------

export function levenshtein(a: string, b: string): number {
  if (a === b) return 0;
  if (!a.length) return b.length;
  if (!b.length) return a.length;
  let prev = Array.from({ length: b.length + 1 }, (_, j) => j), cur = new Array<number>(b.length + 1);
  for (let i = 1; i <= a.length; i++) {
    cur[0] = i;
    for (let j = 1; j <= b.length; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    [prev, cur] = [cur, prev];
  }
  return prev[b.length];
}
export const semelhanca = (a: string, b: string) => (!a.length && !b.length ? 1 : 1 - levenshtein(a, b) / Math.max(a.length, b.length));

/** Palavras curtas e muito comuns: não são "palavras-chave". */
const FUNCIONAIS: Record<IdiomaFala, Set<string>> = {
  en: new Set(['a', 'an', 'the', 'is', 'am', 'are', 'of', 'to', '2', 'in', 'on', 'at', 'and', 'it', 'do', 'be']),
  es: new Set(['el', 'la', 'los', 'las', 'un', '1', 'y', 'de', 'del', 'a', 'en', 'es', 'que', 'lo', 'al']),
  fr: new Set(['le', 'la', 'les', 'l', 'un', '1', 'des', 'de', 'du', 'd', 'et', 'a', 'en', 'je', 'j', 'c', 'est', 'qu', 'ne', 'n', 's']),
};

interface Alinhamento { estados: EstadoPalavra[]; sobras: string[] }

/** Alinha as fichas esperadas com as ouvidas (edição com custo por semelhança de letras). */
function alinhar(esp: string[], ouv: string[]): Alinhamento {
  const n = esp.length, m = ouv.length, q = speechConfig.quase;
  const custo = (a: string, b: string) => { if (a === b) return 0; const s = semelhanca(a, b); return s >= q ? 0.5 : 1.2; };
  const d = Array.from({ length: n + 1 }, (_, i) => Array.from({ length: m + 1 }, (_, j) => (i === 0 ? j : j === 0 ? i : 0)));
  for (let i = 1; i <= n; i++) for (let j = 1; j <= m; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + custo(esp[i - 1], ouv[j - 1]));
  const estados: EstadoPalavra[] = new Array(n).fill('falta'), sobras: string[] = [];
  let i = n, j = m;
  while (i > 0 || j > 0) {
    if (i > 0 && j > 0 && d[i][j] === d[i - 1][j - 1] + custo(esp[i - 1], ouv[j - 1])) {
      const c = custo(esp[i - 1], ouv[j - 1]);
      estados[i - 1] = c === 0 ? 'ok' : c === 0.5 ? 'quase' : 'falta';
      if (c > 0.5) sobras.push(ouv[j - 1]);
      i--; j--;
    } else if (i > 0 && d[i][j] === d[i - 1][j] + 1) { estados[i - 1] = 'falta'; i--; }
    else { sobras.push(ouv[j - 1]); j--; }
  }
  return { estados, sobras: sobras.reverse() };
}

function compararUm(ouvido: string, esperado: string, idioma: IdiomaFala, lim: { frase: number; palavras: number }): ResultadoFala {
  const original = esperado.split(/\s+/).filter(Boolean);
  const e = tokenizar(esperado, idioma), h = tokenizar(ouvido, idioma, true);
  const et = e.map(x => x.t), ht = h.map(x => x.t);
  const fraseSim = ht.length ? semelhanca(et.join(' '), ht.join(' ')) : 0;
  const { estados, sobras } = alinhar(et, ht);
  const funcionais = FUNCIONAIS[idioma];
  const chave = et.map((t, i) => i).filter(i => !funcionais.has(et[i]));
  const conta = (idx: number[]) => idx.reduce((s, i) => s + (estados[i] === 'ok' ? 1 : estados[i] === 'quase' ? 0.5 : 0), 0);
  const idx = chave.length ? chave : et.map((_, i) => i);
  const palavrasRatio = idx.length ? conta(idx) / idx.length : 0;
  const todas = et.length ? conta(et.map((_, i) => i)) / et.length : 0;
  // frase muito maior do que a esperada (falou outra coisa junto) não passa só pelas palavras-chave
  const comprido = ht.length > et.length * 2 + 2;
  const accepted = ht.length > 0 && (fraseSim >= lim.frase || (!comprido && Math.max(palavrasRatio, todas) >= lim.palavras && Math.min(palavrasRatio, todas) >= lim.palavras - 0.15));
  // marcação por palavra original: vale a pior ficha daquela palavra
  const pior: EstadoPalavra[] = original.map(() => 'ok');
  const ordem = { ok: 0, quase: 1, falta: 2 } as const;
  e.forEach((x, i) => { if (ordem[estados[i]] > ordem[pior[x.o]]) pior[x.o] = estados[i]; });
  const words = original.map((palavra, k) => ({ palavra, estado: e.some(x => x.o === k) ? pior[k] : 'ok' as EstadoPalavra }));
  const limpa = (w: string) => w.replace(/^[^\p{L}\p{N}']+|[^\p{L}\p{N}']+$/gu, '');
  return {
    score: Math.round(Math.max(fraseSim, (palavrasRatio + todas) / 2) * 1000) / 1000,
    accepted,
    matchedWords: words.filter(w => w.estado === 'ok').map(w => limpa(w.palavra)),
    nearWords: words.filter(w => w.estado === 'quase').map(w => limpa(w.palavra)),
    missingWords: words.filter(w => w.estado === 'falta').map(w => limpa(w.palavra)),
    wrongWords: sobras,
    bestAlternative: ouvido,
    bestExpected: esperado,
    words, fraseSim, palavrasRatio,
  };
}

/**
 * Compara todas as alternativas ouvidas com todas as respostas aceitas e devolve a melhor combinação.
 * `heard`: o texto ou a lista de alternativas do reconhecedor. `expected`: a frase ou a lista de respostas aceitas.
 */
export function compareSpeech(heard: string | string[], expected: string | string[], options: OpcoesFala = {}): ResultadoFala {
  const idioma = options.idioma ?? 'en';
  const lim = options.limites ?? limites(options.rigor, options.dificuldade);
  const ouvidas = (Array.isArray(heard) ? heard : [heard]).map(s => s ?? '').filter((s, i, a) => s.trim() && a.indexOf(s) === i);
  const aceitas = (Array.isArray(expected) ? expected : [expected]).filter(s => s && s.trim());
  if (!aceitas.length) throw new Error('compareSpeech: nenhuma resposta esperada');
  let melhor: ResultadoFala | null = null;
  for (const a of aceitas) for (const h of ouvidas.length ? ouvidas : ['']) {
    const r = compararUm(h, a, idioma, lim);
    if (!melhor || Number(r.accepted) > Number(melhor.accepted) || (r.accepted === melhor.accepted && r.score > melhor.score)) melhor = r;
  }
  return melhor!;
}

/** Dica de pronúncia específica para a primeira palavra que ficou de fora ou "quase". */
export function dicaPronuncia(r: ResultadoFala, idioma: IdiomaFala = 'en'): string {
  if (r.accepted) return r.nearWords.length ? `Muito bem! Só capriche em “${r.nearWords[0]}”.` : 'Muito bem! Pronúncia clara.';
  const alvo = r.nearWords[0] ?? r.missingWords[0];
  if (!alvo) return 'Quase! Fale a frase inteira, sem pausas longas.';
  const w = alvo.toLowerCase();
  const regras: [boolean, string][] = idioma === 'en' ? [
    [/th/.test(w), `com o som de “th”: a ponta da língua entre os dentes`],
    [/^h/.test(w), `soltando o ar no “h” inicial, como um “r” suave de “rato”`],
    [/ed$/.test(w), `sem pronunciar o “e” do final “-ed”`],
    [/^w/.test(w), `com os lábios em bico no “w”, como “u”`],
    [/r/.test(w), `com o “r” enrolado para trás, sem vibrar`],
  ] : idioma === 'es' ? [
    [/rr|^r/.test(w), `vibrando o “r” forte, como em “perro”`],
    [/ñ/.test(w), `com o “ñ” igual ao nosso “nh”`],
    [/j|g[ei]/.test(w), `com o “j” raspando na garganta`],
    [/ll|y/.test(w), `com o “ll” parecido com “j” suave de “já”`],
    [/z|c[ei]/.test(w), `com o “z” soando como “s”`],
  ] : [
    [/on|an|en|in|un/.test(w), `com o som nasal, sem fechar o “n” no final`],
    [/u/.test(w) && !/ou/.test(w), `com o “u” francês: diga “i” com os lábios em bico`],
    [/ou/.test(w), `com o “ou” soando como “u”`],
    [/r/.test(w), `com o “r” raspando no fundo da garganta`],
    [/[es]$/.test(w), `sem pronunciar a letra final`],
  ];
  const regra = regras.find(([ok]) => ok);
  return regra ? `Quase! Tente pronunciar “${alvo}” ${regra[1]}.` : `Quase! Preste atenção em “${alvo}” e tente de novo.`;
}
