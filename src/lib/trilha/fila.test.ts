import { describe, expect, it } from 'vitest';
import { aplicar, atual, criarFila, progresso, terminou } from './fila';
import { seedDaRodada } from './publico';

const slots = (f: ReturnType<typeof criarFila>) => f.pendentes.map(p => p.slot);

describe('fila de questões', () => {
  it('acertou: a questão sai da fila', () => {
    const f = aplicar(criarFila([0, 1, 2]), 'acerto');
    expect(slots(f)).toEqual([1, 2]);
    expect(f.acertos).toBe(1);
    expect(progresso(f)).toBeCloseTo(1 / 3);
  });

  it('errou: volta no fim da fila, numa nova rodada', () => {
    const f = aplicar(criarFila([0, 1, 2]), 'erro');
    expect(slots(f)).toEqual([1, 2, 0]);
    expect(f.pendentes[2].rodada).toBe(2);
    expect(f.erros).toBe(1);
    expect(progresso(f)).toBe(0);
  });

  it('pulou: vai para o fim sem contar como erro nem acerto', () => {
    const f = aplicar(criarFila([0, 1, 2]), 'pulo');
    expect(slots(f)).toEqual([1, 2, 0]);
    expect(f.pendentes[2].rodada).toBe(1);
    expect([f.acertos, f.erros, f.puladas]).toEqual([0, 0, 1]);
  });

  it('só termina quando todas forem acertadas', () => {
    let f = criarFila([0, 1]);
    f = aplicar(f, 'erro'); // 0 volta
    f = aplicar(f, 'acerto'); // 1 sai
    expect(terminou(f)).toBe(false);
    expect(atual(f)).toEqual({ slot: 0, rodada: 2 });
    f = aplicar(f, 'acerto');
    expect(terminou(f)).toBe(true);
    expect([f.acertos, f.erros]).toEqual([2, 1]);
  });

  it('não mostra a mesma questão duas vezes seguidas quando há outra', () => {
    let f = criarFila([0, 1]);
    f = aplicar(f, 'pulo'); // [1, 0]
    f = aplicar(f, 'erro'); // 1 volta: [0, 1] — ok, a próxima é a 0
    expect(slots(f)).toEqual([0, 1]);
    f = aplicar(f, 'acerto'); // [1]
    f = aplicar(f, 'erro'); // só sobrou ela: pode repetir
    expect(slots(f)).toEqual([1]);
  });

  it('chefão: errou também sai (sem reinserir)', () => {
    const f = aplicar(criarFila([0, 1]), 'erro', false);
    expect(slots(f)).toEqual([1]);
    expect(f.erros).toBe(1);
  });

  it('dispensar tira da fila sem contar acerto nem erro', () => {
    const f = aplicar(criarFila([0, 1]), 'dispensa');
    expect(slots(f)).toEqual([1]);
    expect([f.acertos, f.erros, f.puladas]).toEqual([0, 0, 0]);
  });

  it('repetição de exercício gerado usa números novos', () => {
    expect(seedDaRodada(1234, 1)).toBe(1234);
    expect(seedDaRodada(1234, 2)).not.toBe(1234);
    expect(seedDaRodada(1234, 2)).not.toBe(seedDaRodada(1234, 3));
  });
});
