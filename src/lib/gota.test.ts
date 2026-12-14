import { describe, expect, it } from 'vitest';
import { criarContexto, decidir, LEVES, LIMITE_FALAS } from './gota';

const seq = (...xs: number[]) => { let i = 0; return () => xs[i++ % xs.length]; };
const certa = (combo: number, extra = {}) => ({ tipo: 'RESPOSTA' as const, certa: true, combo, errosSeguidos: 0, ...extra });
const errada = (errosSeguidos: number) => ({ tipo: 'RESPOSTA' as const, certa: false, combo: 0, errosSeguidos });

describe('diretor da Gota', () => {
  it('acertos leves nunca repetem os 2 últimos', () => {
    const ctx = criarContexto({ aleatorio: seq(0, 0.3, 0.6, 0.9, 0.1) });
    const clipes = Array.from({ length: 30 }, () => decidir(ctx, certa(1))!.clipe);
    clipes.forEach(c => expect(LEVES).toContain(c));
    for (let i = 2; i < clipes.length; i++) expect([clipes[i - 1], clipes[i - 2]]).not.toContain(clipes[i]);
  });

  it('marcos de combo sempre tocam, uma vez cada', () => {
    const ctx = criarContexto();
    expect(decidir(ctx, certa(3))!.clipe).toBe('saltoDuplo');
    expect(decidir(ctx, certa(5))!.clipe).toBe('giro');
    expect(decidir(ctx, certa(10))!.clipe).toBe('vooLoop');
    expect(LEVES).toContain(decidir(ctx, certa(3))!.clipe);
  });

  it('questão aberta: só ociosos calmos, sem deslocar, girar ou falar', () => {
    const ctx = criarContexto();
    const d = decidir(ctx, { tipo: 'QUESTAO_ABERTA' })!;
    expect(['olhar', 'piscadaDupla', 'balanco']).toContain(d.clipe);
    expect(d.fala).toBeNull();
    expect(decidir(ctx, { tipo: 'CONQUISTA', nivel: 'x' })).toBeNull();
    expect(decidir(ctx, { tipo: 'TOQUE' })!.clipe).not.toBe('piao');
  });

  it('no máximo 3 falas por sessão; fim da aula sempre fala o melhor fato', () => {
    const ctx = criarContexto();
    const falas = Array.from({ length: 6 }, () => decidir(ctx, { tipo: 'INTENCAO_SAIR', faltam: 2 })!.fala).filter(Boolean);
    expect(falas).toHaveLength(LIMITE_FALAS);
    expect(decidir(ctx, { tipo: 'AULA_FIM', melhorFato: 'Acertou 5 seguidas!' })!.fala).toBe('Acertou 5 seguidas!');
  });

  it('mensagens desligadas tiram as falas, não as reações', () => {
    const ctx = criarContexto();
    decidir(ctx, { tipo: 'PREFS', mensagens: false });
    const d = decidir(ctx, errada(2))!;
    expect(d.fala).toBeNull();
    expect(d.clipe).toBe('incentivo');
  });

  it('reduzir animações vence tudo: sem salto, giro ou voo', () => {
    const ctx = criarContexto({ prefs: { mensagens: true, reduzido: true } });
    expect(decidir(ctx, certa(5))!.clipe).toBe('ocioso');
    expect(decidir(ctx, { tipo: 'AULA_FIM' })!.clipe).toBe('ocioso');
    expect(decidir(ctx, errada(1))!.clipe).toBe('careta');
  });

  it('erros: careta, incentivo no 2º seguido, ajuda no 3º', () => {
    const ctx = criarContexto();
    decidir(ctx, { tipo: 'QUESTAO_ABERTA' });
    expect(decidir(ctx, errada(1))!.clipe).toBe('careta');
    expect(decidir(ctx, errada(2))!.estado).toBe('falando');
    expect(decidir(ctx, errada(3))!.estado).toBe('ajudando');
  });

  it('travou: 2 dicas ou 60 s parado → ajudando', () => {
    const ctx = criarContexto();
    decidir(ctx, { tipo: 'QUESTAO_ABERTA' });
    expect(decidir(ctx, { tipo: 'PARADO', segundos: 30 })).toBeNull();
    expect(decidir(ctx, { tipo: 'PARADO', segundos: 60 })!.clipe).toBe('pensar');
    expect(decidir(ctx, { tipo: 'DICA', n: 2 })!.estado).toBe('ajudando');
  });

  it('volta após ≥ 3 dias: dorme e acorda no toque', () => {
    const ctx = criarContexto();
    expect(decidir(ctx, { tipo: 'SESSAO_INICIO', diasFora: 4 })!.estado).toBe('dormindo');
    expect(decidir(ctx, { tipo: 'TOQUE' })!.estado).toBe('acordando');
  });

  it('variação nunca repete duas vezes seguidas', () => {
    const ctx = criarContexto({ aleatorio: () => 0 });
    const vs = Array.from({ length: 6 }, () => decidir(ctx, { tipo: 'CONQUISTA', nivel: 'n' })!.variacao);
    for (let i = 1; i < vs.length; i++) expect(vs[i]).not.toBe(vs[i - 1]);
  });
});
