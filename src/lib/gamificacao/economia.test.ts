import { describe, expect, it } from 'vitest';
import * as E from './economyConfig';
import {
  ajusteDe, bonusSubida, dBase, diamantesEtapa, etapasDaSessao, fDif, migrarProgresso, mPerf, mRep, mRetry, nivelDoProgresso, nivelPorXp,
  resumoDaLicao, xpAcumulado, xpEtapa, xpToNext,
} from './economia';

const et = (erros = 0, ajudas = 0, questoes = 3, voltaram = 0) => ({ erros, ajudas, questoes, voltaram });
const perto = (a: number, b: number) => expect(a).toBeCloseTo(b, 10);

describe('XP por etapa', () => {
  it('cada erro multiplica por 0.85 e cada ajuda por 0.75; ajuda pesa mais que erro', () => {
    perto(mPerf(1, 0), 0.85);
    perto(mPerf(2, 0), 0.85 ** 2);
    perto(mPerf(0, 1), 0.75);
    perto(mPerf(0, 2), 0.75 ** 2);
    perto(mPerf(2, 1), 0.85 ** 2 * 0.75);
    expect(mPerf(0, 1)).toBeLessThan(mPerf(1, 0));
    expect(xpEtapa(et(0, 1), 0)).toBeLessThan(xpEtapa(et(1, 0), 0));
    expect(xpEtapa(et(1, 0), 0)).toBe(Math.round(20 * 0.85)); // 17
    expect(xpEtapa(et(0, 1), 0)).toBe(15);
  });

  it('piso de 20% com muitos erros e ajudas', () => {
    expect(mPerf(50, 50)).toBe(0.2);
    expect(mPerf(30, 0)).toBe(0.2);
    expect(xpEtapa(et(40, 40), 0)).toBe(4); // 20 × 0.2
  });

  it('perfeição dá 1.20', () => {
    expect(mPerf(0, 0)).toBe(1.2);
    expect(xpEtapa(et(), 0)).toBe(24);
  });

  it('questão que voltou à fila rende metade (média por questão da etapa)', () => {
    expect(mRetry(0, 3)).toBe(1);
    expect(mRetry(3, 3)).toBe(0.5);
    perto(mRetry(1, 2), 0.75);
    expect(mRetry(0, 0)).toBe(1);
    expect(xpEtapa(et(1, 0, 1, 1), 0)).toBe(Math.round(20 * 0.85 * 0.5)); // errou a única questão: 9
  });

  it('m_rep: 1, 0.5, 0.25, 0.125 e nunca abaixo de 0.10', () => {
    expect([0, 1, 2, 3].map(mRep)).toEqual([1, 0.5, 0.25, 0.125]);
    expect(mRep(4)).toBe(0.1);
    expect(mRep(50)).toBe(0.1);
    for (let r = 0; r < 100; r++) expect(mRep(r)).toBeGreaterThanOrEqual(0.1);
  });
});

describe('curva de níveis', () => {
  it('bate com a tabela de referência (SCALE = 1.0)', () => {
    const ref: [number, number, number][] = [[1, 115, 115], [5, 222, 828], [10, 399, 2454], [25, 1085, 13703], [50, 2525, 58941], [75, 4208, 143528], [100, 6072, 272626], [150, 10216, 679803], [200, 14804, 1305952]];
    for (const [L, prox, acum] of ref) {
      expect(xpToNext(L, 1)).toBe(prox);
      expect(xpAcumulado(L + 1, 1)).toBe(acum); // acumulado até sair do nível L
    }
  });

  it('xpToNext é estritamente crescente de 1 a 300 (na escala calibrada e na 1.0)', () => {
    for (const s of [E.LEVEL_CURVE_SCALE, 1]) for (let L = 1; L < 300; L++) expect(xpToNext(L + 1, s)).toBeGreaterThan(xpToNext(L, s));
  });

  it('acumulado: nível 1 = 0 e soma de xpToNext', () => {
    expect(xpAcumulado(1)).toBe(0);
    expect(xpAcumulado(2)).toBe(xpToNext(1));
    expect(xpAcumulado(4)).toBe(xpToNext(1) + xpToNext(2) + xpToNext(3));
  });

  it('nível pelo XP e progresso dentro do nível', () => {
    expect(nivelPorXp(0)).toMatchObject({ nivel: 1, pct: 0 });
    expect(nivelPorXp(xpAcumulado(10) - 1).nivel).toBe(9);
    const n = nivelPorXp(xpAcumulado(10) + 5);
    expect(n).toMatchObject({ nivel: 10, noNivel: 5, doNivel: xpToNext(10), falta: xpToNext(10) - 5 });
  });
});

describe('diamantes', () => {
  it('valores de referência de D_base × f_dif', () => {
    for (const [L, v] of [[1, 3.02], [10, 3.2], [25, 3.5], [50, 4], [100, 5], [150, 1.43], [200, 0.83]] as const) expect(dBase(L) * fDif(L)).toBeCloseTo(v, 2);
  });

  it('iguais ou crescentes até o 100 e caem depois', () => {
    let antes = -1;
    for (let L = 1; L <= 100; L++) { const d = diamantesEtapa(et(), 0, L); expect(d).toBeGreaterThanOrEqual(antes); antes = d; }
    expect(diamantesEtapa(et(), 0, 150)).toBeLessThan(diamantesEtapa(et(), 0, 100));
    expect(diamantesEtapa(et(), 0, 1)).toBe(3);
    expect(diamantesEtapa(et(), 0, 100)).toBe(5);
  });

  it('etapa perfeita dá no mínimo 1; imperfeita pode dar 0 depois do 100; sempre inteiro e ≥ 0', () => {
    for (const L of [1, 100, 150, 300, 1000]) expect(diamantesEtapa(et(), 9, L)).toBeGreaterThanOrEqual(1);
    expect(diamantesEtapa(et(3, 2), 0, 300)).toBe(0);
    for (const L of [1, 50, 150]) for (const e of [0, 1, 5, 30]) {
      const d = diamantesEtapa(et(e, e), 2, L);
      expect(Number.isInteger(d)).toBe(true);
      expect(d).toBeGreaterThanOrEqual(0);
    }
  });

  it('sem bônus de perfeição nos diamantes (teto 1.0)', () => {
    expect(diamantesEtapa(et(), 0, 100)).toBe(Math.floor(5 * 1));
  });

  it('bônus de subida: grande no começo, mínimo 5 até o 100 e 1 depois', () => {
    expect(bonusSubida(1)).toBe(97);
    expect(bonusSubida(10)).toBe(74);
    expect(bonusSubida(100)).toBe(5);
    expect(bonusSubida(150)).toBe(1);
    for (let L = 1; L < 100; L++) expect(bonusSubida(L + 1)).toBeLessThanOrEqual(bonusSubida(L));
    for (let L = 1; L <= 300; L++) expect(bonusSubida(L)).toBeGreaterThanOrEqual(L <= 100 ? 5 : 1);
  });
});

describe('fim de lição', () => {
  it('divide as questões em 3 etapas, em ordem', () => {
    const q = (erros: number) => ({ erros, ajudas: 0, voltou: erros > 0 });
    const r = etapasDaSessao([q(1), q(0), q(0), q(0), q(2), q(0), q(0)], 3);
    expect(r.map(e => e.questoes)).toEqual([3, 2, 2]);
    expect(r.map(e => e.erros)).toEqual([1, 2, 0]); // fatias 0–2, 3–4, 5–6
    expect(etapasDaSessao([], 3).map(e => e.questoes)).toEqual([0, 0, 0]);
  });

  it('lição perfeita nova: 3 × 24 XP, sem descontos, e o detalhamento fecha com o total', () => {
    const r = resumoDaLicao([et(), et(), et()], 0, 1);
    expect(r).toMatchObject({ xp: 72, base: 60, bonusPerfeicao: 12, descErros: 0, descAjuda: 0, descRetry: 0, descRepeticao: 0, diamantes: 9, dica: null });
  });

  it('com erros, ajuda e lição refeita: linhas somam o total e a dica aparece', () => {
    const r = resumoDaLicao([et(1, 0, 3, 1), et(0, 1, 2, 0), et(2, 2, 2, 2)], 1, 5);
    expect(r.base + r.descErros + r.descAjuda + r.bonusPerfeicao + r.descRetry + r.descRepeticao).toBe(r.xp);
    expect(r.descErros).toBeLessThan(0);
    expect(r.descAjuda).toBeLessThan(0);
    expect(r.descRepeticao).toBeLessThan(0);
    expect(r.dica).toMatch(/sem ajuda/);
  });
});

describe('migração', () => {
  it('não rebaixa nível nem mexe no XP e nos diamantes', () => {
    // aluno no nível 30 pela curva antiga, com pouco XP para a curva nova
    const antes = { xpTotal: 500, nivel: 30, cristais: 777 };
    const m = migrarProgresso(antes);
    expect(m.nivel).toBe(30);
    expect(m.xpTotal).toBe(500);
    expect(m.cristais).toBe(777);
    const n = nivelDoProgresso({ ...antes, economia: 2, xpAjusteNivel: m.xpAjusteNivel });
    expect(n).toMatchObject({ nivel: 30, noNivel: 0 }); // começa do 0% do nível que já tinha
    // ganhar XP continua subindo normalmente
    expect(nivelPorXp(500 + xpToNext(30), m.xpAjusteNivel).nivel).toBe(31);
  });

  it('se a curva nova der nível maior, sobe e não precisa de ajuste', () => {
    const m = migrarProgresso({ xpTotal: xpAcumulado(40) + 3, nivel: 12 });
    expect(m).toMatchObject({ nivel: 40, xpAjusteNivel: 0 });
  });

  it('ajuste: calculado na hora para quem ainda não migrou, guardado para quem já migrou', () => {
    expect(ajusteDe({ xpTotal: 0, nivel: 3 })).toBe(xpAcumulado(3));
    expect(ajusteDe({ xpTotal: 0, nivel: 3, economia: 2, xpAjusteNivel: 7 })).toBe(7);
    expect(nivelDoProgresso({ xpTotal: 0, nivel: 3 }).nivel).toBe(3);
  });
});
