// Destaque de sintaxe leve (sem dependência) para os blocos de código das lições de Programação:
// comentários, strings, números, palavras-chave, nomes embutidos e chamadas de função. Python e JavaScript.

export type TipoToken = 'kw' | 'str' | 'num' | 'com' | 'fn' | 'bi' | 'op' | 'txt';
export interface Token { t: TipoToken; v: string }

const PY_KW = new Set('False None True and as assert async await break class continue def del elif else except finally for from global if import in is lambda nonlocal not or pass raise return try while with yield match case'.split(' '));
const PY_BI = new Set('print input len range int float str bool list dict set tuple type abs min max sum round sorted enumerate zip open map filter isinstance any all reversed'.split(' '));
const JS_KW = new Set('const let var function return if else for while do break continue switch case default new class extends super this typeof instanceof in of try catch finally throw async await yield import export from true false null undefined'.split(' '));
const JS_BI = new Set('console Math JSON Array Object String Number Boolean Promise parseInt parseFloat document window'.split(' '));

const LINGUAGENS: Record<string, { kw: Set<string>; bi: Set<string>; com: RegExp }> = {
  python: { kw: PY_KW, bi: PY_BI, com: /^#.*/ },
  py: { kw: PY_KW, bi: PY_BI, com: /^#.*/ },
  javascript: { kw: JS_KW, bi: JS_BI, com: /^(\/\/.*|\/\*[\s\S]*?\*\/)/ },
  js: { kw: JS_KW, bi: JS_BI, com: /^(\/\/.*|\/\*[\s\S]*?\*\/)/ },
};

export const temDestaque = (lang: string | undefined) => !!lang && lang.toLowerCase() in LINGUAGENS;

/** Quebra o código em tokens. Concatenar os `v` devolve exatamente o texto original. */
export function destacar(codigo: string, lang: string): Token[] {
  const L = LINGUAGENS[lang.toLowerCase()];
  if (!L) return [{ t: 'txt', v: codigo }];
  const out: Token[] = [];
  const push = (t: TipoToken, v: string) => { const u = out[out.length - 1]; if (u && u.t === t && t === 'txt') u.v += v; else out.push({ t, v }); };
  let i = 0;
  while (i < codigo.length) {
    const resto = codigo.slice(i);
    let m: RegExpMatchArray | null;
    if ((m = resto.match(L.com))) { push('com', m[0]); i += m[0].length; continue; }
    if ((m = resto.match(/^(?:[rbfuRBFU]{0,2})("""[\s\S]*?"""|'''[\s\S]*?'''|"(?:\\.|[^"\\\n])*"?|'(?:\\.|[^'\\\n])*'?|`(?:\\.|[^`\\])*`?)/))) { push('str', m[0]); i += m[0].length; continue; }
    if ((m = resto.match(/^\d[\d_]*(?:\.\d+)?(?:e[+-]?\d+)?/i))) { push('num', m[0]); i += m[0].length; continue; }
    if ((m = resto.match(/^[A-Za-z_]\w*/))) {
      const w = m[0];
      const chamada = /^\s*\(/.test(codigo.slice(i + w.length));
      push(L.kw.has(w) ? 'kw' : L.bi.has(w) ? 'bi' : chamada ? 'fn' : 'txt', w);
      i += w.length; continue;
    }
    if ((m = resto.match(/^(?:==|!=|<=|>=|\*\*|\/\/|=>|===|!==|&&|\|\||[+\-*/%=<>!&|^~])/))) { push('op', m[0]); i += m[0].length; continue; }
    push('txt', codigo[i]); i++;
  }
  return out;
}
