// GAM-002: regras puras das medalhas evolutivas (tiers, saltos, progresso, estados, catálogo).
import { describe, expect, it } from 'vitest';
import { CATEGORIAS, estadoMedalha, MEDALHAS, progressoProximo, raridade, tierPara, TIERS, tiersNovos, valorMetrica, XP_DO_TIER } from './medalhas';

const L = [1, 10, 50, 100, 500, 1000, 5000];

describe('GAM-002 catálogo', () => {
  it('tem as 23 medalhas do DS em 7 categorias, com 7 limiares crescentes cada', () => {
    expect(MEDALHAS).toHaveLength(23);
    expect(new Set(MEDALHAS.map(m => m.id)).size).toBe(23);
    expect(new Set(MEDALHAS.map(m => m.categoria))).toEqual(new Set(Object.keys(CATEGORIAS)));
    for (const m of MEDALHAS) {
      expect(m.limiares).toHaveLength(7);
      for (let i = 1; i < 7; i++) expect(m.limiares[i]).toBeGreaterThan(m.limiares[i - 1]);
      expect(!!m.emBreve).toBe(m.metrica === null);
    }
  });
  it('XP por tier segue o DS (25 … 2500) e a raridade é função do tier', () => {
    expect(TIERS.map(t => t.xp)).toEqual([25, 50, 100, 250, 500, 1000, 2500]);
    expect(XP_DO_TIER(4)).toBe(250);
    expect([1, 2, 3, 4, 5, 6, 7].map(raridade)).toEqual(['comum', 'comum', 'rara', 'rara', 'epica', 'epica', 'lendaria']);
  });
});

describe('GAM-002 tiers', () => {
  it('valor abaixo do 1º limiar = tier 0; no limiar exato sobe', () => {
    expect(tierPara(0, L)).toBe(0);
    expect(tierPara(1, L)).toBe(1);
    expect(tierPara(49, L)).toBe(2);
    expect(tierPara(50, L)).toBe(3);
    expect(tierPara(100, L)).toBe(4);
    expect(tierPara(99999, L)).toBe(7);
  });
  it('um valor pode pular vários tiers de uma vez (BR-GAM-026) e nunca regride (BR-GAM-027)', () => {
    expect(tiersNovos(0, tierPara(60, L))).toEqual([1, 2, 3]);
    expect(tiersNovos(3, 3)).toEqual([]);
    expect(tiersNovos(5, 2)).toEqual([]);
  });
  it('progresso até o próximo tier = (valor − limiar atual) / (próximo − atual)', () => {
    expect(progressoProximo(0, 0, L)).toBe(0);
    expect(progressoProximo(30, 2, L)).toBeCloseTo(0.5);
    expect(progressoProximo(9999, 7, L)).toBe(1);
  });
  it('métrica vem dos contadores ou do recorde de sequência', () => {
    const constancia = MEDALHAS.find(m => m.id === 'consistencia.constancia')!, estudioso = MEDALHAS.find(m => m.id === 'aprendizagem.estudioso')!;
    expect(valorMetrica(constancia, { licoes: 3 }, 12)).toBe(12);
    expect(valorMetrica(estudioso, { licoes: 3 }, 12)).toBe(3);
  });
});

describe('GAM-002 estados', () => {
  it('locked → progress → new → unlocked → evolving → unlocked', () => {
    expect(estadoMedalha(0, 0, 0)).toBe('locked');
    expect(estadoMedalha(0, 3, 0)).toBe('progress');
    expect(estadoMedalha(1, 5, 0)).toBe('new');
    expect(estadoMedalha(1, 5, 1)).toBe('unlocked');
    expect(estadoMedalha(4, 120, 3)).toBe('evolving');
    expect(estadoMedalha(4, 120, 4)).toBe('unlocked');
  });
});
