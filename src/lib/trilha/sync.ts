// content:sync — arquivos de content/ → MongoDB, idempotente pelo hash (seção 4.4). Só sobe o que está "publicado".
import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { GERADORES } from '@/lib/geradores';
import { RAIZ, type LicaoCarregada, type ModuloCarregado } from './conteudo';
import { tcols, type ExercicioDoc } from './db';

export async function sincronizar(mods: ModuloCarregado[], licoes: LicaoCarregada[], raiz = RAIZ) {
  const c = await tcols(), agora = new Date();
  for (const m of mods) {
    await c.modulos.updateOne({ _id: m.id }, { $set: { materia: m.materia, ano: m.ano, posicao: m.posicao, titulo: m.titulo, descricao: m.descricao ?? null, habilidades: Object.keys(m.habilidades), bncc: m.bncc ?? [], cefr: m.cefr ?? null, cenario: m.cenario ?? null, projeto: m.projeto ?? null, opcional: !!m.opcional, titulos: m.licoes, atualizadoEm: agora } }, { upsert: true });
    for (const [id, nome] of Object.entries(m.habilidades)) await c.habilidades.updateOne({ _id: id }, { $set: { materia: m.materia, nome, moduloId: m.id } }, { upsert: true });
  }
  let novas = 0, iguais = 0, ocultas = 0;
  const vistas = new Set<string>();
  for (const l of licoes) {
    vistas.add(l.fm.id);
    const mod = mods.find(m => m.id === l.fm.id.split('-').slice(0, 3).join('-'));
    if (!mod) { console.error(`✗ ${l.fm.id}: módulo fora do curriculo.yaml`); continue; }
    if (l.fm.status !== 'publicado') {
      const r = await c.licoes.updateOne({ _id: l.fm.id, status: 'publicado' }, { $set: { status: l.fm.status } });
      ocultas += r.modifiedCount; continue;
    }
    const atual = await c.licoes.findOne({ _id: l.fm.id }, { projection: { hash: 1, status: 1 } });
    if (atual?.hash === l.hash && atual.status === 'publicado') { iguais++; continue; }
    await c.licoes.updateOne({ _id: l.fm.id }, { $set: {
      moduloId: mod.id, materia: mod.materia, ano: mod.ano, posicao: Number(l.fm.id.split('-')[3]), titulo: l.fm.titulo, objetivos: l.fm.objetivos, porQueImporta: l.porQueImporta,
      explicacao: l.explicacao, exemplo: l.exemplo, resumo: l.resumo, minutos: l.fm.minutos, habilidades: l.fm.habilidades, bncc: l.fm.bncc ?? [], cefr: l.fm.cefr ?? null,
      fonte: l.fm.fonte ?? null, licenca: l.fm.licenca ?? null, icone: l.fm.icone ?? null, blocos: l.blocos, status: 'publicado', hash: l.hash, atualizadoEm: agora,
    } }, { upsert: true });
    const ids = l.exercicios.map(e => e.id);
    for (const [i, e] of l.exercicios.entries()) {
      const doc: Omit<ExercicioDoc, '_id' | 'flagged'> = {
        licaoId: l.fm.id, moduloId: mod.id, materia: mod.materia, habilidade: e.gerador ? e.habilidade || GERADORES[e.gerador].habilidade : e.habilidade, tipo: e.tipo,
        dificuldade: e.dificuldade, revisao: !!e.revisao, posicao: i + 1,
        publico: { enunciado: e.enunciado, audio: e.audio, frase: e.frase, alternativas: e.alternativas, gerador: e.gerador, params: e.params, linguagem: e.linguagem, codigo_inicial: e.codigo_inicial, testes_visiveis: e.testes_visiveis, testes_ocultos: e.testes_ocultos, dicas: e.dicas ?? [],
          imagem: e.imagem as ExercicioDoc['publico']['imagem'], imagens: e.imagens as ExercicioDoc['publico']['imagens'], audio_url: e.audio_url, categorias: e.categorias, formato: e.formato, plano: e.tipo === 'ponto' ? e.plano ?? { min: -6, max: 6 } : undefined, referencias: e.referencias,
          regioes: e.regioes?.map(r => r.area), grafico: e.tipo === 'grafico' ? { rotulos: e.barras!.map(b => b[0]), ...e.escala! } : undefined },
        gabarito: { correta: e.correta, erros: e.erro_de_cada_alternativa, resposta: typeof e.resposta === 'boolean' ? undefined : e.resposta, tolerancia: e.tolerancia, respostas: e.respostas, blocos: e.blocos, referencia: e.resposta_referencia, solucao: e.solucao_referencia, pares: e.pares, corretas: e.corretas, itens: e.itens, pontos: e.pontos, valores: e.barras?.map(b => b[1]), semantica: e.semantica },
        explicacao: e.explicacao ?? null, status: 'publicado', meta: e.meta ?? null,
      };
      await c.exercicios.updateOne({ _id: e.id }, { $set: doc, $setOnInsert: { flagged: false } }, { upsert: true });
    }
    await c.exercicios.deleteMany({ licaoId: l.fm.id, _id: { $nin: ids } });
    novas++;
  }
  const r = await c.licoes.updateMany({ _id: { $nin: [...vistas] }, status: 'publicado' }, { $set: { status: 'rejeitado' } });
  // vocabulário
  let palavras = 0;
  const tsv = path.join(raiz, 'ingles', 'vocabulario', 'palavras.tsv');
  if (existsSync(tsv)) {
    const [cab, ...linhas] = (await readFile(tsv, 'utf8')).split(/\r?\n/).filter(Boolean);
    const cols = cab.split('\t');
    for (const ln of linhas) {
      const v = Object.fromEntries(ln.split('\t').map((x, i) => [cols[i], x]));
      if (!v.id || !v.word) continue;
      await c.palavras.updateOne({ _id: v.id }, { $set: { word: v.word, pos: v.pos ?? '', meaningPt: v.meaning_pt ?? '', exampleEn: v.example_en ?? '', examplePt: v.example_pt ?? '', rank: Number(v.rank) || 99999, cefr: v.cefr ?? 'A1', fonte: v.source || 'lista própria', licenca: v.license || 'CC BY 4.0' } }, { upsert: true });
      palavras++;
    }
  }
  return { modulos: mods.length, novas, iguais, ocultas: ocultas + r.modifiedCount, palavras };
}
