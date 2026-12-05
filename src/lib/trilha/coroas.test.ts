import { describe, expect, it } from 'vitest';
import { aplicarConclusao, coroasDe, estadosDoModulo, etapaDaExecucao, etapasDe, iconeDaLicao, MAX_COROAS, segmentosCheios } from './coroas';

const pub = (...coroas: number[]) => coroas.map(c => ({ publicada: true, coroas: c }));
const st = (r: ReturnType<typeof estadosDoModulo>) => r.map(e => e.status);

describe('desbloqueio sequencial', () => {
  it('a 1ª lição está sempre aberta e é a atual; as outras ficam bloqueadas', () => {
    const r = estadosDoModulo(pub(0, 0, 0), { liberado: true, livre: false });
    expect(st(r)).toEqual(['disponivel', 'bloqueada', 'bloqueada']);
    expect(r.map(e => e.atual)).toEqual([true, false, false]);
  });

  it('1 coroa na anterior libera a seguinte', () => {
    const r = estadosDoModulo(pub(1, 0, 0), { liberado: true, livre: false });
    expect(st(r)).toEqual(['concluida', 'disponivel', 'bloqueada']);
    expect(r[1].atual).toBe(true);
  });

  it('5 coroas = dominada, e continua liberando a próxima', () => {
    expect(st(estadosDoModulo(pub(5, 2, 0), { liberado: true, livre: false }))).toEqual(['dominada', 'concluida', 'disponivel']);
  });

  it('lição em produção não trava a seguinte', () => {
    const r = estadosDoModulo([{ publicada: true, coroas: 1 }, { publicada: false, coroas: 0 }, { publicada: true, coroas: 0 }], { liberado: true, livre: false });
    expect(st(r)).toEqual(['concluida', 'em_producao', 'disponivel']);
  });

  it('lição feita sem a anterior (feita antes no modo livre) libera a dela, mas não fura a fila da anterior', () => {
    const r = estadosDoModulo(pub(0, 1, 0, 0), { liberado: true, livre: false });
    expect(st(r)).toEqual(['disponivel', 'concluida', 'disponivel', 'bloqueada']);
    expect(r.map(e => e.atual)).toEqual([true, false, false, false]); // só uma "atual"
  });

  it('módulo não liberado: tudo bloqueado, mas o que já tem coroa aparece como feito', () => {
    expect(st(estadosDoModulo(pub(0, 0), { liberado: false, livre: false }))).toEqual(['bloqueada', 'bloqueada']);
    expect(st(estadosDoModulo(pub(2, 0), { liberado: false, livre: false }))).toEqual(['concluida', 'bloqueada']);
  });

  it('modo livre abre todas; a atual é a primeira sem coroa', () => {
    const r = estadosDoModulo(pub(1, 0, 0), { liberado: true, livre: true });
    expect(st(r)).toEqual(['concluida', 'disponivel', 'disponivel']);
    expect(r.map(e => e.atual)).toEqual([false, true, false]);
  });
});

describe('coroas e etapas', () => {
  it('migração: docs antigos concluídos valem 1 coroa; sem progresso, 0', () => {
    expect(coroasDe(null)).toBe(0);
    expect(coroasDe({ status: 'em_andamento' })).toBe(0);
    expect(coroasDe({ status: 'concluida' })).toBe(1);
    expect(coroasDe({ status: 'concluida', coroas: 3 })).toBe(3);
    expect(coroasDe({ coroas: 9 })).toBe(MAX_COROAS);
  });

  it('etapas da passagem: 1 ao abrir, 2–4 por terço respondido, nunca 5 sem concluir', () => {
    expect(etapaDaExecucao(0, 9)).toBe(1);
    expect(etapaDaExecucao(2, 9)).toBe(1);
    expect(etapaDaExecucao(3, 9)).toBe(2);
    expect(etapaDaExecucao(6, 9)).toBe(3);
    expect(etapaDaExecucao(9, 9)).toBe(4);
    expect(etapaDaExecucao(0, 0)).toBe(1);
    expect(etapasDe({ etapas: 7 })).toBe(4);
  });

  it('concluir aprovado: +1 coroa e o anel zera', () => {
    expect(aplicarConclusao({ status: 'em_andamento', etapas: 4 }, true)).toEqual({ coroas: 1, etapas: 0, subiu: true });
    expect(aplicarConclusao({ status: 'concluida', coroas: 2, etapas: 4 }, true)).toEqual({ coroas: 3, etapas: 0, subiu: true });
    expect(aplicarConclusao(null, true)).toEqual({ coroas: 1, etapas: 0, subiu: true });
  });

  it('migração + conclusão: doc antigo concluído vai para 2 coroas', () => {
    expect(aplicarConclusao({ status: 'concluida' }, true).coroas).toBe(2);
  });

  it('reprovado: não ganha coroa e mantém as etapas', () => {
    expect(aplicarConclusao({ status: 'concluida', coroas: 2, etapas: 4 }, false)).toEqual({ coroas: 2, etapas: 4, subiu: false });
  });

  it('teto de 5 coroas: não sobe mais e o anel fica cheio', () => {
    expect(aplicarConclusao({ coroas: 5 }, true)).toEqual({ coroas: 5, etapas: 0, subiu: false });
    expect(etapasDe({ coroas: 5, etapas: 3 })).toBe(0);
    expect(segmentosCheios(5, 0)).toBe(5);
    expect(segmentosCheios(2, 3)).toBe(3);
    expect(segmentosCheios(0, 9)).toBe(4);
  });

  it('5 conclusões seguidas levam de 0 a 5 coroas', () => {
    let p: { coroas?: number; etapas?: number; status?: 'concluida' } | null = null;
    const vistas: number[] = [];
    for (let i = 0; i < 6; i++) { const r = aplicarConclusao(p, true); p = { status: 'concluida', coroas: r.coroas, etapas: r.etapas }; vistas.push(r.coroas); }
    expect(vistas).toEqual([1, 2, 3, 4, 5, 5]);
  });
});

describe('ícone da lição', () => {
  it('usa o ícone fixado no conteúdo, senão a palavra-chave do título, senão o da matéria', () => {
    expect(iconeDaLicao('Qualquer', 'mat', 'star')).toBe('star');
    expect(iconeDaLicao('Frações equivalentes', 'mat')).toBe('chart-pie');
    expect(iconeDaLicao('Funções', 'prog')).toBe('braces');
    expect(iconeDaLicao('Funções do 1º grau', 'mat')).toBe('chart-line');
    expect(iconeDaLicao('Revisão do módulo', 'por')).toBe('rotate-ccw');
    expect(iconeDaLicao('Algo genérico', 'ing')).toBe('languages');
  });
});
