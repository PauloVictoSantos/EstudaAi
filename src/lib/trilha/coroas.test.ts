import { describe, expect, it } from 'vitest';
import { aplicarConclusao, coroasDe, estadosDoModulo, etapaDaExecucao, etapasDe, iconeDaLicao, MAX_COROAS, migrarEtapas, segmentosCheios, STEPS_PER_LESSON } from './coroas';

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

describe('etapas (3 por lição) e nível interno', () => {
  it('a lição tem 3 etapas', () => expect(STEPS_PER_LESSON).toBe(3));

  it('nível: docs antigos concluídos valem 1; sem progresso, 0', () => {
    expect(coroasDe(null)).toBe(0);
    expect(coroasDe({ status: 'em_andamento' })).toBe(0);
    expect(coroasDe({ status: 'concluida' })).toBe(1);
    expect(coroasDe({ status: 'concluida', coroas: 3 })).toBe(3);
    expect(coroasDe({ coroas: 9 })).toBe(MAX_COROAS);
  });

  it('etapas da passagem: 1 ao abrir, 2 com metade respondida, nunca 3 sem concluir', () => {
    expect(etapaDaExecucao(0, 8)).toBe(1);
    expect(etapaDaExecucao(3, 8)).toBe(1);
    expect(etapaDaExecucao(4, 8)).toBe(2);
    expect(etapaDaExecucao(8, 8)).toBe(2);
    expect(etapaDaExecucao(0, 0)).toBe(1);
  });

  it('concluir as 3 etapas marca a lição como concluída', () => {
    let p: { status?: 'em_andamento' | 'concluida'; coroas?: number; etapas?: number; etapasEscala?: number } = { status: 'em_andamento', etapas: etapaDaExecucao(0, 6), etapasEscala: 3 };
    expect(etapasDe(p)).toBe(1);
    p = { ...p, etapas: etapaDaExecucao(3, 6) };
    expect(etapasDe(p)).toBe(2);
    expect(estadosDoModulo([{ publicada: true, coroas: coroasDe(p) }], { liberado: true, livre: false })[0].status).toBe('disponivel');
    const r = aplicarConclusao(p, true); // 3ª etapa
    expect(r).toEqual({ coroas: 1, etapas: 3, subiu: true });
    p = { status: 'concluida', coroas: r.coroas, etapas: r.etapas, etapasEscala: 3 };
    expect(etapasDe(p)).toBe(3);
    expect(segmentosCheios(coroasDe(p), etapasDe(p))).toBe(3); // anel completo
    expect(estadosDoModulo([{ publicada: true, coroas: coroasDe(p) }], { liberado: true, livre: false })[0].status).toBe('concluida');
  });

  it('reprovado: não conclui e mantém as etapas', () => {
    expect(aplicarConclusao({ status: 'em_andamento', etapas: 2, etapasEscala: 3 }, false)).toEqual({ coroas: 0, etapas: 2, subiu: false });
  });

  it('migração da escala antiga (0–5) para 0–3: proporcional, arredondando para baixo', () => {
    expect([0, 1, 2, 3, 4, 5].map(e => migrarEtapas(e))).toEqual([0, 0, 1, 1, 2, 3]);
    expect(migrarEtapas(2, 3)).toBe(2); // já na escala nova: não converte
    expect(migrarEtapas(null)).toBe(0);
    // em andamento na escala antiga: 4 de 5 → 2 de 3
    expect(etapasDe({ status: 'em_andamento', etapas: 4 })).toBe(2);
    expect(etapasDe({ status: 'em_andamento', etapas: 1 })).toBe(0);
  });

  it('migração não desfaz conclusão: quem já concluiu continua concluído e com o anel completo', () => {
    expect(etapasDe({ status: 'concluida' })).toBe(3); // doc antigo sem coroas/etapas
    expect(etapasDe({ status: 'concluida', coroas: 2, etapas: 0 })).toBe(3); // escala antiga zerava ao concluir
    expect(estadosDoModulo([{ publicada: true, coroas: coroasDe({ status: 'concluida' }) }], { liberado: true, livre: false })[0].status).toBe('concluida');
  });

  it('anel: em andamento no máximo 2 segmentos; concluída, os 3', () => {
    expect(segmentosCheios(0, 0)).toBe(0);
    expect(segmentosCheios(0, 2)).toBe(2);
    expect(segmentosCheios(0, 9)).toBe(2);
    expect(segmentosCheios(1, 0)).toBe(3);
  });

  it('refazer a lição sobe o nível interno até 5 e o anel continua completo', () => {
    let p: { coroas?: number; etapas?: number; status?: 'concluida' } | null = null;
    const vistas: number[] = [];
    for (let i = 0; i < 6; i++) { const r = aplicarConclusao(p, true); p = { status: 'concluida', coroas: r.coroas, etapas: r.etapas }; vistas.push(r.coroas); expect(r.etapas).toBe(3); }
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
