import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { auditarBanco, avaliarQuestao, classificar, contextoDoBanco, type Licao, type Questao } from './qualidade';
import { ORIENTACOES } from './disciplinas';

const ref = JSON.parse(readFileSync('content/curriculo-1000/referencia/les_mat_001.v2.json', 'utf8')) as Licao & { lesson: { id: string } };
const curriculo = JSON.parse(readFileSync('content/curriculo-1000/curriculo.json', 'utf8')) as { subjects: { id: string }[] };

const q = (o: Partial<Questao> = {}): Questao => ({
  id: 'x_q01', tipo: 'multipla_escolha', enunciado: 'Quanto é 2 + 3?',
  alternativas: [{ id: 'a', texto: '6' }, { id: 'b', texto: '5' }, { id: 'c', texto: '23' }, { id: 'd', texto: '1' }],
  resposta_correta: 'b', respostas_aceitas: ['b'], explicacao: 'Juntar 2 com 3 dá 5: conte 3, 4, 5 a partir do 2.',
  analise_distratores: { a: 'Multiplicou 2 × 3 em vez de somar.', c: 'Escreveu os algarismos lado a lado.', d: 'Subtraiu 3 − 2.' },
  dificuldade: 'facil', raciocinio_exigido: 'Somar dois números de um algarismo.', habilidade: 'somar', justificativa_alinhamento: 'mede soma simples', ...o,
});
const lic = (qs: Questao[]): Licao => ({ lesson: { id: 'x', objetivo_observavel: 'Somar números' }, questions: qs });
const aval = (x: Questao) => { const l = lic([x]); return avaliarQuestao(x, l, contextoDoBanco([l])); };
const regras = (x: Questao) => aval(x).alertas.map(a => a.regra);

describe('Quality Gate', () => {
  it('questão bem feita não tem alertas, mas sem precisão verificada não é aprovada', () => {
    const a = aval(q({ justificativa_dificuldade: 'uma etapa' }));
    expect(a.alertas).toEqual([]);
    expect(a.nota).toBe(10);
    expect(a.status).toBe('needs_revision');
    expect(aval(q({ justificativa_dificuldade: 'uma etapa', revisao: { precisao_ok: true } })).status).toBe('approved');
  });
  it('gabarito fora das alternativas é rejeitado, mesmo com média alta', () => {
    const a = aval(q({ resposta_correta: 'z' }));
    expect(a.nota).toBeGreaterThan(8);
    expect(a.status).toBe('rejected');
  });
  it('erro factual apontado na revisão bloqueia', () => expect(aval(q({ revisao: { precisao_ok: false } })).status).toBe('rejected'));
  it('alternativas duplicadas = mais de uma correta', () => expect(regras(q({ alternativas: [{ id: 'a', texto: '5' }, { id: 'b', texto: '5' }, { id: 'c', texto: '1' }] }))).toContain('alternativas_duplicadas'));
  it('detecta feedback genérico e repetido', () => {
    expect(regras(q({ analise_distratores: { a: 'Erro comum de leitura/posição dos algarismos.', c: 'x y z w', d: 'k' } }))).toContain('feedback_generico');
    expect(regras(q({ analise_distratores: { a: 'Somou errado.', c: 'Somou errado.', d: 'Outro motivo.' } }))).toContain('feedback_repetido');
    expect(regras(q({ analise_distratores: { a: 'Multiplicou.' } }))).toContain('feedback_ausente');
  });
  it('dificuldade incompatível com raciocínio', () => expect(regras(q({ dificuldade: 'dificil', raciocinio_exigido: 'Reconhecimento direto.' }))).toContain('dificuldade_incompativel'));
  it('alinhamento copiado do objetivo e falta de habilidade', () => {
    expect(regras(q({ habilidade: undefined, justificativa_alinhamento: 'Somar números' }))).toContain('alinhamento_copiado');
    expect(regras(q({ habilidade: undefined, justificativa_alinhamento: '' }))).toContain('sem_habilidade');
  });
  it('resposta aberta com uma só forma aceita', () => expect(regras(q({ tipo: 'resposta_curta', alternativas: [], resposta_correta: '1000', respostas_aceitas: ['1000'] }))).toContain('aberta_restrita'));
  it('ids duplicados e posição previsível no banco', () => {
    const qs = Array.from({ length: 25 }, (_, i) => q({ id: i < 2 ? 'dup' : `q${i}`, enunciado: `Quanto é ${i} + 1?`, resposta_correta: 'a', alternativas: [{ id: 'a', texto: `${i + 1}` }, { id: 'b', texto: `${i}` }, { id: 'c', texto: `${i + 2}` }, { id: 'd', texto: `${i}1` }] }));
    const r = auditarBanco([lic(qs)]);
    expect(r.porRegra.id_duplicado).toBe(2);
    expect(r.porRegra.posicao_previsivel).toBe(25);
  });
  it('classificação por faixa', () => {
    expect(classificar(5.9, [], true)).toBe('regenerate');
    expect(classificar(8.5, [], true)).toBe('needs_revision');
    expect(classificar(9.5, [], false)).toBe('needs_revision');
    expect(classificar(9.5, [{ id: 'x', regra: 'alternativas_duplicadas', critico: true, msg: '' }], true)).toBe('regenerate');
  });
});

describe('conjunto de referência (regressão do gerador)', () => {
  const r = auditarBanco([ref]);
  it('les_mat_001 v2: sem alertas, nota ≥ 9 nos critérios verificáveis', () => {
    expect(r.resultados[0].questoes.flatMap(x => x.alertas)).toEqual([]);
    expect(r.resultados[0].licao.alertas).toEqual([]);
    expect(r.nota_media_questoes).toBeGreaterThanOrEqual(9);
  });
  it('preserva ids da v1 e aponta a versão substituída', () => {
    ref.questions.forEach((x, i) => {
      expect(x.id).toBe(`les_mat_001_q${String(i + 1).padStart(2, '0')}`);
      expect(x.substitui).toBe(`${x.id}@1`);
      expect(x.versao).toBe(2);
    });
  });
  it('distribuição: respostas equilibradas entre as letras', () => {
    const me = ref.questions.filter(x => x.alternativas?.length);
    const porLetra = me.reduce((m, x) => ({ ...m, [x.resposta_correta]: (m[x.resposta_correta] ?? 0) + 1 }), {} as Record<string, number>);
    expect(Math.max(...Object.values(porLetra)) / me.length).toBeLessThanOrEqual(0.4);
  });
});

it('toda matéria do currículo tem orientação específica', () => {
  for (const s of curriculo.subjects) expect(ORIENTACOES[s.id], s.id).toBeTruthy();
});
