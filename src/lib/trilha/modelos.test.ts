// Fase 1 dos modelos de questão: comparação, correção de erros, várias respostas certas, classificação (arrastar e soltar),
// schema da rota de respostas e catálogo por disciplina.
import { describe, expect, it } from 'vitest';
import { ExercicioArquivo, normalizarExercicio, TIPOS_ARQUIVO } from './conteudo';
import { avaliar, exercicioPublico, ordemAlternativas } from './publico';
import { corrigirClassificar, corrigirMultipla } from './correcao';
import { respostaInvalida } from './validarConteudo';
import { CorpoResponder, RespostaSchema } from './respostaSchema';
import { MODELOS, MODELOS_POR_MATERIA, modelosProntos, tipoCabeNaMateria, type Modelo } from './modelos';
import { MATERIA_IDS } from './materias';
import type { ExercicioDoc } from './db';

const base = { id: 'mat-1-01-01-e1', etapa: 1, dificuldade: 2, habilidade: 'mat.nat.valor-posicional', enunciado: 'Enunciado', explicacao: 'Porque.', dicas: ['d1', 'd2'] };
/** arquivo → documento do banco (o mesmo mapeamento do sync.ts) */
function doc(bruto: Record<string, unknown>): ExercicioDoc {
  const e = normalizarExercicio(ExercicioArquivo.parse({ ...base, ...bruto }));
  return {
    _id: e.id, licaoId: 'mat-1-01-01', moduloId: 'mat-1-01', materia: 'mat', habilidade: e.habilidade, tipo: e.tipo, dificuldade: e.dificuldade, revisao: false, posicao: 1,
    publico: { enunciado: e.enunciado, alternativas: e.alternativas, dicas: e.dicas ?? [], categorias: e.categorias },
    gabarito: { correta: e.correta, corretas: e.corretas, erros: e.erro_de_cada_alternativa, resposta: typeof e.resposta === 'boolean' ? undefined : e.resposta, respostas: e.respostas, itens: e.itens },
    explicacao: e.explicacao ?? null, status: 'publicado', flagged: false,
  };
}
const telaDe = (d: ExercicioDoc, i: number) => { const o = ordemAlternativas(d); return o ? o.indexOf(i) : i; };

describe('Fase 1: comparação', () => {
  it('vira escolha com A > B, A = B e A < B', () => {
    const d = doc({ tipo: 'comparar', a: '2⁵', b: '5²', resposta: '>' });
    expect(d.tipo).toBe('escolha');
    expect(d.publico.alternativas).toEqual(['2⁵ > 5²', '2⁵ = 5²', '2⁵ < 5²']);
    expect(avaliar(d, 1, { indice: telaDe(d, 0) })).toMatchObject({ correto: true, certa: '2⁵ > 5²' });
    expect(avaliar(d, 1, { indice: telaDe(d, 2) })!.correto).toBe(false);
  });
  it('exige a, b e uma relação válida', () => {
    expect(ExercicioArquivo.safeParse({ ...base, tipo: 'comparar', a: '1', b: '2', resposta: '≥' }).success).toBe(false);
    expect(ExercicioArquivo.safeParse({ ...base, tipo: 'comparar', a: '1', resposta: '<' }).success).toBe(false);
  });
});

describe('Fase 1: correção de erros', () => {
  it('mostra o texto com erro e corrige a versão digitada (maiúsculas e espaços não contam)', () => {
    const d = doc({ tipo: 'corrigir', enunciado: 'Corrija a ortografia:', texto: 'Ele fez uma excessão.', respostas: ['Ele fez uma exceção.'] });
    expect(d.tipo).toBe('lacuna');
    expect(d.publico.enunciado).toContain('> Ele fez uma excessão.');
    expect(d.publico.enunciado).toContain('___');
    expect(avaliar(d, 1, { valor: '  ele fez uma  exceção. ' })!.correto).toBe(true);
    expect(avaliar(d, 1, { valor: 'Ele fez uma excessão.' })!.correto).toBe(false);
    expect(avaliar(d, 1, { valor: 'Ele fez uma excecao.' })!.correto).toBe(false); // português: acento conta
  });
});

describe('Fase 1: múltipla escolha com várias certas', () => {
  const bruto = { tipo: 'escolha', alternativas: ['2', '3', '4', '9'], corretas: [0, 1], erro_de_cada_alternativa: [null, null, '4 = 2 × 2', '9 = 3 × 3'] };
  it('só acerta quem marca exatamente o conjunto certo, em qualquer ordem', () => {
    const d = doc(bruto);
    const certas = [telaDe(d, 0), telaDe(d, 1)];
    expect(avaliar(d, 1, { indices: certas })).toMatchObject({ correto: true, certa: '2 · 3' });
    expect(avaliar(d, 1, { indices: [...certas].reverse() })!.correto).toBe(true);
    expect(avaliar(d, 1, { indices: [certas[0]] })!.correto).toBe(false); // faltou uma
    const r = avaliar(d, 1, { indices: [...certas, telaDe(d, 2)] })!; // marcou a mais
    expect(r.correto).toBe(false);
    expect(r.erroComum).toBe('4 = 2 × 2');
    expect(avaliar(d, 1, { indice: certas[0] })).toBeNull(); // resposta de escolha simples não vale aqui
  });
  it('a tela sabe quantas marcar e nunca recebe o gabarito', () => {
    const p = exercicioPublico(doc(bruto), 0, 1);
    expect(p.multipla).toBe(2);
    expect(JSON.stringify(p)).not.toMatch(/corretas|gabarito|erro_de/);
  });
  it('valida o arquivo', () => {
    expect(ExercicioArquivo.safeParse({ ...base, ...bruto, correta: 0 }).success).toBe(false); // correta E corretas
    expect(ExercicioArquivo.safeParse({ ...base, ...bruto, corretas: [0, 1, 2, 3] }).success).toBe(false); // todas certas
    expect(ExercicioArquivo.safeParse({ ...base, ...bruto, corretas: [0, 7] }).success).toBe(false);
    expect(corrigirMultipla([1, 1], [0, 1])).toBe(false);
  });
});

describe('Fase 1: classificação (arrastar e soltar)', () => {
  const bruto = { tipo: 'classificar', enunciado: 'Classifique os números.', categorias: ['Par', 'Ímpar'], itens: [['2', 0], ['7', 1], ['10', 0], ['13', 1]] };
  it('corrige pela categoria de cada item, sem depender da ordem', () => {
    const d = doc(bruto);
    expect(d.tipo).toBe('classificar');
    expect(avaliar(d, 1, { classificacao: [['13', 1], ['2', 0], ['10', 0], ['7', 1]] })).toMatchObject({ correto: true, certa: 'Par: 2, 10 · Ímpar: 7, 13' });
    expect(avaliar(d, 1, { classificacao: [['13', 0], ['2', 0], ['10', 0], ['7', 1]] })!.correto).toBe(false);
    expect(avaliar(d, 1, { classificacao: [['2', 0], ['7', 1], ['10', 0]] })!.correto).toBe(false); // item faltando
    expect(corrigirClassificar([['2', 0], ['2', 0], ['7', 1], ['10', 0]], [['2', 0], ['7', 1], ['10', 0], ['13', 1]])).toBe(false); // item repetido
  });
  it('a tela recebe grupos e itens embaralhados, sem as categorias certas', () => {
    const p = exercicioPublico(doc(bruto), 0, 42);
    expect(p.classificar!.categorias).toEqual(['Par', 'Ímpar']);
    expect([...p.classificar!.itens].sort()).toEqual(['10', '13', '2', '7']);
    expect(p.classificar!.itens).not.toEqual(['2', '7', '10', '13']);
    expect(JSON.stringify(p)).not.toMatch(/\["2",0\]|"itens":\[\[/);
  });
  it('valida o arquivo', () => {
    const p = (x: Record<string, unknown>) => ExercicioArquivo.safeParse({ ...base, ...bruto, ...x }).success;
    expect(p({})).toBe(true);
    expect(p({ itens: [['2', 0], ['4', 0]] })).toBe(false); // tudo num grupo só
    expect(p({ itens: [['2', 0], ['7', 3]] })).toBe(false); // categoria inexistente
    expect(p({ itens: [['2', 0], ['2', 1]] })).toBe(false); // item repetido
    expect(respostaInvalida(normalizarExercicio(ExercicioArquivo.parse({ ...base, ...bruto })))).toBeNull();
  });
});

describe('rota /api/trilha/responder: aceita todo formato de resposta', () => {
  it.each([
    [{ indice: 2 }], [{ indices: [0, 3] }], [{ valor: '3,5' }], [{ ordem: ['a', 'b'] }], [{ pares: ['x', 'y'] }],
    [{ classificacao: [['2', 0], ['7', 1]] }], [{ lembrou: true }], [{ texto: 'abc' }], [{ pular: true }],
    [{ codigo: 'x', resultado: { testes: [{ ok: true }], erro: null } }],
  ])('%j', r => { expect(RespostaSchema.safeParse(r).success).toBe(true); });
  it('associar pares passava pela correção local e era recusado ao salvar (regressão)', () => {
    expect(CorpoResponder.parse({ execucaoId: 'x', slot: 0, resposta: { pares: ['a', 'b'] } }).resposta).toEqual({ pares: ['a', 'b'] });
  });
  it('guarda o tempo de resposta e rejeita formatos inválidos', () => {
    expect(CorpoResponder.parse({ execucaoId: 'x', slot: 0, resposta: { indice: 0 }, tempoMs: 5300 }).tempoMs).toBe(5300);
    expect(CorpoResponder.safeParse({ execucaoId: 'x', slot: 0, resposta: { indice: 0 }, tempoMs: -1 }).success).toBe(false);
    expect(RespostaSchema.safeParse({ classificacao: [['2', 'Par']] }).success).toBe(false);
    expect(RespostaSchema.safeParse({ indices: [] }).success).toBe(false);
  });
});

describe('catálogo de modelos por disciplina', () => {
  it('todo modelo pronto aponta para um tipo de arquivo que existe', () => {
    for (const [id, m] of Object.entries(MODELOS) as [string, Modelo][]) if (m.status === 'pronto') expect(TIPOS_ARQUIVO, id).toContain(m.tipo);
  });
  it('as 9 disciplinas têm os modelos essenciais da Fase 1 prontos', () => {
    for (const mat of MATERIA_IDS) {
      const prontos = modelosProntos(mat);
      for (const id of ['multipla-escolha', 'vf', 'lacuna', 'associacao', 'ordenacao', 'classificacao', 'correcao-de-erros'] as const) expect(prontos, `${mat}: ${id}`).toContain(id);
      expect(new Set(MODELOS_POR_MATERIA[mat]).size, mat).toBe(MODELOS_POR_MATERIA[mat].length);
    }
  });
  it('cada disciplina tem os modelos que fazem sentido para ela', () => {
    expect(tipoCabeNaMateria('falar', 'ing')).toBe(true);
    expect(tipoCabeNaMateria('falar', 'mat')).toBe(false);
    expect(tipoCabeNaMateria('numerica', 'por')).toBe(true); // contar sílabas
    expect(tipoCabeNaMateria('codigo', 'prog')).toBe(true);
    expect(tipoCabeNaMateria('numerica', 'fis')).toBe(true);
    expect(tipoCabeNaMateria('comparar', 'mat')).toBe(true);
  });
});
