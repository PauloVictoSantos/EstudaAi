import { escolha, rng, type ExGerado } from './util';

/** repr() de um float do Python para resultados de / (ambos usam a menor representação que volta ao mesmo valor). */
const pyFloat = (x: number) => (Number.isInteger(x) ? `${x}.0` : String(x));
const bloco = (code: string) => '```python\n' + code + '\n```';

export function saidaExpressao(seed: number): ExGerado {
  const r = rng(seed);
  const op = r.pick(['//', '%', '/', '**', '+*'] as const);
  const a = r.int(7, 50), b = op === '/' ? r.pick([2, 4, 5, 8]) : op === '**' ? r.int(2, 3) : r.int(2, 9);
  let code: string, certa: string, erradas: string[], exp: string;
  if (op === '//') { code = `print(${a} // ${b})`; certa = String(Math.floor(a / b)); erradas = [pyFloat(a / b), String(a % b), String(Math.ceil(a / b) + (a % b === 0 ? 1 : 0))]; exp = `// é a divisão inteira: descarta a parte decimal. ${a} ÷ ${b} = ${(a / b).toFixed(2)} → ${certa}.`; }
  else if (op === '%') { code = `print(${a} % ${b})`; certa = String(a % b); erradas = [String(Math.floor(a / b)), pyFloat(a / b), String(b - (a % b))]; exp = `% é o resto da divisão. ${a} = ${b} × ${Math.floor(a / b)} + ${a % b}.`; }
  else if (op === '/') { code = `print(${a} / ${b})`; certa = pyFloat(a / b); erradas = [String(Math.floor(a / b)), String(a % b), pyFloat(Math.floor(a / b))]; exp = `/ sempre devolve float no Python 3: ${a} / ${b} = ${certa}.`; }
  else if (op === '**') { code = `print(${a} ** ${b})`; certa = String(a ** b); erradas = [String(a * b), String(a ** b + a), String(b ** a > 1e9 ? a * a : b ** a)]; exp = `** é potência: ${a} elevado a ${b} = ${certa}.`; }
  else { const c = r.int(2, 9); code = `print(${a} + ${b} * ${c})`; certa = String(a + b * c); erradas = [String((a + b) * c), String(a + b + c), String(a * b + c)]; exp = `* vem antes de +: ${b} * ${c} = ${b * c}, depois ${a} + ${b * c} = ${certa}.`; }
  return escolha(r, certa, erradas, {
    enunciado: `Qual é a saída deste código?\n\n${bloco(code)}`, explicacao: exp,
    dicas: ['Lembre: / divide com decimais, // descarta os decimais, % dá o resto, ** é potência.', 'Calcule à mão seguindo a precedência: ** antes de * / // %, e estes antes de + −.'],
  });
}

export function saidaFor(seed: number): ExGerado {
  const r = rng(seed);
  const a = r.int(1, 5), b = a + r.int(3, 7); // a ≥ 1: com 0, somar o primeiro termo não muda nada
  const soma = (x: number, y: number) => { let t = 0; for (let i = x; i < y; i++) t += i; return t; };
  const certa = String(soma(a, b));
  return escolha(r, certa, [String(soma(a, b + 1)), String(soma(a + 1, b)), String(b - a), String(soma(a + 1, b + 1))], {
    enunciado: `Qual é a saída deste código?\n\n${bloco(`total = 0\nfor i in range(${a}, ${b}):\n    total += i\nprint(total)`)}`,
    explicacao: `range(${a}, ${b}) gera ${Array.from({ length: b - a }, (_, i) => a + i).join(', ')} (o ${b} fica de fora). A soma é ${certa}.`,
    dicas: ['range(a, b) começa em a e para ANTES de b.', `Escreva os valores de i um por um e vá somando em total.`],
  });
}

export function saidaFatiamento(seed: number): ExGerado {
  const r = rng(seed);
  const nums = r.shuffle(Array.from({ length: 90 }, (_, k) => k + 10)).slice(0, 6); // valores distintos
  const i = r.int(0, 3), j = r.int(i + 2, 6);
  const lista = (xs: number[]) => `[${xs.join(', ')}]`;
  const certa = lista(nums.slice(i, j));
  return escolha(r, certa, [lista(nums.slice(i, j + 1)), lista(nums.slice(i + 1, j + 1)), lista(nums.slice(i + 1, j)), lista(nums.slice(i, j - 1)), lista(nums.slice(Math.max(0, i - 1), j))], {
    enunciado: `Qual é a saída deste código?\n\n${bloco(`nums = ${lista(nums)}\nprint(nums[${i}:${j}])`)}`,
    explicacao: `nums[${i}:${j}] pega do índice ${i} (inclusive) até o ${j} (exclusive). Índices começam em 0: ${nums.map((n, k) => `${k}→${n}`).join(', ')}.`,
    dicas: ['O primeiro elemento da lista tem índice 0.', 'No fatiamento [i:j], o índice j NÃO entra.'],
  });
}

export function saidaIf(seed: number): ExGerado {
  const r = rng(seed);
  const k = r.int(5, 20), x = r.pick([k - r.int(1, 4), k, k + r.int(1, 4)]);
  const ALT = ['A', 'B', 'C'];
  const certa = x > k ? 0 : x === k ? 1 : 2;
  return { tipo: 'escolha', alternativas: ALT, correta: certa,
    enunciado: `Qual é a saída deste código?\n\n${bloco(`x = ${x}\nif x > ${k}:\n    print("A")\nelif x == ${k}:\n    print("B")\nelse:\n    print("C")`)}`,
    explicacao: `x vale ${x}. ${x > k ? `${x} > ${k} é verdadeiro: imprime A.` : x === k ? `${x} > ${k} é falso, mas ${x} == ${k} é verdadeiro: imprime B.` : `${x} > ${k} e ${x} == ${k} são falsos: cai no else e imprime C.`}`,
    dicas: ['O Python testa as condições de cima para baixo e executa só o primeiro bloco verdadeiro.', `Compare ${x} com ${k}: é maior, igual ou menor?`] };
}
