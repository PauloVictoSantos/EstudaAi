// Expressões matemáticas digitadas pelo aluno (editor matemático, Fase 2). Código puro: servidor, offline e navegador.
// Não é um sistema algébrico: reconhece as MESMAS expressões escritas de jeitos diferentes (x² = x^2, 2·x = 2x,
// √(2) = sqrt(2), 3,5 = 3.5, − = -), não expressões equivalentes por álgebra (2x+2 ≠ 2(x+1)): essas o autor lista em `respostas`.

const SOBRESCRITO: Record<string, string> = { '⁰': '0', '¹': '1', '²': '2', '³': '3', '⁴': '4', '⁵': '5', '⁶': '6', '⁷': '7', '⁸': '8', '⁹': '9', '⁻': '-' };

/** Forma canônica de uma expressão para comparar respostas. Maiúsculas contam (x ≠ X). */
export function normalizarExpressao(s: string): string {
  let t = s.normalize('NFC').trim();
  t = t.replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁻]+/g, m => `^${[...m].map(c => SOBRESCRITO[c]).join('')}`);
  t = t.replace(/\s+/g, '')
    .replace(/[−–—]/g, '-')
    .replace(/\*\*/g, '^')
    .replace(/[×·∙⋅*]/g, '*')
    .replace(/÷/g, '/')
    .replace(/sqrt/gi, '√')
    .replace(/\bpi\b|π/gi, 'π')
    .replace(/<=|≤/g, '≤').replace(/>=|≥/g, '≥').replace(/!=|≠/g, '≠')
;
  // vírgula decimal (3,5) vira ponto, mas não dentro de par ordenado ou intervalo: (3,4) e [1,2] ficam como estão
  if (!/[([].*,.*[)\]]/.test(t)) t = t.replace(/(\d),(\d)/g, '$1.$2');
  // √x e √(x) são a mesma coisa quando o radicando é um número ou uma letra só
  t = t.replace(/√\(([\w.π]+)\)/g, '√$1');
  // ^(2) = ^2
  t = t.replace(/\^\(([\w.]+)\)/g, '^$1');
  // multiplicação implícita: 2*x = 2x, 3*(…) = 3(…), 2*√3 = 2√3, x*y = xy
  t = t.replace(/(\d|\)|[a-zA-Zπ])\*(?=[a-zA-Zπ(√])/g, '$1');
  // parênteses em volta da expressão toda não mudam nada
  while (/^\((.*)\)$/.test(t) && !t.includes(',') && equilibrado(t.slice(1, -1))) t = t.slice(1, -1);
  return t;
}

function equilibrado(s: string) {
  let n = 0;
  for (const c of s) { if (c === '(') n++; else if (c === ')' && --n < 0) return false; }
  return n === 0;
}

export const corrigirExpressao = (resposta: string, aceitas: string[]) => {
  const r = normalizarExpressao(resposta);
  return r.length > 0 && aceitas.some(a => normalizarExpressao(a) === r);
};

/** Prévia em LaTeX do que o aluno digitou (só para mostrar; a correção usa normalizarExpressao). */
export function paraLatex(s: string): string {
  let t = s.replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁻]+/g, m => `^{${[...m].map(c => SOBRESCRITO[c]).join('')}}`)
    .replace(/sqrt/gi, '√').replace(/\bpi\b/gi, 'π')
    .replace(/[−–—]/g, '-').replace(/\*\*/g, '^').replace(/[*·∙⋅]/g, '×');
  t = t.replace(/√\(([^()]*)\)/g, '\\sqrt{$1}').replace(/√([\w.π]+)/g, '\\sqrt{$1}');
  t = t.replace(/\^\(([^()]*)\)/g, '^{$1}').replace(/\^(-?[\w.]+)/g, '^{$1}');
  t = t.replace(/\(([^()]+)\)\/\(([^()]+)\)/g, '\\frac{$1}{$2}').replace(/(\d+)\/(\d+)/g, '\\frac{$1}{$2}');
  return t.replace(/×/g, '\\times ').replace(/÷/g, '\\div ').replace(/π/g, '\\pi ').replace(/≤/g, '\\le ').replace(/≥/g, '\\ge ').replace(/≠/g, '\\ne ').replace(/±/g, '\\pm ');
}

// ---------- plano cartesiano ----------
export type Ponto = [number, number];
/** Os pontos marcados são exatamente os do gabarito (a ordem não importa; ponto repetido não conta duas vezes). */
export function corrigirPontos(marcados: Ponto[], certos: Ponto[]) {
  const k = (p: Ponto) => `${p[0]},${p[1]}`;
  const m = new Set(marcados.map(k));
  return m.size === marcados.length && m.size === certos.length && certos.every(p => m.has(k(p)));
}
