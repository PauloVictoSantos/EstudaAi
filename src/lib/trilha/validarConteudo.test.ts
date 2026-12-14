import { describe, expect, it } from 'vitest';
import { blocosDaLicao } from './explicacao';
import { ExercicioArquivo, FrontmatterLicao, normalizarExercicio, type LicaoCarregada, type ModuloCarregado } from './conteudo';
import { validarConteudo } from './validarConteudo';

const mod = (id: string): ModuloCarregado => ({ id, titulo: id, materia: 'prog', ano: 1, posicao: Number(id.slice(-2)), habilidades: { 'prog.x': 'X' }, licoes: [] });

function licaoCom(id: string, nQuestoes: number): LicaoCarregada {
  const exercicios = Array.from({ length: nQuestoes }, (_, i) => normalizarExercicio(ExercicioArquivo.parse({
    id: `${id}-e${i + 1}`, etapa: 1 + Math.floor((i * 3) / nQuestoes), tipo: 'escolha', dificuldade: 2, habilidade: 'prog.x', enunciado: `Pergunta ${i + 1}`,
    alternativas: ['certa', 'errada'], correta: 0, dicas: ['dica 1', 'dica 2'], explicacao: 'porque sim',
  })));
  const corpo = '## Explicação\n\n### A\n\nTexto.\n\n## Resumo\n\n- a\n- b\n- c\n';
  return {
    arquivo: `${id}.md`, fm: { ...FrontmatterLicao.parse({ id, titulo: 'Lição', objetivos: ['aprender'], habilidades: ['prog.x'], status: 'publicado' }), minutos: 8 },
    porQueImporta: '', explicacao: '### A\n\nTexto.', exemplo: '', resumo: ['a', 'b', 'c'], blocos: blocosDaLicao(corpo, ['aprender']), exercicios, hash: id, palavras: 1,
  };
}

const validar = (n: number, q = 8) => validarConteudo({
  mods: [mod('prog-1-01')], licoes: Array.from({ length: n }, (_, i) => licaoCom(`prog-1-01-${String(i + 1).padStart(2, '0')}`, q)),
  existe: () => true, creditos: new Set(), trilhas: ['prog'], modulo: 'prog-1-01',
});

describe('validarConteudo sem limites artificiais', () => {
  it('módulo com poucas lições (3) e com muitas (40) não gera erro de quantidade', () => {
    for (const n of [3, 40]) {
      const { problemas, linhas } = validar(n);
      expect(problemas.filter(p => /lições/.test(p.msg))).toEqual([]);
      expect(linhas[0].licoes).toBe(n);
    }
  });

  it('lições de 5, 8 e 12 questões passam na regra de etapas', () => {
    for (const q of [5, 8, 12]) expect(validar(1, q).problemas.filter(p => /etapa/.test(p.msg))).toEqual([]);
  });
});
