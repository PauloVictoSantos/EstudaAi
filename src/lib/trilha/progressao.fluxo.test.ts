// Progressão entre lições (bug: "concluí a lição, mas a próxima disse para concluir a anterior").
// Fluxo completo no servidor com MongoDB em memória: concluir → próxima liberada → persiste após "recarregar"
// (contexto novo) → repetir chamadas não perde nem duplica → mensagem certa na virada de módulo.
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { ObjectId } from 'mongodb';
import { closeDb, cols, type UserDoc } from '@/lib/db';
import { lerCurriculo, lerLicao, listarArquivosDeLicao } from './conteudo';
import { sincronizar } from './sync';
import { tcols } from './db';
import { gerar } from '@/lib/geradores';
import { concluir, estadoTrilha, iniciarExecucao, responder, ErroTrilha, type RespostaAluno } from './servidor';
import { criarCtx, novidades, type Ctx } from '@/lib/gamificacao/motor';
import { ordemAlternativas } from './publico';
import { emptyGame } from '@/lib/progress';

let mongo: MongoMemoryServer;
let user: UserDoc;
const dia = (n: number) => new Date(Date.UTC(2026, 10, 24 + n, 16));

beforeAll(async () => {
  mongo = await MongoMemoryServer.create();
  process.env.MONGODB_URI = mongo.getUri();
  process.env.MONGODB_DB = 'teste_progressao';
  const mods = await lerCurriculo();
  const licoes = await Promise.all((await listarArquivosDeLicao()).map(lerLicao));
  await sincronizar(mods, licoes);
  const { users } = await cols();
  user = { _id: new ObjectId(), email: 'progressao@exemplo.com', passwordHash: 'x', createdAt: new Date(), exam: null, game: emptyGame(), prefs: { folga: 0 } };
  await users.insertOne(user);
}, 120_000);
afterAll(async () => { await closeDb(); await mongo?.stop(); });

/** Lê o gabarito no banco (como o servidor faz) para responder certo ou errado. */
async function resposta(x: Ctx, execId: string, slot: number, certo: boolean): Promise<RespostaAluno> {
  const c = await tcols();
  const exec = (await c.execucoes.findOne({ _id: new ObjectId(execId) }))!;
  const it = exec.itens[slot];
  if (it.k === 'palavra') return { lembrou: certo };
  const ex = (await c.exercicios.findOne({ _id: it.exercicioId }))!;
  const g = ex.tipo === 'gerado' ? gerar(ex.publico.gerador!, it.seedBase, ex.publico.params) : null;
  const tipo = g?.tipo ?? ex.tipo;
  if (tipo === 'escolha') {
    // posição na tela: as alternativas aparecem embaralhadas
    const n = (g ? g.alternativas! : ex.publico.alternativas!).length, ordem = g ? null : ordemAlternativas(ex);
    const k = g ? g.correta! : ex.gabarito.correta!, naTela = ordem ? ordem.indexOf(k) : k;
    return { indice: certo ? naTela : (naTela + 1) % n };
  }
  if (tipo === 'numerica') { const v = Number(g ? g.resposta : ex.gabarito.resposta); return { valor: String(certo ? v : v + 1000) }; }
  if (tipo === 'lacuna') return { valor: certo ? ex.gabarito.respostas![0] : 'zzz' };
  if (tipo === 'ordenar') return { ordem: certo ? ex.gabarito.blocos! : [...ex.gabarito.blocos!].reverse() };
  if (tipo === 'pares') { const dir = ex.gabarito.pares!.map(p => p[1]); return { pares: certo ? dir : [...dir].reverse() }; }
  if (tipo === 'codigo') return { codigo: '', resultado: { erro: null, testes: `${ex.publico.testes_visiveis}\n${ex.publico.testes_ocultos}`.split('\n').filter(Boolean).map(() => ({ ok: certo })) } };
  return { pular: true };
}


/** Faz a lição inteira como o aplicativo: responde todas as questões e conclui. */
async function fazerLicao(x: Ctx, id: string, certo = true) {
  const s = await iniciarExecucao(x, 'licao', id);
  for (const it of s.itens) await responder(x, s.execucaoId, it.slot, await resposta(x, s.execucaoId, it.slot, certo), 0, novidades());
  return { execucaoId: s.execucaoId, r: await concluir(x, s.execucaoId, novidades()) as Record<string, unknown> };
}
const licao = async (x: Ctx, id: string) => (await estadoTrilha(x, 'mat')).flatMap(m => m.licoes).find(l => l.id === id)!;

// a trilha regular, sem o módulo opcional de base (mat-1-00), que fica sempre liberado e não trava nada
const trilhaMat = async (x: Parameters<typeof estadoTrilha>[0]) => (await estadoTrilha(x, 'mat')).filter(m => !/-00$/.test(m.id));

describe('progressão entre lições', () => {
  it('antes de concluir, a próxima recusa com o motivo "lição anterior"', async () => {
    const x = await criarCtx(user, dia(0));
    const e = await iniciarExecucao(x, 'licao', 'mat-1-01-02').catch(err => err);
    expect(e).toBeInstanceOf(ErroTrilha);
    expect(e).toMatchObject({ codigo: 'BLOQUEADA', detalhes: { motivo: 'licao' } });
  });

  it('concluir libera a próxima na hora, e ela abre', async () => {
    const x = await criarCtx(user, dia(0));
    const { r } = await fazerLicao(x, 'mat-1-01-01');
    expect(r.concluida).toBe(true);
    expect(await licao(x, 'mat-1-01-01')).toMatchObject({ status: 'concluida', etapas: 3 });
    expect(await licao(x, 'mat-1-01-02')).toMatchObject({ status: 'disponivel', atual: true });
    await expect(iniciarExecucao(x, 'licao', 'mat-1-01-02')).resolves.toMatchObject({ execucaoId: expect.any(String) });
  });

  it('o progresso continua salvo ao "recarregar a página" ou entrar de novo (contexto novo, outro dia)', async () => {
    const x = await criarCtx(user, dia(3));
    expect(await licao(x, 'mat-1-01-01')).toMatchObject({ status: 'concluida' });
    expect(await licao(x, 'mat-1-01-02')).toMatchObject({ status: 'disponivel' });
  });

  it('concluir a mesma execução duas vezes (pedido repetido) não perde nem duplica a conclusão', async () => {
    const x = await criarCtx(user, dia(3));
    const { execucaoId } = await fazerLicao(x, 'mat-1-01-02');
    const c = await tcols();
    const prog = await c.progresso.findOne({ userId: user._id, licaoId: 'mat-1-01-02' });
    const xp = (await c.stats.findOne({ _id: user._id }))!.xpTotal;
    await concluir(x, execucaoId, novidades());
    expect(await c.progresso.findOne({ userId: user._id, licaoId: 'mat-1-01-02' })).toMatchObject({ status: 'concluida', coroas: prog!.coroas });
    expect((await c.stats.findOne({ _id: user._id }))!.xpTotal).toBe(xp);
    expect(await licao(x, 'mat-1-01-03')).toMatchObject({ status: 'disponivel' });
  });

  it('lição concluída nunca volta a bloquear: reabrir e reprovar não desfaz', async () => {
    const x = await criarCtx(user, dia(4));
    const { r } = await fazerLicao(x, 'mat-1-01-01', false);
    expect(r.concluida).toBe(false);
    expect(await licao(x, 'mat-1-01-01')).toMatchObject({ status: 'concluida' });
    expect(await licao(x, 'mat-1-01-03')).toMatchObject({ status: 'disponivel' });
  });

  it('módulo inteiro feito sem o chefão: a lição do módulo seguinte recusa com o motivo "chefão"', async () => {
    const x = await criarCtx(user, dia(5));
    const c = await tcols();
    // as lições restantes do módulo 1 marcadas como concluídas (como ficariam depois de feitas)
    const doModulo = await c.licoes.find({ moduloId: 'mat-1-01', status: 'publicado' }).toArray();
    for (const l of doModulo) await c.progresso.updateOne({ userId: user._id, licaoId: l._id },
      { $setOnInsert: { moduloId: l.moduloId, materia: l.materia, status: 'concluida', coroas: 1, etapas: 3, etapasEscala: 3, precisao: 1, melhor: 1, iniciadaEm: x.agora, concluidaEm: x.agora, diaConclusao: x.dia } }, { upsert: true });
    const mods = await trilhaMat(x);
    expect(mods[0].chefao.status).toBe('disponivel');
    const primeiraDoMod2 = mods[1].licoes.find(l => l.id)!;
    const e = await iniciarExecucao(x, 'licao', primeiraDoMod2.id!).catch(err => err);
    expect(e).toMatchObject({ codigo: 'BLOQUEADA', detalhes: { motivo: 'chefao' } });
    expect(e.message).toMatch(/chefão/);
  });
});
