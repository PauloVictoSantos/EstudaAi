// Correção feita pelo próprio sistema (seção 3.2): escolha, numérica, lacuna e ordenar. Zero IA.

/** Aceita "3,5", "3.5", "7/2", "-1", "1.234,5" e "47.382" (milhar pt-BR). */
export function lerNumero(entrada: string): number | null {
  let s = entrada.trim().replace(/\s+/g, '').replace(/−/g, '-');
  if (!s) return null;
  const frac = s.match(/^(-?\d+(?:[.,]\d+)?)\/(-?\d+(?:[.,]\d+)?)$/);
  if (frac) {
    const a = lerNumero(frac[1]), b = lerNumero(frac[2]);
    return a == null || b == null || b === 0 ? null : a / b;
  }
  if (s.includes(',')) s = s.replace(/\./g, '').replace(',', '.');
  else if (/^-?\d{1,3}(\.\d{3})+$/.test(s)) s = s.replace(/\./g, '');
  if (!/^-?(\d+\.?\d*|\.\d+)$/.test(s)) return null;
  const n = Number(s);
  return Number.isFinite(n) ? n : null;
}

export function corrigirNumerica(resposta: string, gabarito: number | string, tolerancia = 0.001) {
  const r = lerNumero(resposta), g = typeof gabarito === 'number' ? gabarito : lerNumero(gabarito);
  return r != null && g != null && Math.abs(r - g) <= tolerancia + 1e-12;
}

/** Português: acentos contam, maiúsculas não. Inglês: ignora maiúsculas e normaliza apóstrofos. */
export type IdiomaCorrecao = 'pt' | 'en' | 'es' | 'fr';
const LOCALE: Record<IdiomaCorrecao, string> = { pt: 'pt-BR', en: 'en', es: 'es', fr: 'fr' };
export function normalizarLacuna(s: string, idioma: IdiomaCorrecao) {
  let t = s.normalize('NFC').trim().replace(/\s+/g, ' ').toLocaleLowerCase(LOCALE[idioma]);
  if (idioma !== 'pt') t = t.replace(/[’‘`´]/g, "'");
  if (idioma === 'es') t = t.replace(/^[¡¿]+/, '');
  // línguas (ditado de frases): a pontuação no meio da frase não conta; o apóstrofo conta (I'm ≠ Im)
  if (idioma !== 'pt') t = t.replace(/[.,!?;:¡¿"«»]/g, ' ').replace(/\s+/g, ' ').trim();
  return t.replace(/[.!?]+$/, '');
}
export function corrigirLacuna(resposta: string, aceitas: string[], idioma: IdiomaCorrecao) {
  const r = normalizarLacuna(resposta, idioma);
  return aceitas.some(a => normalizarLacuna(a, idioma) === r);
}

/** Associar pares: para cada item da esquerda (na ordem do gabarito), o item da direita escolhido. */
export const corrigirPares = (escolhidos: string[], pares: [string, string][]) =>
  escolhidos.length === pares.length && pares.every(([, dir], i) => escolhidos[i] === dir);

export const corrigirOrdenar = (resposta: string[], certa: string[]) =>
  resposta.length === certa.length && resposta.every((x, i) => x === certa[i]);

/** Exercício de fala: compara o que o reconhecimento de voz ouviu com a frase-alvo, palavra por palavra. */
const palavrasEn = (s: string) => s.normalize('NFC').toLowerCase().replace(/[’‘`´]/g, "'").replace(/[^a-z0-9' ]+/g, ' ').split(/\s+/).filter(Boolean);
export function corrigirFala(dito: string, alvo: string, limiar = 0.8) {
  const a = palavrasEn(alvo), d = palavrasEn(dito);
  if (!a.length) return { ok: false, pct: 0 };
  // maior subsequência comum: respeita a ordem, tolera uma palavra a mais ou a menos
  const t = Array.from({ length: a.length + 1 }, () => new Array<number>(d.length + 1).fill(0));
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= d.length; j++) t[i][j] = a[i - 1] === d[j - 1] ? t[i - 1][j - 1] + 1 : Math.max(t[i - 1][j], t[i][j - 1]);
  const pct = t[a.length][d.length] / Math.max(a.length, d.length);
  return { ok: pct >= limiar, pct };
}
