// @vitest-environment node
// Emblemas: toda conquista do catálogo tem visual próprio, as 10 divisões existem, o SVG de cada emblema fica
// abaixo de ~6 KB e o rótulo acessível diz nome, nível e estado.
import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { CONQUISTAS } from '@/lib/gamificacao/catalogo';
import { LIGAS } from '@/lib/gamificacao/economyConfig';
import { BadgeConquista } from './BadgeConquista';
import { EmblemaLiga } from './EmblemaLiga';
import { VISUAL_CONQUISTA, VISUAL_LIGA, visualConquista } from './config';

const LIMITE = 6 * 1024;

describe('emblemas', () => {
  it('toda conquista do catálogo tem visual mapeado', () => {
    for (const c of CONQUISTAS) expect(VISUAL_CONQUISTA[c.id], c.id).toBeDefined();
  });
  it('10 divisões, na ordem das ligas', () => {
    expect(VISUAL_LIGA.map(v => v.nome)).toEqual([...LIGAS]);
  });
  it('conquistas: SVG < 6 KB e aria-label completo', () => {
    for (const c of CONQUISTAS) for (const estado of ['acesa', 'apagada'] as const) {
      const html = renderToStaticMarkup(<BadgeConquista {...visualConquista(c.id)} estado={estado} tamanho={128} titulo={c.nome} />);
      expect(html.length, `${c.id} ${estado}`).toBeLessThan(LIMITE);
      expect(html).toContain(`aria-label="Conquista ${c.nome}, nível ${visualConquista(c.id).nivel}, ${estado === 'acesa' ? 'conquistada' : 'bloqueada'}"`);
    }
  });
  it('ligas: SVG < 6 KB e aria-label com o nome', () => {
    for (let d = 1; d <= 10; d++) for (const bloqueada of [false, true]) {
      const html = renderToStaticMarkup(<EmblemaLiga divisao={d} tamanho={160} bloqueada={bloqueada} />);
      expect(html.length, `divisão ${d}`).toBeLessThan(LIMITE);
      expect(html).toContain(`aria-label="${LIGAS[d - 1]}`);
    }
  });
});
