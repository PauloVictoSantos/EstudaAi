import { describe, expect, it } from 'vitest';
import { xpAcumulado } from '@/lib/gamificacao/economia';
import katex from 'katex';
import { GERADORES, gerar, hashSeed } from '@/lib/geradores';
import { agendar, novoItem } from './srs';
import { corrigirFala, corrigirLacuna, corrigirNumerica, corrigirOrdenar, lerNumero } from './correcao';
import * as R from '@/lib/gamificacao/regras';
import { montarPlano } from './plano';

describe('geradores (1.000 seeds cada)', () => {
  for (const [nome] of Object.entries(GERADORES)) {
    it(nome, () => {
      for (let s = 0; s < 1000; s++) {
        const e = gerar(nome, hashSeed('teste', nome, s));
        expect(e.enunciado.length).toBeGreaterThan(5);
        expect(e.explicacao).not.toMatch(/undefined|NaN/);
        expect(e.enunciado).not.toMatch(/undefined|NaN/);
        expect(e.dicas).toHaveLength(2);
        if (e.tipo === 'escolha') {
          const alts = e.alternativas!;
          expect(alts.length).toBeGreaterThanOrEqual(3);
          expect(new Set(alts).size).toBe(alts.length); // distintas
          expect(e.correta).toBeGreaterThanOrEqual(0);
          expect(e.correta).toBeLessThan(alts.length);
          alts.forEach(a => expect(a).not.toMatch(/undefined|NaN/));
        } else {
          expect(Number.isFinite(e.resposta)).toBe(true);
        }
        // fórmulas renderizam sem erro (validador da seção 4.7)
        for (const m of (e.enunciado + ' ' + e.explicacao).matchAll(/\$([^$]+)\$/g)) katex.renderToString(m[1], { throwOnError: true });
      }
    });
  }
  it('mesma seed → mesmo exercício (auditável)', () => {
    expect(gerar('fracoes.soma', 42)).toEqual(gerar('fracoes.soma', 42));
  });
  it('soma de frações correta', () => {
    for (let s = 0; s < 300; s++) {
      const e = gerar('fracoes.soma', s), m = e.enunciado.match(/frac\{(\d+)\}\{(\d+)\} \+ \\frac\{(\d+)\}\{(\d+)\}/)!;
      const [a, b, c, d] = m.slice(1).map(Number), [n, den = '1'] = e.alternativas![e.correta!].split('/');
      expect(Math.abs(Number(n) / Number(den) - (a / b + c / d))).toBeLessThan(1e-9);
    }
  });
});

describe('correção pelo sistema', () => {
  it('lê números em pt-BR', () => {
    expect(lerNumero('3,5')).toBe(3.5);
    expect(lerNumero('3.5')).toBe(3.5);
    expect(lerNumero('7/2')).toBe(3.5);
    expect(lerNumero('47.382')).toBe(47382);
    expect(lerNumero('1.234,5')).toBe(1234.5);
    expect(lerNumero('-4')).toBe(-4);
    expect(lerNumero('abc')).toBeNull();
    expect(lerNumero('1/0')).toBeNull();
  });
  it('numérica com tolerância', () => {
    expect(corrigirNumerica('0,333', 1 / 3, 0.001)).toBe(true);
    expect(corrigirNumerica('0,33', 1 / 3, 0.001)).toBe(false);
    expect(corrigirNumerica('7/8', '0,875')).toBe(true);
  });
  it('lacuna: acento conta em pt, maiúscula não', () => {
    expect(corrigirLacuna('Café', ['café'], 'pt')).toBe(true);
    expect(corrigirLacuna('cafe', ['café'], 'pt')).toBe(false);
    expect(corrigirLacuna('DOESN’T', ["doesn't"], 'en')).toBe(true);
  });
  it('fala: tolera maiúsculas, pontuação e pequenas falhas, mas não frase diferente', () => {
    expect(corrigirFala('good evening how are you', 'Good evening! How are you?').ok).toBe(true);
    expect(corrigirFala('good evening how are', 'Good evening! How are you?').ok).toBe(true); // 4/5
    expect(corrigirFala('good morning', 'Good evening! How are you?').ok).toBe(false);
    expect(corrigirFala('I’m from Brazil', "I'm from Brazil.").ok).toBe(true);
  });
  it('ordenar', () => {
    expect(corrigirOrdenar(['a', 'b'], ['a', 'b'])).toBe(true);
    expect(corrigirOrdenar(['b', 'a'], ['a', 'b'])).toBe(false);
  });
});

describe('revisão espaçada', () => {
  it('acertando sempre: 1, 3, 8, 21, 57, 157 dias', () => {
    let i = novoItem(); const ints: number[] = [];
    for (let k = 0; k < 6; k++) { i = agendar(i, 'acertou'); ints.push(i.intervalo); }
    expect(ints).toEqual([1, 3, 8, 21, 57, 157]);
    expect(R.coroas(i.sequencia)).toBe(5);
  });
  it('errou volta amanhã e zera a sequência', () => {
    const i = agendar({ intervalo: 21, ease: 2.6, sequencia: 4 }, 'errou');
    expect(i).toEqual({ intervalo: 1, ease: 2.4, sequencia: 0 });
  });
  it('teto de 180 dias e ease mínimo 1,3', () => {
    expect(agendar({ intervalo: 157, ease: 3, sequencia: 6 }, 'acertou').intervalo).toBe(180);
    expect(agendar({ intervalo: 1, ease: 1.3, sequencia: 0 }, 'errou').ease).toBe(1.3);
  });
});

describe('gamificação', () => {
  it('níveis: curva de economia.ts (xpToNext)', () => {
    expect(R.nivelDe(0).nivel).toBe(1);
    expect(R.nivelDe(xpAcumulado(2) - 1).nivel).toBe(1);
    expect(R.nivelDe(xpAcumulado(2)).nivel).toBe(2);
    expect(R.nivelDe(xpAcumulado(10)).nivel).toBe(10);
    expect(R.nivelDe(xpAcumulado(10) - 1).nivel).toBe(9);
    expect(R.nivelDe(xpAcumulado(20)).titulo).toBe('Dedicado');
  });
  it('xp do exercício e combo', () => {
    expect([0, 1, 2, 3].map(R.xpExercicio)).toEqual([5, 3, 1, 1]);
    expect([1, 2, 3, 4, 7, 10].map(R.bonusCombo)).toEqual([0, 0, 1, 2, 5, 5]);
    expect(R.fatorDiario(449, 150)).toBe(1);
    expect(R.fatorDiario(450, 150)).toBe(0.5);
  });
  it('dia vira às 03:00 em Manaus', () => {
    // 00:30 de 11/11 em Manaus (UTC−4) = 04:30Z → conta para 10/11
    expect(R.diaDeEstudo(new Date('2026-11-11T04:30:00Z'))).toBe('2026-11-10');
    expect(R.diaDeEstudo(new Date('2026-11-11T07:30:00Z'))).toBe('2026-11-11');
  });
  it('sequência com folga e protetor', () => {
    const d = (conta: boolean, tipo: R.TipoDia = 'normal') => ({ conta, tipo });
    // 2026-11-22 é domingo (folga = 0)
    const dias = { '2026-11-19': d(true), '2026-11-20': d(true), '2026-11-21': d(true), '2026-11-23': d(true) };
    expect(R.calcularSequencia(dias, '2026-11-23', 0)).toBe(4);
    expect(R.calcularSequencia(dias, '2026-11-23', null)).toBe(1);
    expect(R.calcularSequencia(dias, '2026-11-24', 0)).toBe(4); // hoje ainda não estudou: não quebra
    expect(R.calcularSequencia({ ...dias, '2026-11-24': d(false, 'protegido') }, '2026-11-25', 0)).toBe(4);
    expect(R.diasFaltados(dias, '2026-11-26', 0)).toEqual(['2026-11-24', '2026-11-25']);
    expect(R.usarProtetores(['a', 'b'], 2)).toEqual(['a', 'b']);
    expect(R.usarProtetores(['a', 'b', 'c'], 2)).toEqual([]);
  });
  it('chefão e liga', () => {
    expect([10, 11, 13, 15].map(n => R.estrelasChefao(n, 15))).toEqual([0, 1, 2, 3]);
    expect(R.xpChefao(3)).toBe(125);
    expect(R.nomeLiga(1)).toBe('Bronze');
    expect(R.nomeLiga(10)).toBe('Diamante');
    expect(R.LIGAS).toHaveLength(10);
  });
});

describe('plano do dia', () => {
  const base = {
    dia: '2026-11-24', folga: 0, orcamentoMin: 55, diaRuim: false, favorita: 'mat' as const,
    ordem: ['ing', 'prog', 'mat', 'por'] as const, revisaoPendente: 14, palavrasNovas: 8,
    proximas: {
      mat: { id: 'mat-1-01-02', titulo: 'Valor posicional', minutos: 12 }, por: { id: 'por-1-01-01', titulo: 'Letras e sons', minutos: 12 },
      prog: { id: 'prog-1-01-01', titulo: 'O que é um programa', minutos: 15 }, ing: { id: 'ing-1-01-01', titulo: 'Greetings', minutos: 12 },
    },
    licoesHoje: {}, licoesSemana: {}, chefoes: [], feitos: { revisao: false, ingles: false, vocabulario: false },
  };
  it('maratona: mantém a próxima lição da matéria depois de uma feita hoje e ignora o teto semanal', () => {
    const normal = montarPlano({ ...base, licoesHoje: { mat: 1 }, licoesSemana: { mat: 4, por: 4 } });
    expect(normal.cartoes.find(c => c.id === 'licao-mat')?.feito).toBe(true);
    expect(normal.cartoes.some(c => c.id === 'licao-por')).toBe(false);
    const mar = montarPlano({ ...base, maratona: true, orcamentoMin: 10, licoesHoje: { mat: 1 }, licoesSemana: { mat: 4, por: 4 } });
    const mat = mar.cartoes.find(c => c.id === 'licao-mat')!;
    expect(mat.feito).toBe(false);
    expect(mat.href).toBe('/licao/mat-1-01-02');
    expect(mar.cartoes.some(c => c.id === 'licao-por')).toBe(true);
  });
  it('monta revisão, lições, inglês e respeita o orçamento', () => {
    const p = montarPlano({ ...base });
    expect(p.cartoes[0].tipo).toBe('revisao');
    expect(p.cartoes.filter(c => c.tipo === 'licao').length).toBeGreaterThanOrEqual(3);
    expect(p.minutos).toBeLessThanOrEqual(55);
  });
  it('folga', () => expect(montarPlano({ ...base, dia: '2026-11-22' }).folga).toBe(true));
  it('dia ruim: 1 lição da favorita + revisão de 5', () => {
    const p = montarPlano({ ...base, diaRuim: true });
    expect(p.cartoes.map(c => c.tipo)).toEqual(['revisao', 'licao']);
    expect(p.cartoes[1].materia).toBe('mat');
    expect(p.cartoes[0].itens).toBe(5);
  });
});
