import { describe, expect, it } from 'vitest';
import { complexidadeDe, diagnostico, minutosEstimados, propostaDeDivisao, segundosDaQuestao, type QuestaoTamanho } from './tamanhoLicao';

/** n questões em 3 etapas de tamanhos parecidos, na ordem 1 → 2 → 3. */
const licao = (n: number, tipo = 'escolha'): QuestaoTamanho[] => Array.from({ length: n }, (_, i) => ({ tipo, dificuldade: 2, etapa: 1 + Math.floor((i * 3) / n) }));

describe('tamanho dinâmico das lições', () => {
  it('5, 8 e 12 questões cabem numa sessão; 4 é curta e 13 é longa (só aviso)', () => {
    expect(diagnostico(5)).toBe('ok');
    expect(diagnostico(8)).toBe('ok');
    expect(diagnostico(12)).toBe('ok');
    expect(diagnostico(4)).toBe('curta');
    expect(diagnostico(13)).toBe('longa');
  });

  it('lições de 5, 8 e 12 questões não são divididas', () => {
    for (const n of [5, 8, 12]) expect(propostaDeDivisao(licao(n))).toEqual([n]);
  });

  it('16 questões viram duas lições de 8, cortando na fronteira entre etapas quando possível', () => {
    const q = licao(16);
    const partes = propostaDeDivisao(q);
    expect(partes.reduce((a, b) => a + b, 0)).toBe(16);
    expect(partes).toHaveLength(2);
    for (const p of partes) expect(p).toBeGreaterThanOrEqual(5);
    for (const p of partes) expect(p).toBeLessThanOrEqual(12);
    // o corte cai onde a etapa muda: a 1ª parte termina numa etapa e a 2ª começa na seguinte
    expect(q[partes[0] - 1].etapa).not.toBe(q[partes[0]].etapa);
  });

  it('mais de 12 questões: toda parte fica entre 5 e 12 e nenhuma questão some nem muda de ordem', () => {
    for (const n of [13, 18, 20, 25, 37]) {
      const partes = propostaDeDivisao(licao(n));
      expect(partes.reduce((a, b) => a + b, 0)).toBe(n);
      for (const p of partes) { expect(p).toBeGreaterThanOrEqual(5); expect(p).toBeLessThanOrEqual(12); }
    }
  });

  it('lição marcada como indivisível fica inteira, mesmo acima de 12', () => {
    expect(propostaDeDivisao(licao(20), { indivisivel: true })).toEqual([20]);
  });

  it('o tempo depende do tipo, não só da quantidade', () => {
    expect(minutosEstimados(licao(8, 'codigo'))).toBeGreaterThan(minutosEstimados(licao(8, 'escolha')));
    expect(segundosDaQuestao({ tipo: 'escolha', meta: { tempo_estimado_segundos: 90 } })).toBe(90);
    expect(minutosEstimados([])).toBeGreaterThanOrEqual(3);
  });

  it('complexidade: revisão, simples e complexa', () => {
    expect(complexidadeDe(licao(6).map(q => ({ ...q, revisao: true })))).toBe('revisao');
    expect(complexidadeDe(licao(6).map(q => ({ ...q, dificuldade: 1 })))).toBe('simples');
    expect(complexidadeDe(licao(10, 'codigo'))).toBe('complexo');
  });
});
