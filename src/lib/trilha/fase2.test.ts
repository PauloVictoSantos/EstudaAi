// Fase 2: resumo de progresso por trilha (seletor de matéria), destaque de código e blocos de lições antigas.
import { describe, expect, it } from 'vitest';
import { resumirTrilhas } from './resumoTrilhas';
import { blocosDeCampos } from './explicacao';
import { destacar, temDestaque } from '@/lib/destaque';

describe('resumo de progresso por trilha', () => {
  const modulos = [
    { _id: 'ing-1-01', materia: 'ing' as const, titulos: Array(16).fill('t') },
    { _id: 'esp-1-01', materia: 'esp' as const, titulos: Array(12).fill('t') },
    { _id: 'esp-1-02', materia: 'esp' as const, titulos: [] },
  ];
  const licoes = [
    { _id: 'ing-1-01-01', moduloId: 'ing-1-01', materia: 'ing' as const },
    { _id: 'ing-1-01-02', moduloId: 'ing-1-01', materia: 'ing' as const },
    { _id: 'esp-1-01-01', moduloId: 'esp-1-01', materia: 'esp' as const },
  ];

  it('progresso independente por trilha: inglês não conta no espanhol', () => {
    const r = resumirTrilhas(modulos, licoes, [
      { licaoId: 'ing-1-01-01', materia: 'ing', coroas: 1, etapas: 3, etapasEscala: 3 },
      { licaoId: 'ing-1-01-02', materia: 'ing', etapas: 1, etapasEscala: 3 },
    ]);
    expect(r.ing).toMatchObject({ licoes: 16, concluidas: 1, etapas: 4, etapasTotal: 48, publicadas: 2 });
    expect(r.ing.pct).toBeCloseTo(4 / 48);
    // módulo sem títulos conta 16 lições planejadas (mesma regra da trilha)
    expect(r.esp).toMatchObject({ licoes: 28, concluidas: 0, etapas: 0, pct: 0, publicadas: 1 });
    expect(r.fra).toMatchObject({ modulos: 0, licoes: 0, pct: 0 });
  });

  it('progresso de lição que saiu do ar não conta; escala antiga de 5 etapas é convertida', () => {
    const r = resumirTrilhas(modulos, licoes, [
      { licaoId: 'ing-1-01-99', materia: 'ing', coroas: 2 },
      { licaoId: 'ing-1-01-02', materia: 'ing', etapas: 4 }, // escala antiga: 4/5 → 2/3
    ]);
    expect(r.ing).toMatchObject({ concluidas: 0, etapas: 2 });
  });

  it('a migração do Inglês não perde nada: o progresso salvo como "ing" continua no Inglês', () => {
    const r = resumirTrilhas(modulos, licoes, [{ licaoId: 'ing-1-01-01', materia: 'ing', status: 'concluida' }]);
    expect(r.ing.concluidas).toBe(1);
    expect(r.ing.etapas).toBe(3);
  });
});

describe('destaque de código', () => {
  it('Python: palavras-chave, strings, números, comentários e chamadas', () => {
    const cod = 'def soma(a, b):\n    # soma dois números\n    return a + b * 2\nprint("oi")';
    const t = destacar(cod, 'python');
    expect(t.map(x => x.v).join('')).toBe(cod); // não perde nem troca nada
    expect(t).toContainEqual({ t: 'kw', v: 'def' });
    expect(t).toContainEqual({ t: 'fn', v: 'soma' });
    expect(t).toContainEqual({ t: 'com', v: '# soma dois números' });
    expect(t).toContainEqual({ t: 'num', v: '2' });
    expect(t).toContainEqual({ t: 'bi', v: 'print' });
    expect(t).toContainEqual({ t: 'str', v: '"oi"' });
  });

  it('JavaScript e linguagem desconhecida', () => {
    const t = destacar('const x = 1; // um', 'js');
    expect(t[0]).toEqual({ t: 'kw', v: 'const' });
    expect(t.at(-1)).toEqual({ t: 'com', v: '// um' });
    expect(temDestaque('python')).toBe(true);
    expect(temDestaque('cobol')).toBe(false);
    expect(destacar('x = 1', 'cobol')).toEqual([{ t: 'txt', v: 'x = 1' }]);
  });
});

describe('lição gravada antes dos blocos', () => {
  it('vira objetivo + por que importa + seções + exemplo + resumo', () => {
    const b = blocosDeCampos({ objetivos: ['o'], porQueImporta: 'p', explicacao: '### A\n\nx\n\n### B\n\ny', exemplo: '1. passo', resumo: ['r1', 'r2', 'r3'] });
    expect(b.map(x => x.tipo)).toEqual(['objetivo', 'porQueImporta', 'secao', 'secao', 'exemplo', 'resumo']);
    expect(b.at(-1)).toEqual({ tipo: 'resumo', itens: ['r1', 'r2', 'r3'] });
  });
});
