// SEC-002 §10: a exportação traz TODAS as coleções com dados do titular (varre o banco), sem segredos nem dados de terceiros.
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { Binary, ObjectId } from 'mongodb';
import { closeDb, cols, db, type UserDoc } from '@/lib/db';
import { emptyGame } from '@/lib/progress';
import { ExercicioArquivo, FrontmatterLicao, normalizarExercicio, type LicaoCarregada, type ModuloCarregado } from '@/lib/trilha/conteudo';
import { blocosDaLicao } from '@/lib/trilha/explicacao';
import { sincronizar } from '@/lib/trilha/sync';
import { concluir, iniciarExecucao, responder } from '@/lib/trilha/servidor';
import { criarCtx, novidades } from '@/lib/gamificacao/motor';
import { exportarDados } from './exportar';

let mongo: MongoMemoryServer;
const T0 = Date.UTC(2026, 11, 8, 14); // 10:00 em Manaus
const em = (min: number) => new Date(T0 + min * 60e3);

// 1 módulo de Matemática com 2 lições de 3 questões
function conteudo(): { mods: ModuloCarregado[]; licoes: LicaoCarregada[] } {
  const mid = 'mat-1-01', hab = 'mat.teste.lgpd';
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
async function fazerLicao(u: UserDoc, id: string, min = 0) {
  const x = await criarCtx(u, em(min));
  const s = await iniciarExecucao(x, 'licao', id);
  for (const it of s.itens) await responder(x, s.execucaoId, it.slot, { indice: it.alternativas!.indexOf('certa') }, 0, novidades());
  await concluir(x, s.execucaoId, novidades());
}

beforeAll(async () => {
  mongo = await MongoMemoryServer.create();
  process.env.MONGODB_URI = mongo.getUri();
  process.env.MONGODB_DB = 'teste-lgpd';
  const { mods, licoes } = conteudo();
  await sincronizar(mods, licoes);
});
afterAll(async () => { await closeDb(); await mongo?.stop(); });

describe('SEC-002 exportação de dados', () => {
  it('inclui toda coleção que tem dado do titular; tira senha, tokens e quem o segue', async () => {
    const u = await novoUsuario(), outro = await novoUsuario();
    await fazerLicao(u, 'mat-1-01-01');
    await fazerLicao(outro, 'mat-1-01-01');
    const d = await db();
    await d.collection('seguindo').insertMany([
      { _id: new ObjectId(), seguidorId: u._id, seguidoId: outro._id, em: new Date() },   // u segue outro: dado de u
      { _id: new ObjectId(), seguidorId: outro._id, seguidoId: u._id, em: new Date() },   // outro segue u: dado de outro
    ]);
    await d.collection('resets').insertOne({ _id: new ObjectId(), userId: u._id, hash: 'segredo-reset', expiresAt: new Date(), usedAt: null, createdAt: new Date() });
    await d.collection('push_inscricoes').insertOne({ _id: new ObjectId(), userId: u._id, endpoint: 'https://push.exemplo/1', keys: { p256dh: 'chave-secreta', auth: 'auth-secreta' } });
    await d.collection('avatares').insertOne({ _id: u._id, mime: 'image/webp', data: new Binary(Buffer.from('foto')), em: new Date() });
    await d.collection('essays').insertOne({ _id: new ObjectId(), userId: u._id, themeTitle: 'Tema', text: 'Minha redação', total: 800 });

    const exp = await exportarDados(d, u._id);
    const texto = JSON.stringify(exp);

    // varre o banco: toda coleção com algum documento do titular está na exportação (menos as só de segredo)
    for (const { name } of await d.listCollections({}, { nameOnly: true }).toArray()) {
      if (name === 'resets') continue;
      const tem = await d.collection(name).findOne({ $or: [{ userId: u._id }, { _id: u._id }, { seguidorId: u._id }] });
      if (tem) expect(Object.keys(exp.colecoes), `coleção ${name}`).toContain(name);
    }
    for (const c of ['users', 'user_stats', 'licao_progresso', 'submissoes', 'xp_eventos', 'essays', 'avatares', 'seguindo', 'push_inscricoes']) expect(exp.colecoes[c], c).toBeDefined();

    // sem segredos
    expect(texto).not.toContain('passwordHash');
    expect(texto).not.toContain('segredo-reset');
    expect(texto).not.toContain('chave-secreta');
    expect(texto).not.toContain('auth-secreta');
    expect(exp.colecoes.resets).toBeUndefined();
    // nada de outro aluno além de quem u segue; quem segue u é só contagem
    expect(exp.colecoes.seguindo).toHaveLength(1);
    expect(exp.resumos.seguidores).toBe(1);
    expect((exp.colecoes.submissoes as { userId: string }[]).every(s => s.userId === u._id.toHexString())).toBe(true);
    expect((exp.colecoes.users as { email: string }[])[0].email).toBe(u.email);
    expect(texto).not.toContain(outro.email);
  });
});
