// GAM-001 §7: regras puras da energia (raio). Critérios de aceitação de docs/tecnico/GAMIFICATION/XP-ECONOMY.md §15.
import { describe, expect, it } from 'vitest';
import { custoEnergia, ENERGIA_MAX, energiaAgora, energiaDepoisDeGastar } from './regras';

const h = (hh: number, mm = 0) => new Date(Date.UTC(2026, 11, 8, hh, mm));

describe('GAM-001 energia: cálculo preguiçoso (BR-GAM-021)', () => {
  it('aluno novo (sem campos gravados) começa com 25 e não tem recarga pendente (BR-GAM-001)', () => {
    expect(energiaAgora(null, h(10))).toEqual({ valor: 25, em: h(10), proximaRecarga: null });
    expect(energiaAgora({}, h(10)).valor).toBe(ENERGIA_MAX);
  });

  it('energia 0 às 10:00 → 3 às 11:00 (critério de aceitação)', () => {
    expect(energiaAgora({ energia: 0, energiaEm: h(10) }, h(11)).valor).toBe(3);
  });

  it('+1 a cada 20 min exatos; minutos parciais ficam guardados para o próximo +1 (BR-GAM-004)', () => {
    const g = { energia: 5, energiaEm: h(10) };
    expect(energiaAgora(g, h(10, 19)).valor).toBe(5);
    const e = energiaAgora(g, h(10, 35));
    expect(e.valor).toBe(6);
    expect(e.em).toEqual(h(10, 20)); // a referência avança só pelo +1 inteiro
    expect(e.proximaRecarga).toEqual(h(10, 40));
  });

  it('nunca passa de 25 e, cheio, não tem próxima recarga', () => {
    const e = energiaAgora({ energia: 24, energiaEm: h(0) }, h(23));
    expect(e).toEqual({ valor: 25, em: h(23), proximaRecarga: null });
  });

  it('relógio voltando não tira energia; valores fora da faixa são limitados', () => {
    expect(energiaAgora({ energia: 10, energiaEm: h(12) }, h(11)).valor).toBe(10);
    expect(energiaAgora({ energia: -4, energiaEm: h(12) }, h(12)).valor).toBe(0);
    expect(energiaAgora({ energia: 99, energiaEm: h(12) }, h(12)).valor).toBe(25);
  });

  it('gastar estando cheio começa a recarga agora; gastar no meio mantém os minutos acumulados', () => {
    expect(energiaDepoisDeGastar(energiaAgora(null, h(9)), 3, h(9))).toEqual({ energia: 22, energiaEm: h(9) });
    const meio = energiaAgora({ energia: 10, energiaEm: h(9) }, h(9, 50)); // 12, ref 09:40
    expect(energiaDepoisDeGastar(meio, 1, h(9, 50))).toEqual({ energia: 11, energiaEm: h(9, 40) });
  });
});

describe('GAM-001 energia: custos (BR-GAM-002)', () => {
  it('aula nova 1, avaliação do módulo 3; revisão, prática, vocabulário e refazer aula 0', () => {
    expect(custoEnergia('licao')).toBe(1);
    expect(custoEnergia('licao', true)).toBe(0);
    expect(custoEnergia('chefao')).toBe(3);
    expect(custoEnergia('revisao')).toBe(0);
    expect(custoEnergia('treino')).toBe(0);
    expect(custoEnergia('vocabulario')).toBe(0);
  });
});
