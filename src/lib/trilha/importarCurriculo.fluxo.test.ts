// Lições importadas de docs/curriculo no servidor de verdade (MongoDB em memória): módulo opcional, execução da lição,
// correção de cada tipo, persistência, XP/coroas e convivência com as lições antigas.
import { existsSync, readFileSync } from 'node:fs';
import { mkdtemp, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { ObjectId } from 'mongodb';
import { closeDb, cols, type UserDoc } from '@/lib/db';
import { emptyGame } from '@/lib/progress';
import { criarCtx, novidades, type Ctx } from '@/lib/gamificacao/motor';
import { lerCurriculo, lerLicao, listarArquivosDeLicao, type LicaoCarregada, type ModuloCarregado } from './conteudo';
import { sincronizar } from './sync';
import { tcols, type ExercicioDoc } from './db';
import { concluir, estadoTrilha, iniciarExecucao, responder, type RespostaAluno } from './servidor';
import { ordemAlternativas } from './publico';
import { converterLicao, type LicaoOrigem, type QuestaoOrigem } from './importarCurriculo';

const ARQ = (d: string) => path.resolve('docs/curriculo', `completo-${d}.json`);
type Origem = { licoes: { lesson: LicaoOrigem; questions: QuestaoOrigem[] }[] };

let mongo: MongoMemoryServer;
let user: UserDoc;
let mods: ModuloCarregado[];
let antigas: LicaoCarregada[];
let novas: LicaoCarregada[] = [];
const dia = new Date(Date.UTC(2026, 11, 14, 16));
const chamadasIA: string[] = [];
const corrigirIA = async (ex: ExercicioDoc) => { chamadasIA.push(ex._id); return { correto: true, feedback: { nota: 10 } }; };

/** Converte, grava num diretório temporário como "publicado" e lê com o carregador de verdade. */
async function importar(dir: string, disciplina: string, origemId: string, licaoId: string, habilidade: string): Promise<LicaoCarregada> {
  const o = JSON.parse(readFileSync(ARQ(disciplina), 'utf8')) as Origem;
  const { lesson, questions } = o.licoes.find(l => l.lesson.id === origemId)!;
  const { md, exercicios } = converterLicao(lesson, questions, { licaoId, habilidade, idioma: disciplina === 'ingles' ? 'en' : 'pt', arquivoOrigem: 'docs/curriculo/x.json' });
  const base = path.join(dir, `l${licaoId.slice(-2)}-x`);
  await writeFile(`${base}.md`, md.replace('status: rascunho', 'status: publicado'));
  await writeFile(`${base}.exercicios.json`, JSON.stringify(exercicios));
  return lerLicao(`${base}.md`);
}

/** Resposta certa (ou errada) lida do gabarito no banco, como o aluno faria na tela. */
async function resposta(execId: string, slot: number, certo: boolean): Promise<RespostaAluno> {
  const c = await tcols();
  const it = (await c.execucoes.findOne({ _id: new ObjectId(execId) }))!.itens[slot];
  if (it.k === 'palavra') throw new Error('item inesperado');
  const ex = (await c.exercicios.findOne({ _id: it.exercicioId }))!;
  if (ex.tipo === 'escolha') {
    const ordem = ordemAlternativas(ex), k = ex.gabarito.correta!, naTela = ordem ? ordem.indexOf(k) : k;
    return { indice: certo ? naTela : (naTela + 1) % ex.publico.alternativas!.length };
  }
  if (ex.tipo === 'numerica') return { valor: String(certo ? ex.gabarito.resposta : Number(ex.gabarito.resposta) + 1000) };
  if (ex.tipo === 'lacuna') return { valor: certo ? ex.gabarito.respostas![ex.gabarito.respostas!.length - 1] : 'zzz' }; // a última variante aceita
  if (ex.tipo === 'dissertativa') return { texto: 'minha resposta' };
  throw new Error(`tipo não esperado: ${ex.tipo}`);
}

async function fazerLicao(x: Ctx, licaoId: string) {
  const s = await iniciarExecucao(x, 'licao', licaoId);
  expect(JSON.stringify(s.itens)).not.toMatch(/"correta"|"gabarito"|"respostas"|"meta"|criterios/); // gabarito e metadados nunca vão ao navegador
  const res = [];
  for (const it of s.itens) res.push(await responder(x, s.execucaoId, it.slot, await resposta(s.execucaoId, it.slot, true), 0, novidades(), corrigirIA));
  return { s, res, fim: await concluir(x, s.execucaoId, novidades()) };
}

describe.runIf(existsSync(ARQ('matematica')) && existsSync(ARQ('ingles')))('lições importadas de docs/curriculo no servidor', () => {
  beforeAll(async () => {
    mongo = await MongoMemoryServer.create();
    process.env.MONGODB_URI = mongo.getUri();
    process.env.MONGODB_DB = 'teste-import';
    mods = await lerCurriculo();
    antigas = await Promise.all((await listarArquivosDeLicao()).filter(a => /mat-1-01|m01-numeros|m01-greetings/.test(a)).map(lerLicao));
    await sincronizar(mods, antigas);
    const { users } = await cols();
    user = { _id: new ObjectId(), email: 'import@exemplo.com', passwordHash: 'x', createdAt: new Date(), exam: null, game: emptyGame(), prefs: { folga: 0 } };
    await users.insertOne(user);
  });
  afterAll(async () => { await closeDb(); await mongo?.stop(); });

  it('módulo opcional sem lição publicada não aparece e não muda a trilha de quem já estuda', async () => {
    const x = await criarCtx(user, dia);
    const mat = await estadoTrilha(x, 'mat');
    expect(mat[0]).toMatchObject({ id: 'mat-1-01', liberado: true });
    expect(mat.some(m => m.id === 'mat-1-00')).toBe(false);
    expect(mat.find(m => m.id === 'mat-1-02')!.liberado).toBe(false);
  });

  it('publicado, o módulo opcional aparece primeiro, liberado, e não trava nem destrava os seguintes', async () => {
    const dir = await mkdtemp(path.join(os.tmpdir(), 'estudaai-import-'));
    novas = [
      await importar(dir, 'matematica', 'les_mat_001', 'mat-1-00-01', 'mat.nat.valor-posicional'),
      await importar(dir, 'matematica', 'les_mat_028', 'mat-1-07-01', 'mat.prop.razao'),
      await importar(dir, 'ingles', 'les_ing_044', 'ing-1-00-01', 'ing.b2.emails'),
    ];
    await sincronizar(mods, [...antigas, ...novas]);
    const x = await criarCtx(user, dia);
    const mat = await estadoTrilha(x, 'mat');
    expect(mat[0]).toMatchObject({ id: 'mat-1-00', liberado: true, publicadas: 1 });
    expect(mat[0].licoes[0]).toMatchObject({ id: 'mat-1-00-01', status: 'disponivel', titulo: 'Contar, ler e escrever números até 1.000' });
    expect(mat[1]).toMatchObject({ id: 'mat-1-01', liberado: true }); // o chefão do opcional não trava o 1º módulo
    expect(mat.find(m => m.id === 'mat-1-07')!.liberado).toBe(false); // módulo normal continua seguindo a ordem
    const ex = await (await tcols()).exercicios.findOne({ _id: 'mat-1-00-01-e1' });
    expect(ex!.meta).toMatchObject({ origem: 'les_mat_001_q01@2', nivel_cognitivo: 'compreender', tempo_estimado_segundos: 25 });
  });

  it('lição importada de Matemática: todos os tipos corrigidos, respostas gravadas, XP e coroa', async () => {
    const x = await criarCtx(user, dia);
    const { s, res, fim } = await fazerLicao(x, 'mat-1-00-01');
    expect(new Set(s.itens.map(i => i.tipo))).toEqual(new Set(['escolha', 'numerica']));
    expect(res.every(r => r.correto === true && r.explicacao)).toBe(true);
    expect(await (await tcols()).submissoes.countDocuments({ execucaoId: new ObjectId(s.execucaoId) })).toBe(s.itens.length);
    expect(fim).toMatchObject({ concluida: true, acertos: s.itens.length, total: s.itens.length, coroas: { 'mat.nat.valor-posicional': 1 } });
    expect((fim as unknown as { economia: { xpGanho: number } }).economia.xpGanho).toBeGreaterThan(0);
    const mat = await estadoTrilha(x, 'mat');
    expect(mat[0].licoes[0]).toMatchObject({ status: 'concluida', coroas: 1 });
  });

  it('errar mostra a resposta certa e o erro do distrator da origem', async () => {
    const x = await criarCtx(user, dia);
    const s = await iniciarExecucao(x, 'licao', 'mat-1-00-01');
    const c = await tcols();
    const slot = s.itens.findIndex(it => it.tipo === 'escolha');
    const r = await responder(x, s.execucaoId, slot, await resposta(s.execucaoId, slot, false), 0, novidades());
    expect(r).toMatchObject({ correto: false, final: true });
    expect(r.certa).toBeTruthy();
    expect(r.erroComum).toBeTruthy();
    const sub = await c.submissoes.findOne({ execucaoId: new ObjectId(s.execucaoId), slot });
    expect(sub).toMatchObject({ correto: false });
  });

  it('lição importada de Inglês: lacuna determinística e frase livre corrigida pela IA só quando é dissertativa', async () => {
    const x = await criarCtx(user, dia);
    chamadasIA.length = 0;
    const { s, res, fim } = await fazerLicao(x, 'ing-1-00-01');
    const tipos = s.itens.map(i => i.tipo);
    expect(tipos).toContain('lacuna');
    expect(res.every(r => r.correto === true)).toBe(true);
    expect(chamadasIA.length).toBe(tipos.filter(t => t === 'dissertativa').length); // escolha e lacuna não chamam IA
    expect(fim).toMatchObject({ concluida: true });
  });

  it('lição antiga continua funcionando ao lado das importadas', async () => {
    const x = await criarCtx(user, dia);
    const s = await iniciarExecucao(x, 'licao', 'mat-1-01-01');
    expect(s.itens).toHaveLength(18);
    const r = await responder(x, s.execucaoId, 0, await resposta(s.execucaoId, 0, true), 0, novidades());
    expect(r.correto).toBe(true);
  });
});
