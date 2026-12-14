// @vitest-environment node
// GAM-002 §15: <Medalha> renderiza 7 tiers × 7 categorias × 5 estados sem erro, com rótulo acessível e peças por tier.
import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { CATEGORIAS, type CategoriaMedalha, type EstadoMedalha } from '@/lib/gamificacao/medalhas';
import { Medalha } from './Medalha';

const ESTADOS: EstadoMedalha[] = ['locked', 'progress', 'new', 'evolving', 'unlocked'];
const html = (cat: CategoriaMedalha, tier: number, estado: EstadoMedalha, tamanho = 84) =>
  renderToStaticMarkup(<Medalha categoria={cat} tier={tier} estado={estado} tamanho={tamanho} nome="Teste" progresso={0.4} />);

describe('GAM-002 <Medalha>', () => {
  it('renderiza todas as combinações (7 × 7 × 5) com aria-label', () => {
    for (const cat of Object.keys(CATEGORIAS) as CategoriaMedalha[])
      for (let t = 1; t <= 7; t++)
        for (const e of ESTADOS) expect(html(cat, t, e)).toMatch(/aria-label="Medalha Teste, nível \d/);
  });
  it('selo LV-n aparece a partir de 56 px; coroa só no LV-6+; cadeado só bloqueada', () => {
    expect(html('questoes', 3, 'unlocked')).toContain('LV-3');
    expect(html('questoes', 3, 'unlocked', 48)).not.toContain('LV-3');
    const coroa = 'M44 22 L48 8';
    expect(html('questoes', 5, 'unlocked')).not.toContain(coroa);
    expect(html('questoes', 6, 'unlocked')).toContain(coroa);
    expect(html('questoes', 0, 'locked')).toContain('bloqueada');
    expect(html('questoes', 2, 'new')).toContain('NOVA');
  });
});
