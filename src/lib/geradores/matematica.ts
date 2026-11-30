import { br, escolha, mdc, mmc, rng, type ExGerado } from './util';

type P = Record<string, unknown>;
const faixa = (p: P, k: string, padrao: [number, number]) => {
  const v = p[k];
  return Array.isArray(v) && v.length === 2 && v.every(n => typeof n === 'number') ? (v as [number, number]) : padrao;
};
const fr = (n: number, d: number) => (d === 1 ? `${n}` : `${n}/${d}`);
const tex = (n: number, d: number) => (d === 1 ? `${n}` : `\\frac{${n}}{${d}}`);
const NOMES_CASAS = ['unidades', 'dezenas', 'centenas', 'unidades de milhar', 'dezenas de milhar', 'centenas de milhar', 'unidades de milhão'];

export function valorPosicional(seed: number, p: P = {}): ExGerado {
  const r = rng(seed);
  const [dmin, dmax] = faixa(p, 'digitos', [4, 6]);
  const d = r.int(Math.max(2, dmin), Math.min(7, dmax));
  const algs = r.shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, d); // algarismos distintos: sem ambiguidade
  const n = Number(algs.join(''));
  const casa = r.int(1, d - 1); // nunca as unidades
  const alg = algs[d - 1 - casa], certo = alg * 10 ** casa;
  return escolha(r, br(certo), [br(alg * 10 ** (casa - 1)), br(alg * 10 ** (casa + 1)), br(alg), br(alg * 10 ** (casa + 2))], {
    enunciado: `No número **${br(n)}**, qual é o valor do algarismo ${alg}?`,
    explicacao: `O ${alg} está na casa das ${NOMES_CASAS[casa]}, então vale ${alg} × ${br(10 ** casa)} = ${br(certo)}.`,
    dicas: ['Cada casa vale 10 vezes a casa da direita.', 'Conte as casas a partir das unidades, da direita para a esquerda.'],
  });
}

export function ordemOperacoes(seed: number): ExGerado {
  const r = rng(seed);
  const forma = r.int(0, 2);
  let expr: string, res: number, passos: string;
  if (forma === 0) {
    const a = r.int(2, 20), b = r.int(2, 9), c = r.int(2, 9);
    expr = `${a} + ${b} \\times ${c}`; res = a + b * c; passos = `primeiro ${b} × ${c} = ${b * c}, depois ${a} + ${b * c} = ${res}`;
  } else if (forma === 1) {
    const d = r.int(2, 6), c = d * r.int(2, 9), a = r.int(2, 9), b = r.int(2, 9);
    expr = `${a} \\times ${b} - ${c} \\div ${d}`; res = a * b - c / d;
    passos = `multiplicação e divisão primeiro: ${a} × ${b} = ${a * b} e ${c} ÷ ${d} = ${c / d}; depois ${a * b} − ${c / d} = ${res}`;
  } else {
    const a = r.int(2, 9), b = r.int(2, 9), c = r.int(2, 6), d = r.int(1, 9);
    expr = `(${a} + ${b}) \\times ${c} - ${d}`; res = (a + b) * c - d;
    passos = `parênteses primeiro: ${a} + ${b} = ${a + b}; depois ${a + b} × ${c} = ${(a + b) * c}; por fim − ${d} = ${res}`;
  }
  return {
    tipo: 'numerica', enunciado: `Calcule: $${expr}$`, resposta: res,
    explicacao: `Ordem: parênteses, depois × e ÷, por último + e −. Aqui: ${passos}.`,
    dicas: ['Multiplicação e divisão vêm antes de adição e subtração.', 'Resolva primeiro o que estiver entre parênteses (se houver), depois a multiplicação/divisão.'],
  };
}

export function multiplicacao(seed: number): ExGerado {
  const r = rng(seed);
  if (r.int(0, 1) === 0) {
    const a = r.int(102, 989), b = r.int(12, 89);
    return { tipo: 'numerica', enunciado: `Calcule: $${a} \\times ${b}$`, resposta: a * b,
      explicacao: `${a} × ${b} = ${a} × ${Math.floor(b / 10) * 10} + ${a} × ${b % 10} = ${br(a * Math.floor(b / 10) * 10)} + ${br(a * (b % 10))} = ${br(a * b)}.`,
      dicas: ['Separe o segundo número em dezenas e unidades.', `Faça ${a} × ${Math.floor(b / 10) * 10} e ${a} × ${b % 10}, depois some.`] };
  }
  const b = r.int(3, 19), q = r.int(12, 99), a = b * q;
  return { tipo: 'numerica', enunciado: `Calcule: $${br(a)} \\div ${b}$`, resposta: q,
    explicacao: `${br(a)} ÷ ${b} = ${q}, porque ${q} × ${b} = ${br(a)}.`,
    dicas: ['A divisão é exata: procure o número que multiplicado pelo divisor dá o dividendo.', `Comece estimando: ${b} × 10 = ${b * 10}, ${b} × 50 = ${b * 50}…`] };
}

export function mdcGerador(seed: number): ExGerado {
  const r = rng(seed);
  const g = r.int(2, 12);
  let x = r.int(2, 9), y = r.int(2, 9);
  while (y === x || mdc(x, y) !== 1) y = y >= 9 ? 2 : y + 1;
  const a = g * x, b = g * y;
  const menorDiv = [2, 3, 5, 7].find(p => g % p === 0 && p !== g) ?? 1;
  return escolha(r, String(g), [String(mmc(a, b)), String(menorDiv), String(g * 2), String(Math.min(a, b)), String(g + 1)], {
    enunciado: `Qual é o MDC (máximo divisor comum) de ${a} e ${b}?`,
    explicacao: `${a} = ${g} × ${x} e ${b} = ${g} × ${y}. Como ${x} e ${y} não têm divisor comum além de 1, o MDC é ${g}.`,
    dicas: ['O MDC é o MAIOR número que divide os dois sem deixar resto.', 'Liste os divisores do menor número e teste do maior para o menor.'],
  });
}

export function mmcGerador(seed: number): ExGerado {
  const r = rng(seed);
  let a = r.int(2, 15), b = r.int(2, 15);
  while (b === a) b = r.int(2, 15);
  const m = mmc(a, b);
  return { tipo: 'numerica', enunciado: `Qual é o MMC (mínimo múltiplo comum) de ${a} e ${b}?`, resposta: m,
    explicacao: `Múltiplos de ${Math.max(a, b)}: ${[1, 2, 3, 4, 5].map(k => k * Math.max(a, b)).join(', ')}… O primeiro que também é múltiplo de ${Math.min(a, b)} é ${m}. (Ou: ${a} × ${b} ÷ MDC = ${a * b} ÷ ${mdc(a, b)} = ${m}.)`,
    dicas: ['O MMC é o MENOR número que é múltiplo dos dois.', `Liste os múltiplos de ${Math.max(a, b)} e pare no primeiro que ${Math.min(a, b)} divide.`] };
}

const PRIMOS = [11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47, 53, 59, 61, 67, 71, 73, 79, 83, 89, 97];
const COMPOSTOS_IMPARES = [21, 27, 33, 39, 45, 49, 51, 57, 63, 69, 77, 81, 87, 91, 93, 95];
export function primo(seed: number): ExGerado {
  const r = rng(seed);
  const p = r.pick(PRIMOS), outros = r.shuffle(COMPOSTOS_IMPARES).slice(0, 3);
  const fat = (n: number) => { const d = [3, 5, 7].find(k => n % k === 0)!; return `${n} = ${d} × ${n / d}`; };
  return escolha(r, String(p), outros.map(String), {
    enunciado: 'Qual destes números é **primo**?',
    explicacao: `${p} só é divisível por 1 e por ele mesmo. Os outros têm divisores: ${outros.map(fat).join('; ')}.`,
    dicas: ['Número primo tem exatamente dois divisores: 1 e ele mesmo.', 'Teste a divisão por 3, 5 e 7 em cada alternativa.'],
  });
}

/** Exemplo da seção 4.6 do documento. */
export function somaFracoes(seed: number): ExGerado {
  const r = rng(seed);
  const b = r.int(2, 9), d = r.int(2, 9);
  const a = r.int(1, b - 1), c = r.int(1, d - 1);
  const num = a * d + c * b, den = b * d, g = mdc(num, den);
  const certa = fr(num / g, den / g);
  return escolha(r, certa, [fr(a + c, b + d), fr(a * c, b * d), fr(a + c, b * d), fr(num / g + 1, den / g), fr(num / g, den / g + 1)], {
    enunciado: `Quanto é $\\frac{${a}}{${b}} + \\frac{${c}}{${d}}$? Simplifique.`,
    explicacao: `Use o denominador comum ${den}: $\\frac{${a * d}}{${den}} + \\frac{${c * b}}{${den}} = \\frac{${num}}{${den}}$` + (g > 1 ? `, que simplificado (÷${g}) dá $${tex(num / g, den / g)}$.` : '.'),
    dicas: ['Para somar frações, os denominadores precisam ser iguais.', `Multiplique os denominadores (${b} × ${d}) e ajuste os numeradores.`],
  });
}

export function fracaoEquivalente(seed: number): ExGerado {
  const r = rng(seed);
  const b = r.int(3, 9);
  let a = r.int(1, b - 1);
  while (mdc(a, b) !== 1) a = a >= b - 1 ? 1 : a + 1;
  const k = r.int(2, 6);
  return escolha(r, fr(a * k, b * k), [fr(a + k, b + k), fr(a * k, b + k), fr(a + k, b * k), fr(a * k + 1, b * k)], {
    enunciado: `Qual fração é **equivalente** a $\\frac{${a}}{${b}}$?`,
    explicacao: `Multiplicando numerador e denominador por ${k}: $\\frac{${a} \\times ${k}}{${b} \\times ${k}} = \\frac{${a * k}}{${b * k}}$. Somar o mesmo número aos dois muda o valor da fração.`,
    dicas: ['Frações equivalentes têm o mesmo valor: multiplique (ou divida) em cima e embaixo pelo mesmo número.', 'Simplifique cada alternativa e compare com a fração original.'],
  });
}

export function compararFracoes(seed: number): ExGerado {
  const r = rng(seed);
  const vistos = new Set<number>(), fs: [number, number][] = [];
  while (fs.length < 4) {
    const d = r.int(2, 12), n = r.int(1, d - 1), v = Math.round((n / d) * 1e9);
    if (vistos.has(v)) continue;
    vistos.add(v); fs.push([n, d]);
  }
  const maior = fs.reduce((m, f) => (f[0] / f[1] > m[0] / m[1] ? f : m));
  return escolha(r, fr(...maior), fs.filter(f => f !== maior).map(f => fr(...f)), {
    enunciado: 'Qual é a **maior** fração?',
    explicacao: `Em decimal: ${fs.map(([n, d]) => `${n}/${d} ≈ ${br(n / d, 3)}`).join(' · ')}. A maior é ${fr(...maior)}.`,
    dicas: ['Para comparar frações, coloque-as no mesmo denominador ou transforme em decimal.', 'Divida o numerador pelo denominador em cada uma.'],
  });
}

export function fracaoDecimal(seed: number): ExGerado {
  const r = rng(seed);
  const b = r.pick([2, 4, 5, 8, 10, 20, 25]), a = r.int(1, b * 2 - 1);
  return { tipo: 'numerica', enunciado: `Escreva $\\frac{${a}}{${b}}$ como número decimal.`, resposta: a / b, tolerancia: 0.0001,
    explicacao: `${a} ÷ ${b} = ${br(a / b)}.`,
    dicas: ['Fração é uma divisão: numerador ÷ denominador.', `Calcule ${a} ÷ ${b}. Se ajudar, transforme o denominador em 10, 100 ou 1000.`] };
}

export function porcentagem(seed: number): ExGerado {
  const r = rng(seed);
  const preco = r.int(4, 60) * 10, pct = r.pick([5, 10, 15, 20, 25, 30, 40, 50]);
  const aumento = r.int(0, 2) === 0, delta = (preco * pct) / 100, fim = aumento ? preco + delta : preco - delta;
  return { tipo: 'numerica', tolerancia: 0.01, resposta: fim,
    enunciado: aumento
      ? `Um produto custava R$ ${br(preco, 2)} e teve **aumento** de ${pct}%. Qual é o novo preço, em reais?`
      : `Uma camisa custa R$ ${br(preco, 2)} e está com **${pct}% de desconto**. Quanto ela custa com o desconto, em reais?`,
    explicacao: `${pct}% de ${br(preco)} = ${br(preco)} × ${pct}/100 = ${br(delta, 2)}. ${aumento ? `${br(preco)} + ${br(delta, 2)}` : `${br(preco)} − ${br(delta, 2)}`} = R$ ${br(fim, 2)}.`,
    dicas: [`Calcule primeiro quanto é ${pct}% do preço.`, `${pct}% = ${pct}/100. Multiplique o preço por isso e depois ${aumento ? 'some' : 'subtraia'}.`] };
}

export function regraDeTres(seed: number): ExGerado {
  const r = rng(seed);
  const itens = r.pick([['cadernos', 'custam'], ['litros de suco', 'custam'], ['kg de arroz', 'custam']] as const);
  const unit = r.int(2, 15), x = r.int(2, 6);
  let z = r.int(3, 12);
  if (z === x) z++;
  return { tipo: 'numerica', resposta: unit * z, tolerancia: 0.01,
    enunciado: `Se ${x} ${itens[0]} ${itens[1]} R$ ${unit * x}, quanto ${itens[1]} ${z} ${itens[0]}, em reais?`,
    explicacao: `Grandezas diretamente proporcionais: ${x} → ${unit * x}, então 1 → ${unit * x} ÷ ${x} = ${unit}. Logo ${z} → ${z} × ${unit} = ${unit * z}.`,
    dicas: ['Mais itens, mais caro: as grandezas são diretamente proporcionais.', 'Descubra o preço de 1 unidade e multiplique.'] };
}

export function potencia(seed: number): ExGerado {
  const r = rng(seed);
  if (r.int(0, 2) === 0) {
    const k = r.int(2, 15);
    return { tipo: 'numerica', enunciado: `Calcule: $\\sqrt{${k * k}}$`, resposta: k, explicacao: `${k} × ${k} = ${k * k}, então $\\sqrt{${k * k}} = ${k}$.`,
      dicas: ['A raiz quadrada de N é o número que, multiplicado por ele mesmo, dá N.', `Teste: 10 × 10 = 100. O resultado é maior ou menor que 10?`] };
  }
  const n = r.int(2, 4), a = n === 2 ? r.int(2, 15) : n === 3 ? r.int(2, 9) : r.int(2, 5);
  return { tipo: 'numerica', enunciado: `Calcule: $${a}^{${n}}$`, resposta: a ** n,
    explicacao: `$${a}^{${n}}$ = ${Array(n).fill(a).join(' × ')} = ${br(a ** n)}. (Não é ${a} × ${n} = ${a * n}.)`,
    dicas: ['O expoente diz quantas vezes a base é multiplicada por ela mesma.', `Escreva ${Array(n).fill(a).join(' × ')} e multiplique passo a passo.`] };
}

export function equacao1(seed: number): ExGerado {
  const r = rng(seed);
  const x = r.int(-9, 12), a = r.pick([2, 3, 4, 5, 6, 7]), b = r.int(-15, 15) || 3, c = a * x + b;
  const sinal = b >= 0 ? `+ ${b}` : `- ${-b}`;
  return { tipo: 'numerica', enunciado: `Resolva a equação: $${a}x ${sinal} = ${c}$. Quanto vale $x$?`, resposta: x,
    explicacao: `${a}x = ${c} ${b >= 0 ? `− ${b}` : `+ ${-b}`} = ${c - b}. Então x = ${c - b} ÷ ${a} = ${x}.`,
    dicas: ['Isole o termo com x: passe o número que está somando/subtraindo para o outro lado, com a operação inversa.', `Primeiro: ${a}x = ${c} ${b >= 0 ? '−' : '+'} ${Math.abs(b)}.`] };
}

export function area(seed: number): ExGerado {
  const r = rng(seed);
  const f = r.int(0, 2);
  if (f === 0) {
    const b = r.int(3, 25), h = r.int(2, 20);
    return { tipo: 'numerica', enunciado: `Um retângulo tem ${b} cm de base e ${h} cm de altura. Qual é a sua **área**, em cm²?`, resposta: b * h,
      explicacao: `Área do retângulo = base × altura = ${b} × ${h} = ${b * h} cm².`, dicas: ['Área do retângulo: base × altura.', 'Não confunda com o perímetro (soma dos lados).'] };
  }
  if (f === 1) {
    const b = r.int(2, 20) * 2, h = r.int(2, 15);
    return { tipo: 'numerica', enunciado: `Um triângulo tem base ${b} m e altura ${h} m. Qual é a sua **área**, em m²?`, resposta: (b * h) / 2,
      explicacao: `Área do triângulo = (base × altura) ÷ 2 = (${b} × ${h}) ÷ 2 = ${(b * h) / 2} m².`, dicas: ['O triângulo é metade de um retângulo com a mesma base e altura.', 'Área = (base × altura) ÷ 2.'] };
  }
  const b = r.int(3, 25), h = r.int(2, 20);
  return { tipo: 'numerica', enunciado: `Um terreno retangular mede ${b} m por ${h} m. Qual é o seu **perímetro**, em metros?`, resposta: 2 * (b + h),
    explicacao: `Perímetro = soma dos 4 lados = ${b} + ${h} + ${b} + ${h} = ${2 * (b + h)} m.`, dicas: ['Perímetro é o contorno: some todos os lados.', 'O retângulo tem dois lados de cada medida.'] };
}

export function conversaoUnidades(seed: number): ExGerado {
  const r = rng(seed);
  const c = r.pick([
    { de: 'm', para: 'cm', f: 100 }, { de: 'km', para: 'm', f: 1000 }, { de: 'kg', para: 'g', f: 1000 },
    { de: 'L', para: 'mL', f: 1000 }, { de: 'cm', para: 'm', f: 0.01 }, { de: 'g', para: 'kg', f: 0.001 },
  ] as const);
  const v = c.f < 1 ? r.int(1, 99) * (c.f === 0.01 ? 10 : 50) : r.int(2, 95) / (r.int(0, 1) ? 10 : 1);
  const res = Math.round(v * c.f * 1e6) / 1e6;
  return { tipo: 'numerica', resposta: res, tolerancia: 0.0001, enunciado: `Converta ${br(v)} ${c.de} para ${c.para}.`,
    explicacao: `1 ${c.de} = ${br(c.f)} ${c.para}. Então ${br(v)} × ${br(c.f)} = ${br(res)} ${c.para}.`,
    dicas: [`Quantos ${c.para} cabem em 1 ${c.de}?`, c.f > 1 ? `Para ir de ${c.de} para ${c.para} (unidade menor), multiplique.` : `Para ir de ${c.de} para ${c.para} (unidade maior), divida.`] };
}
