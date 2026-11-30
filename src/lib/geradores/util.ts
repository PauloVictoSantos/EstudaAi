// Utilitários dos geradores paramétricos (seção 4.6).

/** mulberry32: pseudoaleatório determinístico a partir de uma seed. */
export function rng(seed: number) {
  let a = seed >>> 0;
  const next = () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const int = (min: number, max: number) => min + Math.floor(next() * (max - min + 1));
  return {
    next, int,
    pick: <T,>(xs: readonly T[]): T => xs[int(0, xs.length - 1)],
    shuffle: <T,>(xs: readonly T[]): T[] => {
      const a2 = [...xs];
      for (let i = a2.length - 1; i > 0; i--) { const j = int(0, i); [a2[i], a2[j]] = [a2[j], a2[i]]; }
      return a2;
    },
  };
}
export type Rng = ReturnType<typeof rng>;

export const mdc = (a: number, b: number): number => (b === 0 ? Math.abs(a) : mdc(b, a % b));
export const mmc = (a: number, b: number) => Math.abs(a * b) / mdc(a, b);

/** FNV-1a 32 bits: seed = hash(user_id + exercise_id + tentativa). */
export function hashSeed(...partes: (string | number)[]) {
  let h = 0x811c9dc5;
  for (const ch of partes.join('|')) { h ^= ch.codePointAt(0)!; h = Math.imul(h, 0x01000193) >>> 0; }
  return h >>> 0;
}

/** Formata número no padrão brasileiro (vírgula decimal, ponto de milhar). */
export const br = (n: number, casas?: number) =>
  n.toLocaleString('pt-BR', casas == null ? { maximumFractionDigits: 6 } : { minimumFractionDigits: casas, maximumFractionDigits: casas });

export interface ExGerado {
  tipo: 'escolha' | 'numerica';
  enunciado: string;
  alternativas?: string[];
  correta?: number;
  resposta?: number;
  tolerancia?: number;
  explicacao: string;
  dicas: string[];
}

/**
 * Monta uma múltipla escolha com a certa + até 3 erradas distintas, embaralhadas pela seed.
 * As erradas vêm em ordem de prioridade (erros comuns primeiro); repetidas são descartadas.
 */
export function escolha(r: Rng, certa: string, erradas: string[], base: Omit<ExGerado, 'tipo' | 'alternativas' | 'correta'>): ExGerado {
  const distintas = [...new Set(erradas.filter(e => e !== certa))].slice(0, 3);
  const alternativas = r.shuffle([certa, ...distintas]);
  return { tipo: 'escolha', ...base, alternativas, correta: alternativas.indexOf(certa) };
}
