// GAM-001 §7 no servidor (MongoDB em memória): cobrança no início da sessão, idempotência, estorno e recarga pela meta.
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { Collection, ObjectId } from 'mongodb';
import { closeDb, cols, type UserDoc } from '@/lib/db';
import { emptyGame } from '@/lib/progress';
import { ExercicioArquivo, FrontmatterLicao, normalizarExercicio, type LicaoCarregada, type ModuloCarregado } from '@/lib/trilha/conteudo';
import { blocosDaLicao } from '@/lib/trilha/explicacao';
import { sincronizar } from '@/lib/trilha/sync';
import { tcols } from '@/lib/trilha/db';
import { concluir, ErroTrilha, iniciarExecucao, responder } from '@/lib/trilha/servidor';
import { concederXP, criarCtx, estornarEnergia, gastarEnergia, lerEnergia, novidades } from './motor';

let mongo: MongoMemoryServer;
const T0 = Date.UTC(2026, 11, 8, 14); // 10:00 em Manaus
const em = (min: number) => new Date(T0 + min * 60e3);

// 1 módulo de Matemática com 2 lições de 3 questões
function conteudo(): { mods: ModuloCarregado[]; licoes: LicaoCarregada[] } {
  const mid = 'mat-1-01', hab = 'mat.teste.energia';
  const mods: ModuloCarregado[] = [{ id: mid, titulo: 'Módulo', habilidades: { [hab]: 'Habilidade' }, licoes: ['A', 'B'], materia: 'mat', ano: 1, posicao: 1 }];
  const licoes = [1, 2].map(l => {
    const id = `${mid}-0${l}`;
    const exercicios = [1, 2, 3].map(k => normalizarExercicio(ExercicioArquivo.parse({
      id: `${id}-e${k}`, etapa: k, tipo: 'escolha', dificuldade: 2, habilidade: hab, enunciado: `Pergunta ${k} de ${id}`,
      alternativas: ['certa', 'errada'], correta: 0, dicas: ['d1', 'd2'], explicacao: 'porque sim',
    })));
    const corpo = '## Explicação\n\n### A\n\nTexto.\n\n## Resumo\n\n- a\n- b\n- c\n';
    return {
      arquivo: `${id}.md`, fm: FrontmatterLicao.parse({ id, titulo: `Lição ${l}`, objetivos: ['aprender'], habilidades: [hab], status: 'publicado' }),
      porQueImporta: '', explicacao: '### A\n\nTexto.', exemplo: '', resumo: ['a', 'b', 'c'], blocos: blocosDaLicao(corpo, ['aprender']), exercicios, hash: `h-${id}`, palavras: 1,
    } as LicaoCarregada;
  });
  return { mods, licoes };
}

async function novoUsuario(): Promise<UserDoc> {
  const u: UserDoc = { _id: new ObjectId(), email: `${new ObjectId()}@exemplo.com`, passwordHash: 'x', createdAt: new Date(), exam: null, game: emptyGame(), prefs: { folga: null } };
  await (await cols()).users.insertOne(u);
  return u;
}
const energia = async (u: UserDoc, min = 0) => (await lerEnergia(await criarCtx(u, em(min)))).valor;
/** Zera a energia gravada no instante `min`. */
async function zerar(u: UserDoc, min = 0) { await (await tcols()).stats.updateOne({ _id: u._id }, { $set: { energia: 0, energiaEm: em(min) } }, { upsert: true }); }

async function fazerLicao(u: UserDoc, id: string, min = 0) {
  const x = await criarCtx(u, em(min));
  const s = await iniciarExecucao(x, 'licao', id);
  for (const it of s.itens) await responder(x, s.execucaoId, it.slot, { indice: it.alternativas!.indexOf('certa') }, 0, novidades());
  await concluir(x, s.execucaoId, novidades());
}

beforeAll(async () => {
  mongo = await MongoMemoryServer.create();
  process.env.MONGODB_URI = mongo.getUri();
  process.env.MONGODB_DB = 'teste-energia';
  process.env.ENERGIA_ATIVA = '1';
  const { mods, licoes } = conteudo();
  await sincronizar(mods, licoes);
});
afterEach(() => { process.env.ENERGIA_ATIVA = '1'; vi.restoreAllMocks(); });
afterAll(async () => { delete process.env.ENERGIA_ATIVA; await closeDb(); await mongo?.stop(); });

describe('GAM-001 energia no servidor', () => {
  it('aluno novo tem 25; aula nova cobra 1 e reabrir a mesma aula no mesmo dia não cobra de novo', async () => {
    const u = await novoUsuario();
    expect(await energia(u)).toBe(25);
    await iniciarExecucao(await criarCtx(u, em(0)), 'licao', 'mat-1-01-01');
    expect(await energia(u)).toBe(24);
    await iniciarExecucao(await criarCtx(u, em(1)), 'licao', 'mat-1-01-01');
    expect(await energia(u, 1)).toBe(24);
  });

  it('refazer aula concluída não custa; avaliação do módulo (chefão) custa 3', async () => {
    const u = await novoUsuario();
    await fazerLicao(u, 'mat-1-01-01');
    await fazerLicao(u, 'mat-1-01-02');
    expect(await energia(u)).toBe(23);
    await iniciarExecucao(await criarCtx(u, em(2)), 'licao', 'mat-1-01-01');
    expect(await energia(u, 2)).toBe(23);
    await iniciarExecucao(await criarCtx(u, em(3)), 'chefao', 'mat-1-01');
    expect(await energia(u, 3)).toBe(20);
  });

  it('sem energia: aula nova é recusada com a próxima recarga e nada é gravado; revisão e prática seguem livres', async () => {
    const u = await novoUsuario();
    await zerar(u, 0);
    const x = await criarCtx(u, em(5));
    const erro = await iniciarExecucao(x, 'licao', 'mat-1-01-01').catch(e => e);
    expect(erro).toBeInstanceOf(ErroTrilha);
    expect(erro.codigo).toBe('ENERGIA_INSUFICIENTE');
    expect(erro.status).toBe(409);
    expect(erro.detalhes).toMatchObject({ energia: 0, custo: 1, proximaRecarga: em(20).toISOString() });
    const { progresso, energia: livro } = await tcols();
    expect(await progresso.countDocuments({ userId: u._id })).toBe(0);
    expect(await livro.countDocuments({ userId: u._id })).toBe(0);
    await expect(iniciarExecucao(x, 'treino', 'mod:mat-1-01', { qtd: 3 })).resolves.toBeTruthy();
  });

  it('energia 0 às 10:00 → 3 às 11:00, e então a aula nova passa', async () => {
    const u = await novoUsuario();
    await zerar(u, 0);
    expect(await energia(u, 60)).toBe(3);
    await iniciarExecucao(await criarCtx(u, em(60)), 'licao', 'mat-1-01-01');
    expect(await energia(u, 60)).toBe(2);
  });

  it('bater a meta diária enche a energia para 25 (BR-GAM-004)', async () => {
    const u = await novoUsuario();
    await zerar(u, 0);
    const x = await criarCtx(u, em(1));
    await concederXP(x, { quantia: x.prefs.metaDiaria, motivo: 'teste', fonteTipo: 'teste', fonteId: 'meta' }, novidades());
    expect(await energia(u, 1)).toBe(25);
  });

  it('falha do sistema depois da cobrança estorna a energia (BR-GAM-022)', async () => {
    const u = await novoUsuario();
    const original = Collection.prototype.insertOne;
    vi.spyOn(Collection.prototype, 'insertOne').mockImplementation(function (this: Collection, ...a: Parameters<Collection['insertOne']>) {
      if (this.collectionName === 'trilha_execucoes') return Promise.reject(new Error('banco caiu'));
      return original.apply(this, a);
    } as never);
    await expect(iniciarExecucao(await criarCtx(u, em(0)), 'licao', 'mat-1-01-01')).rejects.toThrow('banco caiu');
    vi.restoreAllMocks();
    expect(await energia(u)).toBe(25);
    // o estorno libera a chave: tentar de novo cobra normalmente
    await iniciarExecucao(await criarCtx(u, em(1)), 'licao', 'mat-1-01-01');
    expect(await energia(u, 1)).toBe(24);
  });

  it('gasto e estorno são idempotentes', async () => {
    const u = await novoUsuario();
    const x = await criarCtx(u, em(0));
    expect(await gastarEnergia(x, 3, 'teste', 'r1')).toBe(3);
    expect(await gastarEnergia(x, 3, 'teste', 'r1')).toBe(0);
    expect(await energia(u)).toBe(22);
    expect(await estornarEnergia(x, 'teste', 'r1')).toBe(3);
    expect(await estornarEnergia(x, 'teste', 'r1')).toBe(0);
    expect(await energia(u)).toBe(25);
  });

  it('gastos simultâneos não perdem atualização', async () => {
    const u = await novoUsuario();
    const x = await criarCtx(u, em(0));
    await Promise.all(Array.from({ length: 5 }, (_, i) => gastarEnergia(x, 1, 'teste', `p${i}`)));
    expect(await energia(u)).toBe(20);
  });

  it('flag ENERGIA_ATIVA desligada: nada é cobrado', async () => {
    process.env.ENERGIA_ATIVA = '';
    const u = await novoUsuario();
    await zerar(u, 0);
    await expect(iniciarExecucao(await criarCtx(u, em(0)), 'licao', 'mat-1-01-01')).resolves.toBeTruthy();
    expect(await (await tcols()).energia.countDocuments({ userId: u._id })).toBe(0);
  });
});
