// Testes obrigatórios da Estratégia de Pontuação (seção 11) que precisam de banco (MongoDB em memória).
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { ObjectId } from 'mongodb';
import { closeDb, cols, db, type UserDoc } from '@/lib/db';
import { tcols } from '@/lib/trilha/db';
import { emptyGame } from '@/lib/progress';
import { comprarItem, concederCristais, concederXP, criarCtx, estadoJogo, garantirStats, novidades, pagarBonusModulo, SemSaldo } from './motor';
import { itemLoja } from './catalogo';
import { resetarTemporada, verificarReset } from './temporada';
import { classificacaoDoGrupo } from './ligas';
import * as E from './economyConfig';

let mongo: MongoMemoryServer;
const dia = (n: number, h = 16) => new Date(Date.UTC(2026, 10, 24 + n, h)); // terça 24/11/2026, 12h em Manaus
async function novoUsuario(): Promise<UserDoc> {
  const u: UserDoc = { _id: new ObjectId(), email: `${new ObjectId()}@exemplo.com`, passwordHash: 'x', createdAt: new Date(), exam: null, game: emptyGame(), prefs: { folga: null } };
  await (await cols()).users.insertOne(u);
  return u;
}
const stats = async (u: UserDoc) => (await (await tcols()).stats.findOne({ _id: u._id }))!;

beforeAll(async () => {
  mongo = await MongoMemoryServer.create();
  process.env.MONGODB_URI = mongo.getUri();
  process.env.MONGODB_DB = 'teste_gamificacao';
});
afterAll(async () => { await closeDb(); await mongo?.stop(); });

describe('diamantes de módulo', () => {
  it('+100 uma única vez por módulo', async () => {
    const u = await novoUsuario(), x = await criarCtx(u, dia(0));
    await garantirStats(x);
    const nov = novidades();
    expect(await pagarBonusModulo(x, { _id: 'mat-1-01', titulo: 'M1' }, nov)).toBe(true);
    expect(await pagarBonusModulo(x, { _id: 'mat-1-01', titulo: 'M1' }, novidades())).toBe(false);
    expect(nov.modulo).toMatchObject({ diamantes: 100 });
    expect((await stats(u)).cristais).toBe(E.DIAMANTES_MODULO);
    expect(await pagarBonusModulo(x, { _id: 'mat-1-02', titulo: 'M2' }, novidades())).toBe(true);
    expect((await stats(u)).cristais).toBe(200);
  });
});

describe('loja', () => {
  it('bloqueia compra sem saldo e debita o preço certo com saldo', async () => {
    const u = await novoUsuario(), x = await criarCtx(u, dia(0));
    await garantirStats(x);
    const neon = itemLoja('moldura_neon')!;
    await expect(comprarItem(x, neon)).rejects.toBeInstanceOf(SemSaldo);
    await concederCristais(x, 299, 'teste', 'a');
    await expect(comprarItem(x, neon)).rejects.toThrow(/Faltam 1/);
    expect((await stats(u)).cristais).toBe(299);
    await concederCristais(x, 401, 'teste', 'b');
    expect(await comprarItem(x, neon)).toBe('ok');
    expect((await stats(u)).cristais).toBe(400);
    expect(await comprarItem(x, neon)).toBe('ja_tem');
    expect((await stats(u)).cristais).toBe(400);
    await expect(comprarItem(x, itemLoja('tema_oceano')!)).rejects.toBeInstanceOf(SemSaldo);
    // duas compras ao mesmo tempo nunca deixam o saldo negativo
    await concederCristais(x, 200, 'teste', 'c'); // 600: dá para um tema de 500
    const r = await Promise.allSettled([comprarItem(x, itemLoja('tema_oceano')!), comprarItem(x, itemLoja('tema_por_do_sol')!)]);
    expect(r.filter(p => p.status === 'fulfilled')).toHaveLength(1);
    expect((await stats(u)).cristais).toBe(100);
  });
});

describe('reset da temporada', () => {
  it('dry-run não altera nada; reset zera os campos certos, preserva itens e é idempotente', async () => {
    const u = await novoUsuario(), x = await criarCtx(u, dia(0));
    await garantirStats(x);
    await concederXP(x, { quantia: 40, motivo: 'teste', fonteTipo: 't', fonteId: '1' }, novidades());
    await concederCristais(x, 350, 'teste', 'r1');
    await comprarItem(x, itemLoja('moldura_floresta')!);
    await pagarBonusModulo(x, { _id: 'por-1-01', titulo: 'M' }, novidades());
    const c = await tcols();
    await c.stats.updateOne({ _id: u._id }, { $set: { seq: 9, seqMelhor: 12, marcos: [3, 7], divisao: 4, temporada: 'antiga' } });
    await c.progresso.insertOne({ userId: u._id, licaoId: 'por-1-01-01', moduloId: 'por-1-01', materia: 'por', status: 'concluida', precisao: 1, melhor: 1, iniciadaEm: dia(0), concluidaEm: dia(0), diaConclusao: '2026-11-24', coroas: 3, rep: { t: 'antiga', n: 3 } });
    const antes = await stats(u);
    const d = await db();

    const seco = await resetarTemporada(d, { temporada: 'T-teste', dryRun: true, por: 'teste', agora: dia(1) });
    expect(seco.resetados).toBeGreaterThanOrEqual(1);
    expect(await stats(u)).toEqual(antes);
    expect(await c.auditoria.countDocuments()).toBe(0);

    const r1 = await resetarTemporada(d, { temporada: 'T-teste', dryRun: false, por: 'teste', agora: dia(1) });
    const depois = await stats(u);
    expect(depois).toMatchObject({ xpTotal: 0, nivel: 1, seq: 0, seqMelhor: 0, marcos: [], divisao: 1, modulosBonusPagos: [], cristais: 0, temporada: 'T-teste' });
    expect(depois.temporadaInicioEm).toEqual(dia(1));
    // preservados: itens comprados, histórico de lições, conquistas
    expect(await c.itens.findOne({ userId: u._id, itemId: 'moldura_floresta' })).toBeTruthy();
    expect(await c.progresso.findOne({ userId: u._id, licaoId: 'por-1-01-01' })).toMatchObject({ status: 'concluida', coroas: 3, rep: { t: 'T-teste', n: 0 } });
    expect(await c.auditoria.findOne({ acao: 'reset_temporada', temporada: 'T-teste' })).toBeTruthy();
    expect(await verificarReset(d, 'T-teste')).toMatchObject({ divergentes: 0 });

    const r2 = await resetarTemporada(d, { temporada: 'T-teste', dryRun: false, por: 'teste', agora: dia(2) });
    expect(r2.resetados).toBe(0);
    expect(r2.jaNaTemporada).toBe(r1.usuarios);
    expect(await stats(u)).toEqual(depois);

    // bônus de módulo volta a valer na temporada nova
    expect(await pagarBonusModulo(await criarCtx(u, dia(2)), { _id: 'por-1-01', titulo: 'M' }, novidades())).toBe(true);
  });

  it('usuário offline com dados antigos: o que foi feito antes do reset não pontua ao reconectar', async () => {
    const u = await novoUsuario();
    await garantirStats(await criarCtx(u, dia(0)));
    await resetarTemporada(await db(), { temporada: 'T-off', dryRun: false, por: 'teste', agora: dia(3) });
    // sessão feita offline no dia 2 (antes do reset) chega agora: data do aparelho = dia 2
    const velho = await criarCtx(u, dia(2));
    expect(await concederXP(velho, { quantia: 15, motivo: 'licao_etapa', fonteTipo: 'execucao', fonteId: 'off:1' }, novidades())).toBe(0);
    expect(await concederCristais(velho, 5, 'licao_etapa', 'off:1')).toBe(false);
    expect(await stats(u)).toMatchObject({ xpTotal: 0, cristais: 0 });
    // o que é feito depois do reset pontua normalmente
    expect(await concederXP(await criarCtx(u, dia(4)), { quantia: 15, motivo: 'licao_etapa', fonteTipo: 'execucao', fonteId: 'on:1' }, novidades())).toBe(15);
    expect((await stats(u)).xpTotal).toBe(15);
  });
});

describe('liga semanal', () => {
  it('grupo da semana por XP; segunda-feira fecha a semana: primeiros sobem, sem mexer no XP total', async () => {
    const alunos = await Promise.all(Array.from({ length: 10 }, novoUsuario));
    for (const [i, u] of alunos.entries()) {
      const x = await criarCtx(u, dia(0));
      await garantirStats(x);
      await concederXP(x, { quantia: 10 + i, motivo: 'teste', fonteTipo: 't', fonteId: `liga-${i}` }, novidades());
    }
    const g = (await classificacaoDoGrupo(await criarCtx(alunos[9], dia(0))))!;
    expect(g.membros.length).toBeGreaterThanOrEqual(10); // + quem ganhou XP nesta semana nos outros testes
    expect(g.membros[0]).toMatchObject({ xp: 19, posicao: 1, zona: 'sobe', eu: true });
    expect(g.nome).toBe('Bronze');
    // semana seguinte (segunda 30/11): o melhor sobe para Prata, o XP total continua
    const x = await criarCtx(alunos[9], dia(6));
    const nov = novidades();
    await concederXP(x, { quantia: 5, motivo: 'teste', fonteTipo: 't', fonteId: 'liga-sem2' }, nov);
    expect(nov.liga).toMatchObject({ de: 1, para: 2, nome: 'Prata', subiu: true });
    expect((await stats(alunos[9])).xpTotal).toBe(24);
    const est = await estadoJogo(x);
    expect(est.liga).toMatchObject({ divisao: 2, nome: 'Prata', xp: 5, noGrupo: true });
  });
});
