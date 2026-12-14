// Fase 2 dos modelos de questão: editor matemático (expressões) e plano cartesiano.
import katex from 'katex';
import { describe, expect, it } from 'vitest';
import { ExercicioArquivo, normalizarExercicio } from './conteudo';
import { avaliar, exercicioPublico } from './publico';
import { corrigirExpressao, corrigirPontos, normalizarExpressao, paraLatex } from './expressao';
import { RespostaSchema } from './respostaSchema';
import { respostaInvalida } from './validarConteudo';
import { tipoCabeNaMateria } from './modelos';
import type { ExercicioDoc } from './db';

const base = { id: 'mat-1-01-01-e1', etapa: 1, dificuldade: 2, habilidade: 'mat.nat.valor-posicional', enunciado: 'Enunciado ___', explicacao: 'Porque.', dicas: ['d1', 'd2'] };
function doc(bruto: Record<string, unknown>): ExercicioDoc {
  const e = normalizarExercicio(ExercicioArquivo.parse({ ...base, ...bruto }));
  return {
    _id: e.id, licaoId: 'mat-1-01-01', moduloId: 'mat-1-01', materia: 'mat', habilidade: e.habilidade, tipo: e.tipo, dificuldade: e.dificuldade, revisao: false, posicao: 1,
    publico: { enunciado: e.enunciado, dicas: e.dicas ?? [], formato: e.formato, plano: e.tipo === 'ponto' ? e.plano ?? { min: -6, max: 6 } : undefined, referencias: e.referencias },
    gabarito: { respostas: e.respostas, pontos: e.pontos }, explicacao: e.explicacao ?? null, status: 'publicado', flagged: false,
  };
}

describe('Fase 2: editor matemático', () => {
  it.each([
    ['x^2 + 3x', ['x² + 3x', 'x**2+3x', 'x^(2) + 3*x', '(x^2 + 3x)']],
    ['2√3', ['2*sqrt(3)', '2 √(3)', '2·√3']],
    ['3,5x', ['3.5x', '3,5 * x']],
    ['−2x + 1', ['-2x+1', '–2x + 1']],
    ['x ≤ 4', ['x<=4']],
    ['πr²', ['pi*r^2', 'π r^2']],
    ['(3, 4)', ['(3,4)']],
  ])('%s = mesma expressão escrita de outro jeito', (certa, variantes) => {
    for (const v of variantes) expect(corrigirExpressao(v, [certa]), v).toBe(true);
  });
  it.each([
    ['x^2', 'x^3'], ['2x+2', '2(x+1)'], ['(3, 4)', '3.4'], ['x', 'X'], ['3/4', '4/3'], ['x^2', ''],
  ])('%s ≠ %s', (certa, errada) => { expect(corrigirExpressao(errada, [certa])).toBe(false); });

  it('normaliza sobrescritos, potências e multiplicação implícita', () => {
    expect(normalizarExpressao('x⁻¹')).toBe('x^-1');
    expect(normalizarExpressao('2 * (x + 1)')).toBe('2(x+1)');
  });

  it('a prévia vira LaTeX válido', () => {
    for (const s of ['x^2 + 3x', '√(x+1)', '3/4', '2πr', 'x ≤ 4', 'x^(n+1)', '(a+b)/(c-d)']) {
      expect(() => katex.renderToString(paraLatex(s), { throwOnError: true }), s).not.toThrow();
    }
    expect(paraLatex('√(x+1) + 3/4')).toBe('\\sqrt{x+1} + \\frac{3}{4}');
  });

  it('lacuna com formato expressao corrige pelo editor; lacuna comum continua como antes', () => {
    const exp = doc({ tipo: 'lacuna', formato: 'expressao', respostas: ['x^2 - 9'] });
    expect(exercicioPublico(exp, 0, 1).formato).toBe('expressao');
    expect(avaliar(exp, 1, { valor: 'x² − 9' })!.correto).toBe(true);
    const comum = doc({ tipo: 'lacuna', respostas: ['x^2 - 9'] });
    expect(exercicioPublico(comum, 0, 1).formato).toBeUndefined();
    expect(avaliar(comum, 1, { valor: 'x² − 9' })!.correto).toBe(false); // comportamento antigo preservado
    expect(ExercicioArquivo.safeParse({ ...base, tipo: 'escolha', alternativas: ['a', 'b'], correta: 0, formato: 'expressao' }).success).toBe(false);
  });
});

describe('Fase 2: plano cartesiano', () => {
  const bruto = { tipo: 'ponto', enunciado: 'Marque A(2, −3) e B(−1, 4).', pontos: [[2, -3], [-1, 4]], referencias: [[0, 0, 'O']] };
  it('corrige pelos pontos, em qualquer ordem', () => {
    const d = doc(bruto);
    expect(avaliar(d, 1, { pontos: [[-1, 4], [2, -3]] })).toMatchObject({ correto: true, certa: '(2, -3) · (-1, 4)' });
    expect(avaliar(d, 1, { pontos: [[2, 3], [-1, 4]] })!.correto).toBe(false); // trocou o sinal
    expect(avaliar(d, 1, { pontos: [[-3, 2], [4, -1]] })!.correto).toBe(false); // trocou x e y
    expect(corrigirPontos([[2, -3], [2, -3]], [[2, -3], [-1, 4]])).toBe(false);
  });
  it('a tela recebe a janela, quantos pontos e as referências, nunca a resposta', () => {
    const p = exercicioPublico(doc(bruto), 0, 1);
    expect(p.plano).toEqual({ min: -6, max: 6, quantos: 2, referencias: [[0, 0, 'O']] });
    expect(JSON.stringify(p)).not.toMatch(/-3\]|\[2,-3|"pontos"/);
  });
  it('valida o arquivo e a resposta', () => {
    const ok = (x: Record<string, unknown>) => ExercicioArquivo.safeParse({ ...base, ...bruto, ...x }).success;
    expect(ok({})).toBe(true);
    expect(ok({ pontos: [[9, 0]] })).toBe(false); // fora do plano padrão
    expect(ok({ pontos: [[9, 0]], plano: { min: -10, max: 10 } })).toBe(true);
    expect(ok({ pontos: [[1, 1], [1, 1]] })).toBe(false);
    expect(ok({ pontos: [[1.5, 1]] })).toBe(false);
    expect(respostaInvalida(normalizarExercicio(ExercicioArquivo.parse({ ...base, ...bruto })))).toBeNull();
    expect(RespostaSchema.safeParse({ pontos: [[2, -3]] }).success).toBe(true);
    expect(RespostaSchema.safeParse({ pontos: [[2.5, -3]] }).success).toBe(false);
    expect(tipoCabeNaMateria('ponto', 'mat')).toBe(true);
    expect(tipoCabeNaMateria('ponto', 'ing')).toBe(false);
  });
});

describe('Fase 2: diagrama clicável', () => {
  const regioes = [{ rotulo: 'Núcleo', area: [40, 40, 20, 20] }, { rotulo: 'Membrana', area: [0, 0, 100, 10] }, { rotulo: 'Citoplasma', area: [10, 60, 30, 30] }];
  const bruto = { tipo: 'diagrama', enunciado: 'Onde fica o DNA?', imagem: { src: '/conteudo/bio/celula.svg', alt: 'Célula animal' }, regioes, correta: 0 };
  const docD = (x: Record<string, unknown> = {}) => { const d = doc({ ...bruto, ...x }); d.publico.alternativas = d.gabarito.respostas ? undefined : normalizarExercicio(ExercicioArquivo.parse({ ...base, ...bruto, ...x })).alternativas; d.gabarito.correta = normalizarExercicio(ExercicioArquivo.parse({ ...base, ...bruto, ...x })).correta; d.gabarito.corretas = normalizarExercicio(ExercicioArquivo.parse({ ...base, ...bruto, ...x })).corretas; d.publico.regioes = regioes.map(r => r.area as [number, number, number, number]); return d; };
  it('vira escolha: a região tocada é corrigida como a alternativa, mesmo embaralhada', () => {
    const d = docD();
    expect(d.tipo).toBe('escolha');
    const p = exercicioPublico(d, 0, 1);
    const naTela = p.alternativas!.indexOf('Núcleo');
    expect(p.regioes![naTela]).toEqual([40, 40, 20, 20]); // a região acompanha a alternativa embaralhada
    expect(avaliar(d, 1, { indice: naTela })).toMatchObject({ correto: true, certa: 'Núcleo' });
    expect(avaliar(d, 1, { indice: p.alternativas!.indexOf('Membrana') })!.correto).toBe(false);
  });
  it('aceita várias regiões certas', () => {
    const d = docD({ correta: undefined, corretas: [1, 2] });
    const p = exercicioPublico(d, 0, 1);
    expect(p.multipla).toBe(2);
    expect(avaliar(d, 1, { indices: ['Membrana', 'Citoplasma'].map(r => p.alternativas!.indexOf(r)) })!.correto).toBe(true);
  });
  it('valida o arquivo', () => {
    const ok = (x: Record<string, unknown>) => ExercicioArquivo.safeParse({ ...base, ...bruto, ...x }).success;
    expect(ok({})).toBe(true);
    expect(ok({ imagem: { emoji: '🦠', alt: 'célula' } })).toBe(false); // diagrama precisa de arquivo
    expect(ok({ regioes: [regioes[0], { rotulo: 'X', area: [90, 0, 20, 10] }] })).toBe(false); // passa da borda
    expect(ok({ correta: 5 })).toBe(false);
    expect(ok({ regioes: [regioes[0], { ...regioes[1], rotulo: 'Núcleo' }] })).toBe(false);
  });
});

describe('Fase 2: construir gráfico de barras', () => {
  const bruto = { tipo: 'grafico', enunciado: 'Monte o gráfico: seg 4, ter 2,5, qua 0.', barras: [['seg', 4], ['ter', 2.5], ['qua', 0]], escala: { max: 5, passo: 0.5 } };
  const docG = () => { const d = doc(bruto); d.publico.grafico = { rotulos: ['seg', 'ter', 'qua'], max: 5, passo: 0.5 }; d.gabarito.valores = [4, 2.5, 0]; return d; };
  it('corrige barra a barra e mostra os valores certos', () => {
    const d = docG();
    expect(avaliar(d, 1, { valores: [4, 2.5, 0] })).toMatchObject({ correto: true, certa: 'seg: 4 · ter: 2,5 · qua: 0' });
    expect(avaliar(d, 1, { valores: [4, 3, 0] })!.correto).toBe(false);
    expect(avaliar(d, 1, { valores: [4, 2.5] })!.correto).toBe(false);
    expect(JSON.stringify(exercicioPublico(d, 0, 1))).not.toMatch(/2\.5\]|"valores"/);
    expect(exercicioPublico(d, 0, 1).grafico).toEqual({ rotulos: ['seg', 'ter', 'qua'], max: 5, passo: 0.5 });
  });
  it('valida o arquivo e a resposta', () => {
    const ok = (x: Record<string, unknown>) => ExercicioArquivo.safeParse({ ...base, ...bruto, ...x }).success;
    expect(ok({})).toBe(true);
    expect(ok({ barras: [['seg', 6]] })).toBe(false); // passa do máximo
    expect(ok({ barras: [['seg', 1.2]] })).toBe(false); // fora do passo
    expect(ok({ escala: undefined })).toBe(false);
    expect(RespostaSchema.safeParse({ valores: [4, 2.5, 0] }).success).toBe(true);
    expect(tipoCabeNaMateria('grafico', 'mat')).toBe(true);
  });
});
