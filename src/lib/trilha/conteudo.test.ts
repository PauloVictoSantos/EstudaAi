// Valida todo o conteúdo do repositório (o mesmo que "npm run content:validar", sem os testes que precisam de Python).
import { describe, expect, it } from 'vitest';
import { lerCurriculo, lerLicao, listarArquivosDeLicao } from './conteudo';
import { validarLicao } from './validar';

describe('conteúdo em content/', () => {
  it('curriculo.yaml + todas as lições passam no validador', async () => {
    const mods = await lerCurriculo();
    expect(mods.filter(m => m.ano === 1)).toHaveLength(40);
    const modulos = new Map(mods.map(m => [m.id, m]));
    const habilidades = new Set(mods.flatMap(m => Object.keys(m.habilidades)));
    const vistos = new Map<string, string>();
    const arquivos = await listarArquivosDeLicao();
    expect(arquivos.length).toBeGreaterThanOrEqual(10);
    const erros: string[] = [];
    for (const a of arquivos) {
      const l = await lerLicao(a);
      for (const p of validarLicao(l, modulos, habilidades, vistos, { python: false })) if (p.nivel === 'erro') erros.push(`${p.id}: ${p.msg}`);
    }
    expect(erros).toEqual([]);
  });
});
