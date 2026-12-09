// Fase 4 (interface, sem navegador): seletor de matéria e persistência da escolha, fallback do áudio quando
// falta voz no idioma, carregamento sob demanda das imagens e explicação estruturada desenhada pelos blocos.
// Os componentes são renderizados em HTML estático (react-dom/server).
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { ListaMaterias, lembrarMateria, materiaLembrada, SeletorMateria } from './SeletorMateria';
import { Markdown } from './Markdown';
import { Explicacao } from './Explicacao';
import { blocosDaLicao } from '@/lib/trilha/explicacao';
import { resumirTrilhas } from '@/lib/trilha/resumoTrilhas';
import { MATERIA_IDS, MATERIAS } from '@/lib/trilha/materias';

const html = (el: Parameters<typeof renderToStaticMarkup>[0]) => renderToStaticMarkup(el);

describe('seletor de matéria', () => {
  const resumos = resumirTrilhas(
    MATERIA_IDS.map(m => ({ _id: `${m}-1-01`, materia: m, titulos: Array(10).fill('t') })),
    [{ _id: 'esp-1-01-01', moduloId: 'esp-1-01', materia: 'esp' }],
    [{ licaoId: 'esp-1-01-01', materia: 'esp', coroas: 1 }],
  );

  it('o botão mostra a matéria atual (com bandeira nas línguas) e anuncia que abre um diálogo', () => {
    const h = html(createElement(SeletorMateria, { atual: 'esp', resumos, onEscolher: () => {} }));
    expect(h).toContain('aria-haspopup="dialog"');
    expect(h).toContain('aria-expanded="false"');
    expect(h).toContain('Matéria: Espanhol. Trocar matéria');
    expect(h).toContain('bd-es');
    expect(h).not.toContain('role="dialog"'); // fechado
  });

  it('a lista tem as 7 áreas e as 9 trilhas; Linguagens agrupa Inglês, Espanhol e Francês com bandeiras e progresso próprio', () => {
    const h = html(createElement(ListaMaterias, { atual: 'fra', resumos, escolher: () => {} }));
    for (const m of MATERIA_IDS) expect(h).toContain(`data-materia="${m}"`);
    expect(h).toContain('id="sm-area-ling"');
    expect(h.match(/data-sub="true"/g)).toHaveLength(3); // só as 3 línguas são sub-cartões
    for (const b of ['bd-us', 'bd-es', 'bd-fr', 'bd-br']) expect(h).toContain(b);
    // só a atual está destacada
    expect(h.match(/aria-current="true"/g)).toHaveLength(1);
    expect(h).toMatch(/aria-current="true"[^>]*data-materia="fra"/);
    // progresso: Espanhol tem 3 de 30 etapas = 10%; as outras 0%
    expect(h).toMatch(/data-materia="esp"[\s\S]*?10%[\s\S]*?1\/10 lições · 3 etapas/);
    expect(h).toContain(MATERIAS.bio.nome);
  });

  describe('persistência da última escolha', () => {
    let guardado: Record<string, string> = {};
    beforeEach(() => {
      guardado = {};
      vi.stubGlobal('localStorage', { getItem: (k: string) => guardado[k] ?? null, setItem: (k: string, v: string) => { guardado[k] = v; } });
    });
    afterEach(() => vi.unstubAllGlobals());

    it('salva e restaura; valor inválido é ignorado', () => {
      expect(materiaLembrada()).toBeNull();
      lembrarMateria('fis');
      expect(materiaLembrada()).toBe('fis');
      guardado['estudaai.trilha.materia'] = 'xyz';
      expect(materiaLembrada()).toBeNull();
    });

    it('sem localStorage (modo privado) não quebra', () => {
      vi.stubGlobal('localStorage', { getItem: () => { throw new Error('bloqueado'); }, setItem: () => { throw new Error('bloqueado'); } });
      expect(() => lembrarMateria('bio')).not.toThrow();
      expect(materiaLembrada()).toBeNull();
    });
  });
});

describe('áudio: voz por idioma e fallback', () => {
  afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); });

  async function falaCom(vozes: { lang: string; name: string }[]) {
    const ss = { getVoices: () => vozes, addEventListener: () => {}, cancel: vi.fn(), speak: vi.fn((u: { onend?: () => void }) => u.onend?.()) };
    vi.stubGlobal('window', { speechSynthesis: ss });
    vi.stubGlobal('speechSynthesis', ss);
    vi.stubGlobal('SpeechSynthesisUtterance', class { lang = ''; rate = 1; voice: unknown = null; onend?: () => void; onerror?: () => void; constructor(public text: string) {} });
    vi.resetModules();
    return { fala: await import('@/lib/fala'), ss };
  }

  it('reconhece quando o aparelho não tem voz no idioma da trilha', async () => {
    const { fala } = await falaCom([{ lang: 'en-US', name: 'Google US English' }, { lang: 'pt-BR', name: 'Luciana' }]);
    expect(fala.temVozPara('en-US')).toBe(true);
    expect(fala.temVozPara('es-ES')).toBe(false); // o AudioButton mostra o aviso em vez de ler com sotaque errado
    expect(fala.temVozPara('fr-FR')).toBe(false);
  });

  it('aceita voz do mesmo idioma de outro país (es-MX para es-ES)', async () => {
    const { fala } = await falaCom([{ lang: 'es-MX', name: 'Paulina' }]);
    expect(fala.temVozPara('es-ES')).toBe(true);
  });

  it('lista de vozes ainda vazia = "não sei ainda" (null), não "sem voz"', async () => {
    const { fala } = await falaCom([]);
    expect(fala.temVozPara('fr-FR')).toBeNull();
  });

  it('fala no idioma e na velocidade pedidos (devagar = 0,7)', async () => {
    const { fala, ss } = await falaCom([{ lang: 'fr-FR', name: 'Amelie' }]);
    await fala.ouvir('Bonjour', 'fr-FR', fala.VELOCIDADE_DEVAGAR);
    const u = ss.speak.mock.calls[0][0] as unknown as { lang: string; rate: number; text: string };
    expect(u).toMatchObject({ lang: 'fr-FR', text: 'Bonjour' });
    expect(u.rate).toBeCloseTo(0.95 * 0.7);
  });

  it('sem Web Speech no navegador, ouvir() termina sem erro', async () => {
    vi.resetModules();
    const fala = await import('@/lib/fala');
    expect(fala.temVoz()).toBe(false);
    expect(fala.temVozPara('en-US')).toBe(false);
    await expect(fala.ouvir('hello', 'en-US')).resolves.toBeUndefined();
  });
});

describe('carregamento sob demanda e explicação', () => {
  it('imagens das lições carregam sob demanda (loading=lazy) e mantêm o texto alternativo', () => {
    const h = html(createElement(Markdown, { children: '![Célula animal com núcleo](/conteudo/bio/celula.svg)' }));
    expect(h).toContain('loading="lazy"');
    expect(h).toContain('alt="Célula animal com núcleo"');
  });

  it('a explicação é desenhada a partir dos blocos: vocabulário com imagem, áudio e navegação por seção', () => {
    const blocos = blocosDaLicao('## Explicação\n\n### Saludos\n\nTexto.\n\n## Vocabulário\n\n- manzana | maçã | /conteudo/esp/manzana.webp | Una manzana roja. | Uma maçã vermelha.\n\n## Falsos amigos\n\n- exquisito | esquisito | delicioso\n', ['Cumprimentar']);
    const h = html(createElement(Explicacao, { blocos, materia: 'esp' }));
    expect(h).toContain('id="sec-objetivo"');
    expect(h).toContain('id="sec-vocabulario"');
    expect(h).toContain('id="sec-falsosAmigos"');
    expect(h).toMatch(/<img[^>]*src="\/conteudo\/esp\/manzana.webp"[^>]*>/);
    expect(h).toMatch(/<img[^>]*loading="lazy"/);
    expect(h).toContain('alt="manzana (maçã)"');
    expect(h).toContain('aria-label="Ouvir a palavra: manzana"');
    expect(h).toContain('lang="es"');
  });

  it('código Python das lições sai com destaque de sintaxe', () => {
    const h = html(createElement(Markdown, { children: '```python\nprint("oi")\n```' }));
    expect(h).toContain('class="tk-bi"');
    expect(h).toContain('class="tk-str"');
  });
});
