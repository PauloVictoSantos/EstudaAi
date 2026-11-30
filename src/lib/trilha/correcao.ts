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
export function normalizarLacuna(s: string, idioma: 'pt' | 'en') {
  let t = s.normalize('NFC').trim().replace(/\s+/g, ' ').toLocaleLowerCase(idioma === 'pt' ? 'pt-BR' : 'en');
  if (idioma === 'en') t = t.replace(/[’‘`´]/g, "'");
  return t.replace(/[.!?]+$/, '');
}
export function corrigirLacuna(resposta: string, aceitas: string[], idioma: 'pt' | 'en') {
  const r = normalizarLacuna(resposta, idioma);
  return aceitas.some(a => normalizarLacuna(a, idioma) === r);
}

export const corrigirOrdenar = (resposta: string[], certa: string[]) =>
  resposta.length === certa.length && resposta.every((x, i) => x === certa[i]);
