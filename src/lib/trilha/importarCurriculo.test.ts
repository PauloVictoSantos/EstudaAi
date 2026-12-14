// Importação do banco de questões de docs/curriculo: conversão de tipos, etapas, Markdown e correção de ponta a ponta.
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { ExercicioArquivo, FrontmatterLicao, normalizarExercicio, separarFrontmatter, secoes } from './conteudo';
import { blocosDaLicao } from './explicacao';
import { avaliar } from './publico';
import { respostaInvalida } from './validarConteudo';
import { converterLicao, converterQuestao, escaparMd, etapas, variantesAceitas, type Destino, type LicaoOrigem, type QuestaoOrigem } from './importarCurriculo';
import type { ExercicioDoc } from './db';

const destino: Destino = { licaoId: 'mat-1-00-01', habilidade: 'mat.nat.valor-posicional', idioma: 'pt', arquivoOrigem: 'docs/curriculo/x.json' };
const q = (x: Partial<QuestaoOrigem>): QuestaoOrigem => ({
  id: 'les_x_q01', tipo: 'resposta_curta', enunciado: 'Quanto é?', resposta_correta: '1', respostas_aceitas: [], explicacao: 'Porque sim.',
  dificuldade: 'facil', conceito: 'valor posicional', raciocinio_exigido: 'somar as casas', tempo_estimado_segundos: 30, ...x,
});

/** O mesmo mapeamento do sync.ts (arquivo → documento do banco), para corrigir com o avaliar() de verdade. */
function doc(e: ExercicioArquivo): ExercicioDoc {
  const n = normalizarExercicio(e);
  return {
    _id: n.id, licaoId: destino.licaoId, moduloId: 'mat-1-00', materia: n.id.split('-')[0] as ExercicioDoc['materia'], habilidade: n.habilidade, tipo: n.tipo,
    dificuldade: n.dificuldade, revisao: false, posicao: 1, publico: { enunciado: n.enunciado, alternativas: n.alternativas, dicas: n.dicas ?? [] },
    gabarito: { correta: n.correta, erros: n.erro_de_cada_alternativa, resposta: typeof n.resposta === 'boolean' ? undefined : n.resposta, tolerancia: n.tolerancia, respostas: n.respostas, referencia: n.resposta_referencia },
    explicacao: n.explicacao ?? null, status: 'publicado', flagged: false, meta: n.meta,
  };
}
/** Índice na tela da alternativa `k` do arquivo (as alternativas são embaralhadas por semente). */
const naTela = (d: ExercicioDoc, k: number) => {
  for (let i = 0; i < d.publico.alternativas!.length; i++) if (avaliar(d, 1, { indice: i })?.correto && k === d.gabarito.correta) return i;
  return -1;
};

describe('importação docs/curriculo: tipos', () => {
  it('múltipla escolha vira escolha com a alternativa certa e o erro de cada distrator', () => {
    const e = converterQuestao(q({
      tipo: 'multipla_escolha', resposta_correta: 'b', respostas_aceitas: ['b'],
      alternativas: [{ id: 'a', texto: 'R$ 10 e R$ 20' }, { id: 'b', texto: 'certa' }, { id: 'c', texto: 'outra' }],
      analise_distratores: { a: 'somou errado', c: 'trocou a casa' },
    }), 'mat-1-00-01-e1', 1, destino);
    expect(ExercicioArquivo.parse(e)).toBeTruthy();
    expect(e).toMatchObject({ tipo: 'escolha', correta: 1, erro_de_cada_alternativa: ['somou errado', null, 'trocou a casa'] });
    expect(e.alternativas![0]).toBe('R\\$ 10 e R\\$ 20'); // não vira fórmula no remark-math
    const d = doc(e), certa = naTela(d, 1);
    expect(avaliar(d, 1, { indice: certa })).toMatchObject({ correto: true, certa: 'certa' });
    const errada = (certa + 1) % 3;
    const r = avaliar(d, 1, { indice: errada })!;
    expect(r.correto).toBe(false);
    expect(['somou errado', 'trocou a casa']).toContain(r.erroComum);
  });

  it('alternativas Verdadeiro/Falso viram vf', () => {
    const e = converterQuestao(q({ tipo: 'multipla_escolha', resposta_correta: 'f', alternativas: [{ id: 'v', texto: 'Verdadeiro' }, { id: 'f', texto: 'Falso' }] }), 'mat-1-00-01-e1', 1, destino);
    expect(e).toMatchObject({ tipo: 'vf', resposta: false });
    expect(normalizarExercicio(ExercicioArquivo.parse(e))).toMatchObject({ tipo: 'escolha', alternativas: ['Verdadeiro', 'Falso'], correta: 1 });
  });

  it('gabarito numérico vira numerica (aceita sinal de menos, vírgula e fração)', () => {
    const e = converterQuestao(q({ resposta_correta: '−9', respostas_aceitas: ['-9', '−9'] }), 'mat-1-00-01-e1', 1, destino);
    expect(e).toMatchObject({ tipo: 'numerica', resposta: -9 });
    for (const v of ['-9', '−9', ' -9 ']) expect(avaliar(doc(e), 1, { valor: v })!.correto).toBe(true);
    expect(avaliar(doc(e), 1, { valor: '9' })!.correto).toBe(false);
    const meio = converterQuestao(q({ resposta_correta: '0,5', respostas_aceitas: ['1/2', '0.5'] }), 'mat-1-00-01-e2', 1, destino);
    for (const v of ['0,5', '0.5', '1/2']) expect(avaliar(doc(meio), 1, { valor: v })!.correto).toBe(true);
  });

  it('respostas aceitas numéricas divergentes não viram numerica', () => {
    expect(converterQuestao(q({ resposta_correta: '12', respostas_aceitas: ['12', '13'] }), 'mat-1-00-01-e1', 1, destino).tipo).toBe('lacuna');
  });

  it('texto curto vira lacuna determinística com as variantes aceitas', () => {
    const e = converterQuestao(q({ enunciado: 'Qual é a equação da reta?', resposta_correta: 'y = 2x + 1', respostas_aceitas: ['y = 2x + 1', 'y=2x+1'] }), 'mat-1-00-01-e1', 1, destino);
    expect(e.tipo).toBe('lacuna');
    expect(e.enunciado).toContain('___');
    for (const v of ['y = 2x + 1', 'y=2x+1', 'Y = 2X + 1']) expect(avaliar(doc(e), 1, { valor: v })!.correto).toBe(true);
    expect(avaliar(doc(e), 1, { valor: 'y = 2x - 1' })!.correto).toBe(false);
    expect(variantesAceitas(['(−3, 7)'], 'pt', true)).toEqual(expect.arrayContaining(['(−3, 7)', '(-3, 7)', '(-3,7)']));
  });

  it('inglês: lacuna ignora maiúsculas, pontuação final e tipo de apóstrofo', () => {
    const en: Destino = { ...destino, licaoId: 'ing-1-00-01', habilidade: 'ing.a1.to-be', idioma: 'en' };
    const e = converterQuestao(q({ id: 'les_ing_007_q05', resposta_correta: "I'm Júlia.", respostas_aceitas: ['I am Júlia.'] }), 'ing-1-00-01-e1', 1, en);
    expect(e.tipo).toBe('lacuna');
    for (const v of ["i'm júlia", 'I’m Júlia.', 'I am Júlia']) expect(avaliar(doc(e), 1, { valor: v })!.correto).toBe(true);
  });

  it('frase livre longa vira dissertativa com resposta modelo e critérios; pedido de correção continua determinístico', () => {
    const en: Destino = { ...destino, licaoId: 'ing-1-00-01', habilidade: 'ing.a1.to-be', idioma: 'en' };
    const livre = converterQuestao(q({ enunciado: 'Peça ao fornecedor que envie a fatura até sexta, com Could you.', resposta_correta: 'Could you send me the invoice by Friday?', respostas_aceitas: ['Could you please send me the invoice by Friday?'], criterios_correcao: ['Aceitar Could you send ... invoice by Friday'] }), 'ing-1-00-01-e1', 2, en);
    expect(livre.tipo).toBe('dissertativa');
    expect(livre.resposta_referencia).toMatch(/Resposta modelo: Could you send me the invoice by Friday\?[\s\S]*Critérios de correção: Aceitar Could you/);
    expect(avaliar(doc(livre), 1, { texto: 'Could you send it?' })).toMatchObject({ precisaIA: true });
    const corrija = converterQuestao(q({ enunciado: "Corrija: 'The doctor which helped me was kind.'", resposta_correta: 'The doctor who helped me was kind.', respostas_aceitas: ['The doctor that helped me was kind.'] }), 'ing-1-00-01-e2', 2, en);
    expect(corrija.tipo).toBe('lacuna');
    expect(avaliar(doc(corrija), 1, { valor: 'the doctor that helped me was kind' })!.correto).toBe(true);
  });

  it('preserva os metadados pedagógicos e gera 2 dicas da própria questão', () => {
    const e = converterQuestao(q({ categoria: 'problema_contextualizado', nivel_cognitivo: 'aplicar', criterios_correcao: ['Aceitar 490'], habilidade: 'Usar sucessor' }), 'mat-1-00-01-e1', 1, destino);
    expect(e.meta).toMatchObject({ origem: 'les_x_q01', categoria: 'problema_contextualizado', nivel_cognitivo: 'aplicar', tempo_estimado_segundos: 30, criterios_correcao: ['Aceitar 490'], habilidade_descricao: 'Usar sucessor', dificuldade_origem: 'facil' });
    expect(e.dicas).toEqual(['Pense em: valor posicional.', 'Somar as casas']);
  });

  it('escaparMd não escapa duas vezes', () => {
    expect(escaparMd('R$ 5 e R\\$ 6')).toBe('R\\$ 5 e R\\$ 6');
  });
});

describe('importação docs/curriculo: etapas e lição', () => {
  it('3 etapas de fácil a difícil, com no mínimo 6 questões cada', () => {
    const dif = [...Array(6).fill('facil'), ...Array(9).fill('media'), ...Array(5).fill('dificil')];
    const et = etapas(dif.map(d => q({ dificuldade: d })));
    expect([1, 2, 3].map(k => et.filter(x => x === k).length)).toEqual([6, 8, 6]);
    expect(dif.every((d, i) => d !== 'facil' || et[i] === 1)).toBe(true);
    expect(dif.every((d, i) => d !== 'dificil' || et[i] === 3)).toBe(true);
  });

  it('a lição vira Markdown com todas as seções da origem, nos blocos que o app desenha', () => {
    const l: LicaoOrigem = {
      id: 'les_x', versao: 2, titulo: 'Título', objetivo_observavel: 'Fazer X.', conhecimentos_previos: ['A'], contextualizacao: 'Custa R$ 5.',
      explicacao: ['Parágrafo 1.', 'Parágrafo 2.'], exemplos: ['Ex 1'], comparacoes: ['A × B'], aplicacoes: ['Na feira'],
      exemplo_resolvido: { enunciado: 'Resolva 1 + 1', passos: ['Some.', 'Dá 2.'] }, pratica_guiada: { enunciado: 'Continue: 1, 2, __', passos_com_pistas: ['Pista 1: +1'], resposta_final: '3' },
      erros_comuns: ['Erro'], resumo: ['R1', 'R2', 'R3'], referencias: ['BNCC EF03MA01'],
    };
    const { md, exercicios } = converterLicao(l, Array.from({ length: 18 }, (_, i) => q({ id: `les_x_q${i}`, resposta_correta: String(i) })), destino);
    const { dados, corpo } = separarFrontmatter(md);
    expect(FrontmatterLicao.parse(dados)).toMatchObject({ id: 'mat-1-00-01', status: 'rascunho', objetivos: ['Fazer X.'], habilidades: ['mat.nat.valor-posicional'], fonte: 'docs/curriculo/x.json (les_x v2)' });
    const s = secoes(corpo);
    expect(s.porQueImporta).toBe('Custa R\\$ 5.');
    expect(s.exemplo).toContain('Resolva 1 + 1');
    expect(s.resumo).toEqual(['R1', 'R2', 'R3']);
    const tipos = blocosDaLicao(corpo).map(b => (b.tipo === 'texto' ? `texto:${b.titulo}` : b.tipo));
    expect(tipos).toEqual(['objetivo', 'porQueImporta', 'texto:Conhecimentos prévios', 'secao', 'texto:Na prática', 'texto:Comparações', 'exemplo', 'texto:Prática guiada', 'texto:Onde se usa', 'erros', 'resumo', 'texto:Referências']);
    expect(exercicios.map(e => e.id)).toEqual(Array.from({ length: 18 }, (_, i) => `mat-1-00-01-e${i + 1}`));
  });
});

// O banco de verdade: as 2 × 100 lições convertem, passam no schema e o gabarito de cada questão é aceito pelo corretor.
const ARQS = ['completo-matematica.json', 'completo-ingles.json'].map(f => path.resolve('docs/curriculo', f)).filter(existsSync);
describe.runIf(ARQS.length > 0)('importação docs/curriculo: banco completo', () => {
  for (const arq of ARQS) {
    it(`${path.basename(arq)}: toda questão converte e a resposta da origem é corrigida como certa`, () => {
      const o = JSON.parse(readFileSync(arq, 'utf8')) as { disciplina: string; licoes: { lesson: LicaoOrigem; questions: QuestaoOrigem[] }[] };
      const ing = o.disciplina === 'ingles';
      const tipos = new Map<string, number>();
      for (const [n, { lesson, questions }] of o.licoes.entries()) {
        const d: Destino = { ...destino, licaoId: `${ing ? 'ing' : 'mat'}-1-00-${String((n % 99) + 1).padStart(2, '0')}`, idioma: ing ? 'en' : 'pt' };
        const { md, exercicios } = converterLicao(lesson, questions, d);
        expect(() => FrontmatterLicao.parse(separarFrontmatter(md).dados)).not.toThrow();
        for (const k of [1, 2, 3]) expect(exercicios.filter(e => e.etapa === k).length, `${lesson.id} etapa ${k}`).toBeGreaterThanOrEqual(6);
        for (const [i, e] of exercicios.entries()) {
          const qo = questions[i];
          const p = ExercicioArquivo.safeParse(e);
          expect(p.success, `${qo.id}: ${p.success ? '' : JSON.stringify(p.error.issues)}`).toBe(true);
          const n2 = normalizarExercicio(p.data!);
          expect(respostaInvalida(n2), qo.id).toBeNull();
          tipos.set(e.tipo, (tipos.get(e.tipo) ?? 0) + 1);
          const dd = { ...doc(e), materia: (ing ? 'ing' : 'mat') as ExercicioDoc['materia'] };
          if (n2.tipo === 'escolha') expect(dd.publico.alternativas![dd.gabarito.correta!], qo.id).toBe(escaparMd(qo.alternativas!.find(a => a.id === qo.resposta_correta)!.texto));
          if (n2.tipo === 'numerica' || n2.tipo === 'lacuna') for (const a of [qo.resposta_correta, ...(qo.respostas_aceitas ?? [])].filter(a => n2.tipo === 'lacuna' || /^[-−]?[\d.,/]+$/.test(a.trim())))
            expect(avaliar(dd, 1, { valor: a })!.correto, `${qo.id}: "${a}"`).toBe(true);
        }
      }
      expect([...tipos.values()].reduce((a, b) => a + b, 0)).toBe(o.licoes.length * 20);
    });
  }
});
