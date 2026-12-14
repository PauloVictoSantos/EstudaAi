// Fase 1 no servidor de verdade (MongoDB em memória): uma lição com todos os modelos essenciais, do arquivo à conclusão.
// Cobre montagem, envio, correção, feedback, persistência (com tempo de resposta), pontuação e o estado salvo.
import { mkdtemp, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { ObjectId } from 'mongodb';
import { closeDb, cols, type UserDoc } from '@/lib/db';
import { emptyGame } from '@/lib/progress';
import { criarCtx, novidades } from '@/lib/gamificacao/motor';
import { lerCurriculo, lerLicao } from './conteudo';
import { sincronizar } from './sync';
import { tcols } from './db';
import { concluir, estadoTrilha, iniciarExecucao, responder, type RespostaAluno } from './servidor';
import { ordemAlternativas } from './publico';
import { RespostaSchema } from './respostaSchema';

const ID = 'mat-1-00-01', H = 'mat.nat.valor-posicional';
const q = (n: number, etapa: number, x: Record<string, unknown>) => ({ id: `${ID}-e${n}`, etapa, dificuldade: etapa, habilidade: H, explicacao: `Explicação ${n}.`, dicas: ['d1', 'd2'], ...x });
const MODELOS = [
  { tipo: 'escolha', enunciado: 'Quanto vale o 3 em 345?', alternativas: ['3', '30', '300', '3.000'], correta: 2, erro_de_cada_alternativa: ['leu só o algarismo', 'confundiu com dezena', null, 'casa a mais'] },
  { tipo: 'escolha', enunciado: 'Quais números são pares?', alternativas: ['12', '15', '20', '33'], corretas: [0, 2] },
  { tipo: 'vf', enunciado: '10 dezenas formam 1 centena.', resposta: true },
  { tipo: 'comparar', enunciado: 'Compare:', a: '608', b: '680', resposta: '<' },
  { tipo: 'corrigir', enunciado: 'Corrija a escrita do número:', texto: 'seiscentos e oito = 6008', respostas: ['seiscentos e oito = 608'] },
  { tipo: 'classificar', enunciado: 'Classifique pela casa do 5.', categorias: ['Dezenas', 'Unidades'], itens: [['150', 0], ['205', 1], ['53', 0], ['35', 1]] },
  { tipo: 'pares', enunciado: 'Ligue o número ao nome.', pares: [['300', 'trezentos'], ['30', 'trinta'], ['3', 'três']] },
  { tipo: 'ordenar', enunciado: 'Do menor para o maior.', blocos: ['99', '199', '919', '991'] },
  { tipo: 'numerica', enunciado: 'Quanto é 489 + 1?', resposta: 490 },
  { tipo: 'lacuna', enunciado: '345 = 300 + ___ + 5', respostas: ['40'] },
  // Fase 2: editor matemático e plano cartesiano
  { tipo: 'lacuna', formato: 'expressao', enunciado: 'Fatore ao contrário: (x − 3)(x + 3) = ___', respostas: ['x^2 - 9'] },
  { tipo: 'ponto', enunciado: 'Marque (2, −3).', pontos: [[2, -3]] },
  { tipo: 'diagrama', enunciado: 'Toque na casa das centenas de 345.', imagem: { src: '/conteudo/mat/345.svg', alt: 'O número 345 com as casas separadas' }, regioes: [{ rotulo: 'Centenas', area: [0, 0, 33, 100] }, { rotulo: 'Dezenas', area: [33, 0, 33, 100] }, { rotulo: 'Unidades', area: [66, 0, 34, 100] }], correta: 0 },
  { tipo: 'grafico', enunciado: 'Monte o gráfico: A = 3, B = 5.', barras: [['A', 3], ['B', 5]], escala: { max: 6, passo: 1 } },
];
// 3 etapas × 6 questões (18), como as lições de verdade: os 10 modelos + repetições com enunciado diferente
const EXERCICIOS = Array.from({ length: 18 }, (_, i) => {
  const m = MODELOS[i % MODELOS.length];
  return q(i + 1, Math.floor(i / 6) + 1, i < MODELOS.length ? m : { ...m, enunciado: `${m.enunciado} (de novo)` });
});

let mongo: MongoMemoryServer;
let user: UserDoc;
const dia = new Date(Date.UTC(2026, 11, 14, 16));

/** A resposta certa (ou errada) montada a partir do gabarito no banco, como o aluno faria na tela. */
async function resposta(execId: string, slot: number, certo: boolean): Promise<RespostaAluno> {
  const c = await tcols();
  const it = (await c.execucoes.findOne({ _id: new ObjectId(execId) }))!.itens[slot];
  if (it.k === 'palavra') throw new Error('item inesperado');
  const ex = (await c.exercicios.findOne({ _id: it.exercicioId }))!;
  const g = ex.gabarito, tela = (i: number) => { const o = ordemAlternativas(ex); return o ? o.indexOf(i) : i; };
  const n = ex.publico.alternativas?.length ?? 1;
  switch (ex.tipo) {
    case 'escolha': return g.corretas ? { indices: certo ? g.corretas.map(tela) : [tela(g.corretas[0])] } : { indice: certo ? tela(g.correta!) : (tela(g.correta!) + 1) % n };
    case 'classificar': return { classificacao: g.itens!.map(([t, k]) => [t, certo ? k : 1 - k] as [string, number]) };
    case 'pares': { const d = g.pares!.map(p => p[1]); return { pares: certo ? d : [...d].reverse() }; }
    case 'ordenar': return { ordem: certo ? g.blocos! : [...g.blocos!].reverse() };
    case 'numerica': return { valor: certo ? String(g.resposta) : '0' };
    case 'lacuna': return { valor: certo ? (ex.publico.formato === 'expressao' ? 'x² − 9' : g.respostas![0]) : 'zzz' }; // expressão: outra notação, mesma resposta
    case 'grafico': return { valores: certo ? g.valores! : g.valores!.map(v => v + 1) };
    case 'ponto': return { pontos: certo ? g.pontos! : [[0, 0]] };
    default: throw new Error(`tipo não esperado: ${ex.tipo}`);
  }
}

describe('Fase 1: lição com todos os modelos essenciais', () => {
  beforeAll(async () => {
    mongo = await MongoMemoryServer.create();
    process.env.MONGODB_URI = mongo.getUri();
    process.env.MONGODB_DB = 'teste-modelos';
    const dir = await mkdtemp(path.join(os.tmpdir(), 'estudaai-modelos-'));
    await writeFile(path.join(dir, 'l01-modelos.md'), `---\nid: ${ID}\ntitulo: Todos os modelos\nobjetivos: [Testar]\nhabilidades: [${H}]\nstatus: publicado\n---\n\n## Explicação\n\nTexto.\n\n## Resumo\n\n- a\n- b\n- c\n`);
    await writeFile(path.join(dir, 'l01-modelos.exercicios.json'), JSON.stringify(EXERCICIOS));
    await sincronizar(await lerCurriculo(), [await lerLicao(path.join(dir, 'l01-modelos.md'))]);
    const { users } = await cols();
    user = { _id: new ObjectId(), email: 'modelos@exemplo.com', passwordHash: 'x', createdAt: new Date(), exam: null, game: emptyGame(), prefs: { folga: 0 } };
    await users.insertOne(user);
  });
  afterAll(async () => { await closeDb(); await mongo?.stop(); });

  it('acertando tudo: cada modelo é montado, corrigido, salvo com o tempo e conta para XP e coroa', async () => {
    const x = await criarCtx(user, dia);
    const s = await iniciarExecucao(x, 'licao', ID);
    expect(new Set(s.itens.map(i => i.tipo))).toEqual(new Set(['escolha', 'classificar', 'pares', 'ordenar', 'numerica', 'lacuna', 'ponto', 'grafico']));
    expect(s.itens.some(i => i.multipla === 2)).toBe(true);
    expect(s.itens.some(i => i.formato === 'expressao')).toBe(true);
    expect(s.itens.find(i => i.tipo === 'ponto')!.plano).toMatchObject({ quantos: 1 });
    expect(s.itens.find(i => i.regioes)!.regioes).toHaveLength(3);
    expect(JSON.stringify(s.itens)).not.toMatch(/"correta"|"corretas"|"gabarito"|"respostas"|"itens":\[\[/);
    for (const it of s.itens) {
      const r = await resposta(s.execucaoId, it.slot, true);
      expect(RespostaSchema.safeParse(r).success, JSON.stringify(r)).toBe(true); // o mesmo formato passa pela rota
      const c = await responder(x, s.execucaoId, it.slot, r, 0, novidades(), undefined, 1, { tempoMs: 1000 + it.slot });
      expect(c, `${it.tipo} slot ${it.slot}`).toMatchObject({ correto: true, final: true });
      expect(c.explicacao).toBeTruthy();
    }
    const subs = await (await tcols()).submissoes.find({ execucaoId: new ObjectId(s.execucaoId) }).sort({ slot: 1 }).toArray();
    expect(subs).toHaveLength(s.itens.length);
    expect(subs.map(x => x.tempoMs)).toEqual(s.itens.map(i => 1000 + i.slot));
    const fim = await concluir(x, s.execucaoId, novidades());
    expect(fim).toMatchObject({ concluida: true, acertos: 18, total: 18, coroas: { [H]: 1 } });
    // recarregou a página: o progresso salvo continua lá
    const mat = await estadoTrilha(await criarCtx(user, dia), 'mat');
    expect(mat[0].licoes[0]).toMatchObject({ id: ID, status: 'concluida', coroas: 1, etapas: 3 });
  });

  it('errando: cada modelo mostra a resposta certa e grava o erro', async () => {
    const x = await criarCtx(user, dia);
    const s = await iniciarExecucao(x, 'licao', ID);
    const vistos = new Set<string>();
    for (const it of s.itens) {
      const chave = `${it.tipo}${it.multipla ? '-multi' : ''}${it.formato ? '-exp' : ''}${it.regioes ? '-diagrama' : ''}`;
      if (vistos.has(chave)) continue;
      vistos.add(chave);
      const c = await responder(x, s.execucaoId, it.slot, await resposta(s.execucaoId, it.slot, false), 0, novidades());
      expect(c, chave).toMatchObject({ correto: false, final: true });
      expect(c.certa, chave).toBeTruthy();
    }
    expect(vistos.size).toBe(11);
    expect(await (await tcols()).submissoes.countDocuments({ execucaoId: new ObjectId(s.execucaoId), correto: false })).toBe(11);
  });
});
