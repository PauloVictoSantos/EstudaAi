// Valida todo o conteúdo do repositório (o mesmo que "npm run content:validar", sem os testes que precisam de Python).
import { describe, expect, it } from 'vitest';
import { lerCurriculo, lerLicao, listarArquivosDeLicao } from './conteudo';
import { validarLicao } from './validar';
import { MATERIA_IDS, MODULES_PER_TRACK } from './materias';

describe('conteúdo em content/', () => {
  it('curriculo.yaml + todas as lições passam no validador', async () => {
    const mods = await lerCurriculo();
    // 10 trilhas: as 4 antigas com 10 módulos no ano 1 e as 6 novas (com PLE) com MODULES_PER_TRACK (módulos opcionais de base à parte)
    expect(mods.filter(m => m.ano === 1 && !m.opcional)).toHaveLength(4 * 10 + 6 * MODULES_PER_TRACK);
    for (const t of MATERIA_IDS) expect(mods.filter(m => m.materia === t).length).toBeGreaterThanOrEqual(MODULES_PER_TRACK);
    const modulos = new Map(mods.map(m => [m.id, m]));
    const habilidades = new Set(mods.flatMap(m => Object.keys(m.habilidades)));
    const vistos = new Map<string, string>();
    const arquivos = await listarArquivosDeLicao();
    expect(arquivos.length).toBeGreaterThanOrEqual(10);
    const erros: string[] = [];
    for (const a of arquivos) {
      const l = await lerLicao(a);
      // rascunho e rejeitada ainda passam pela revisão humana (content:validar marca os alertas e content:publicar
      // recusa as duas); aqui só precisam carregar
      if (l.fm.status === 'rascunho' || l.fm.status === 'rejeitado') continue;
      for (const p of validarLicao(l, modulos, habilidades, vistos, { python: false })) if (p.nivel === 'erro') erros.push(`${p.id}: ${p.msg}`);
    }
    expect(erros).toEqual([]);
  });
});
