// Avaliação de pronúncia palavra a palavra, sem IA: alinha o que o reconhecimento de voz entendeu com a frase-alvo
// (maior subsequência comum de palavras). Palavra que o reconhecimento não entendeu = palavra a treinar.
// Código puro: roda no aparelho (Player) e é testado em fase3.test.ts.

export interface PalavraPronunciada { palavra: string; ok: boolean }
export interface AvaliacaoPronuncia { palavras: PalavraPronunciada[]; nota: number; treinar: string[] }

const norm = (p: string) => p.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/[’']/g, "'").replace(/[^\p{L}\p{N}']/gu, '');
const NUMEROS: Record<string, string> = { '0': 'zero', '1': 'one', '2': 'two', '3': 'three', '4': 'four', '5': 'five', '6': 'six', '7': 'seven', '8': 'eight', '9': 'nine', '10': 'ten', '11': 'eleven', '12': 'twelve' };
const chave = (p: string) => { const n = norm(p); return NUMEROS[n] ?? n; };

/** Nota de 0 a 100 = palavras da frase-alvo reconhecidas na ordem certa. */
export function avaliarPronuncia(dito: string, frase: string): AvaliacaoPronuncia {
  const alvo = frase.split(/\s+/).filter(p => chave(p));
  const ouvidas = dito.split(/\s+/).map(chave).filter(Boolean);
  const a = alvo.map(chave), n = a.length, m = ouvidas.length;
  // LCS clássica
  const t = Array.from({ length: n + 1 }, () => new Array<number>(m + 1).fill(0));
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) t[i][j] = a[i] === ouvidas[j] ? t[i + 1][j + 1] + 1 : Math.max(t[i + 1][j], t[i][j + 1]);
  const ok = new Array<boolean>(n).fill(false);
  for (let i = 0, j = 0; i < n && j < m;) {
    if (a[i] === ouvidas[j]) { ok[i] = true; i++; j++; } else if (t[i + 1][j] >= t[i][j + 1]) i++; else j++;
  }
  const palavras = alvo.map((palavra, i) => ({ palavra, ok: ok[i] }));
  const nota = n ? Math.round((ok.filter(Boolean).length / n) * 100) : 0;
  return { palavras, nota, treinar: [...new Set(palavras.filter(p => !p.ok).map(p => p.palavra.replace(/[^\p{L}\p{N}'’-]/gu, '')))] };
}
