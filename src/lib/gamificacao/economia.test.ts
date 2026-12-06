// Testes obrigatórios da Estratégia de Pontuação (seção 11) que não precisam de banco.
import { describe, expect, it } from 'vitest';
import * as E from './economyConfig';
import * as R from './regras';
import { LOJA } from './catalogo';
import {
  diamantesLicao, dividirEmEtapas, etapasDaSessao, migrarProgresso, nivelDoProgresso, nivelPorXp, repeticoesDe, resumoDaLicao,
  xpAcumulado, xpComRepeticao, xpDegrau, xpDesempenho, xpLicao, xpToNext,
} from './economia';

const et = (erros = 0, ajudas = 0, questoes = 6) => ({ erros, ajudas, questoes, voltaram: 0 });

describe('XP por lição', () => {
  it('degraus 15 · 12 · 10 · 5 pelo nível', () => {
    expect([1, 4, 5, 9, 10, 14, 15, 80].map(xpDegrau)).toEqual([15, 15, 12, 12, 10, 10, 5, 5]);
  });

  it('erro × 0,85 e ajuda × 0,75, com mínimo 1 e teto no degrau', () => {
    expect(xpDesempenho(15, 0, 0)).toBe(15);
    expect(xpDesempenho(15, 1, 0)).toBe(Math.round(15 * 0.85)); // 13
    expect(xpDesempenho(15, 0, 1)).toBe(Math.round(15 * 0.75)); // 11
    expect(xpDesempenho(15, 2, 1)).toBe(Math.round(15 * 0.85 ** 2 * 0.75));
    expect(xpDesempenho(15, 0, 1)).toBeLessThan(xpDesempenho(15, 1, 0)); // ajuda pesa mais
    expect(xpDesempenho(5, 60, 60)).toBe(1);
    for (const d of [15, 12, 10, 5]) for (let e = 0; e < 30; e++) for (let a = 0; a < 6; a++) {
      const x = xpDesempenho(d, e, a);
      expect(x).toBeGreaterThanOrEqual(1);
      expect(x).toBeLessThanOrEqual(d);
    }
  });

  it('divide o XP nas 3 etapas em inteiros que somam o total', () => {
    expect(dividirEmEtapas(10)).toEqual([4, 3, 3]);
    expect(dividirEmEtapas(15)).toEqual([5, 5, 5]);
    expect(dividirEmEtapas(12)).toEqual([4, 4, 4]);
    expect(dividirEmEtapas(5)).toEqual([2, 2, 1]);
    expect(dividirEmEtapas(1)).toEqual([1, 0, 0]);
    for (let t = 0; t <= 15; t++) expect(dividirEmEtapas(t).reduce((s, v) => s + v, 0)).toBe(t);
  });

  it('anti-farm: 50%, 25%… com mínimo 1', () => {
    expect([0, 1, 2, 3, 10].map(r => xpComRepeticao(15, r))).toEqual([15, 8, 4, 2, 1]);
    expect(xpLicao(1, 0, 0, 1)).toBe(8);
    expect(xpLicao(20, 9, 3, 5)).toBe(1);
  });

  it('o degrau é o do nível em que a lição começou', () => {
    const r = resumoDaLicao([et(), et(), et()], 0, 4);
    expect(r.xp).toBe(15); // começou no 4, mesmo que termine no 5
    expect(resumoDaLicao([et(), et(), et()], 0, 5).xp).toBe(12);
  });

  it('resumo: etapas somam o total e o detalhamento fecha', () => {
    const r = resumoDaLicao([et(1, 0), et(0, 1), et(1, 0)], 1, 10);
    expect(r.etapas.reduce((s, e) => s + e.xp, 0)).toBe(r.xp);
    expect(r.base + r.descErros + r.descAjuda + r.descRepeticao).toBe(r.xp);
    expect(r.xp).toBe(xpLicao(10, 2, 1, 1));
    expect(r.dica).toMatch(/sem ajuda/);
    const perfeita = resumoDaLicao([et(), et(), et()], 0, 1);
    expect(perfeita).toMatchObject({ xp: 15, base: 15, descErros: 0, descAjuda: 0, descRepeticao: 0, diamantes: 5, dica: null });
    expect(perfeita.etapas.map(e => e.xp)).toEqual([5, 5, 5]);
  });

  it('etapas da sessão em ordem', () => {
    const q = (erros: number) => ({ erros, ajudas: 0, voltou: erros > 0 });
    const r = etapasDaSessao([q(1), q(0), q(0), q(0), q(2), q(0), q(0)], 3);
    expect(r.map(e => e.questoes)).toEqual([3, 2, 2]);
    expect(r.map(e => e.erros)).toEqual([1, 2, 0]);
  });
});

describe('diamantes', () => {
  it('5 por lição nova; repetição max(1, round(5 × 0,5^r)); erros e ajuda não reduzem', () => {
    expect([0, 1, 2, 3, 9].map(diamantesLicao)).toEqual([5, 3, 1, 1, 1]);
    expect(resumoDaLicao([et(5, 3), et(4, 2), et()], 0, 1).diamantes).toBe(5);
    expect(E.DIAMANTES_MODULO).toBe(100);
  });

  it('anti-farm conta as conclusões da temporada (legado usa o nível interno)', () => {
    expect(repeticoesDe(null)).toBe(0);
    expect(repeticoesDe({ status: 'concluida', coroas: 2 })).toBe(2);
    expect(repeticoesDe({ status: 'concluida', coroas: 4, rep: { t: E.TEMPORADA_ATUAL, n: 1 } })).toBe(1);
    expect(repeticoesDe({ status: 'concluida', coroas: 4, rep: { t: 'velha', n: 3 } })).toBe(0);
  });
});

describe('loja', () => {
  it('preços da seção 6', () => {
    const preco = (id: string) => LOJA.find(i => i.id === id)!.preco;
    expect([preco('moldura_neon'), preco('moldura_floresta'), preco('tema_oceano'), preco('tema_por_do_sol')]).toEqual([300, 300, 500, 500]);
  });
});

describe('curva de níveis (mantida)', () => {
  it('bate com a tabela de referência (SCALE = 1.0)', () => {
    const ref: [number, number, number][] = [[1, 115, 115], [5, 222, 828], [10, 399, 2454], [25, 1085, 13703], [50, 2525, 58941], [100, 6072, 272626]];
    for (const [L, prox, acum] of ref) {
      expect(xpToNext(L, 1)).toBe(prox);
      expect(xpAcumulado(L + 1, 1)).toBe(acum);
    }
  });

  it('estritamente crescente e nível pelo XP', () => {
    for (let L = 1; L < 300; L++) expect(xpToNext(L + 1)).toBeGreaterThan(xpToNext(L));
    expect(nivelPorXp(0)).toMatchObject({ nivel: 1, pct: 0 });
    expect(nivelPorXp(xpAcumulado(10) - 1).nivel).toBe(9);
  });

  it('simulação: 3 lições perfeitas novas por dia — começo rápido, topo exigente', () => {
    let xp = 0; const diaDoNivel: Record<number, number> = {};
    for (let d = 1; d <= 3650; d++) {
      for (let k = 0; k < 3; k++) xp += xpLicao(nivelPorXp(xp).nivel, 0, 0, 0);
      const n = nivelPorXp(xp).nivel;
      diaDoNivel[n] ??= d;
    }
    // referência (3 lições perfeitas novas/dia): nível 5 no 3º dia, 15 em ~4 semanas, 30 em ~7 meses, 50 em ~2 anos
    expect(diaDoNivel[2]).toBe(1);
    expect(diaDoNivel[5]).toBeLessThanOrEqual(5);
    expect(diaDoNivel[15]).toBeGreaterThanOrEqual(20);
    expect(diaDoNivel[15]).toBeLessThanOrEqual(40);
    expect(diaDoNivel[30]).toBeGreaterThan(180);
    expect(diaDoNivel[50]).toBeGreaterThan(600);
  });

  it('migração nunca dá nível sem o XP correspondente', () => {
    const m = migrarProgresso({ xpTotal: 500, nivel: 30, cristais: 777 });
    expect(m).toMatchObject({ nivel: nivelPorXp(500).nivel, xpAjusteNivel: 0, xpTotal: 500, cristais: 777 });
    expect(nivelDoProgresso({ xpTotal: 0, nivel: 30, economia: 2, xpAjusteNivel: 9999 }).nivel).toBe(1);
  });
});

describe('ligas e ofensiva (regras puras)', () => {
  it('grupo de 30: 7 sobem e 5 descem; menores proporcionais; pontas não sobem/descem', () => {
    expect(R.vagasDoGrupo(30, 5)).toEqual({ sobem: 7, descem: 5 });
    expect(R.vagasDoGrupo(1, 5)).toEqual({ sobem: 1, descem: 0 });
    expect(R.vagasDoGrupo(30, 10).sobem).toBe(0);
    expect(R.vagasDoGrupo(30, 1).descem).toBe(0);
    for (let n = 1; n <= 30; n++) { const v = R.vagasDoGrupo(n, 5); expect(v.sobem + v.descem).toBeLessThanOrEqual(n); }
    expect([1, 7, 8, 25, 26, 30].map(p => R.zonaDaPosicao(p, 30, 5))).toEqual(['sobe', 'sobe', 'fica', 'fica', 'desce', 'desce']);
    expect(R.proximaDivisao(10, 'sobe')).toBe(10);
    expect(R.proximaDivisao(1, 'desce')).toBe(1);
    expect([1, 4, 5, 9, 10, 15, 40].map(R.faixaDeNivel)).toEqual([1, 1, 5, 5, 10, 15, 15]);
  });

  it('chama: apagada, em risco, garantida; marcos 3/7/30/100/365', () => {
    expect(R.estadoChama(0, false)).toBe('apagada');
    expect(R.estadoChama(4, false)).toBe('em_risco');
    expect(R.estadoChama(4, true)).toBe('garantida');
    expect(R.MARCOS_SEQUENCIA).toEqual([3, 7, 30, 100, 365]);
    expect([2, 3, 29, 30, 400].map(R.marcoAtual)).toEqual([0, 3, 7, 30, 365]);
  });
});
