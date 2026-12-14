// GAM-002 no servidor (MongoDB em memória): tiers com XP, saltos, idempotência, perfil antigo retroativo e contador de acertos.
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { ObjectId } from 'mongodb';
import { closeDb, cols, type UserDoc } from '@/lib/db';
import { emptyGame } from '@/lib/progress';
import { ExercicioArquivo, FrontmatterLicao, normalizarExercicio, type LicaoCarregada, type ModuloCarregado } from '@/lib/trilha/conteudo';
import { blocosDaLicao } from '@/lib/trilha/explicacao';
import { sincronizar } from '@/lib/trilha/sync';
import { tcols } from '@/lib/trilha/db';
import { concluir, iniciarExecucao, responder } from '@/lib/trilha/servidor';
import { avaliarMedalhas, criarCtx, garantirStats, incrementar, novidades } from './motor';

let mongo: MongoMemoryServer;
const T0 = Date.UTC(2026, 11, 8, 14); // 10:00 em Manaus
const em = (min: number) => new Date(T0 + min * 60e3);

// 1 módulo de Matemática com 2 lições de 3 questões
function conteudo(): { mods: ModuloCarregado[]; licoes: LicaoCarregada[] } {
  const mid = 'mat-1-01', hab = 'mat.teste.medalhas';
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

const DIA = 864e5 / 60e3; // minutos num dia
const medalhaDe = async (u: UserDoc, id: string) => (await tcols()).medalhas.findOne({ userId: u._id, medalhaId: id });
const xpDe = async (u: UserDoc, fonte: string) => (await tcols()).xp.findOne({ userId: u._id, fonteTipo: 'medalha', fonteId: fonte });

beforeAll(async () => {
  mongo = await MongoMemoryServer.create();
  process.env.MONGODB_URI = mongo.getUri();
  process.env.MONGODB_DB = 'teste-medalhas';
  process.env.MEDALHAS_XP = '1';
  const { mods, licoes } = conteudo();
  await sincronizar(mods, licoes);
});
afterAll(async () => { delete process.env.MEDALHAS_XP; await closeDb(); await mongo?.stop(); });

describe('GAM-002 medalhas no servidor', () => {
  it('aluno novo: 1ª questão certa dá Mestre das Questões nível 1 ("Nova", +25 XP)', async () => {
    const u = await novoUsuario();
    await fazerLicao(u, 'mat-1-01-01');
    const m = await medalhaDe(u, 'questoes.mestre');
    expect(m?.tier).toBe(1);
    expect(m?.vistoTier).toBe(0);
    expect((await xpDe(u, 'questoes.mestre:1'))?.quantia).toBe(25);
    expect((await medalhaDe(u, 'aprendizagem.estudioso'))?.tier).toBe(1); // lição concluída
  });

  it('49 → 50 acertos: sobe 2 → 3, estado "evolving", evento único e XP do tier', async () => {
    const u = await novoUsuario();
    const x0 = await criarCtx(u, em(0)); await garantirStats(x0);
    await incrementar(x0, 'acertos', 49, 'set'); await avaliarMedalhas(x0, novidades());
    expect((await medalhaDe(u, 'questoes.mestre'))?.tier).toBe(2);
    await (await tcols()).medalhas.updateOne({ userId: u._id, medalhaId: 'questoes.mestre' }, { $set: { vistoTier: 2 } }); // aluno viu
    // outro dia, para o redutor diário de XP não interferir
    const x1 = await criarCtx(u, em(2 * DIA)), nov = novidades();
    await incrementar(x1, 'acertos', 50, 'set'); await avaliarMedalhas(x1, nov);
    expect(nov.medalhas).toEqual([expect.objectContaining({ id: 'questoes.mestre', de: 2, para: 3, estado: 'evolving', xp: 100 })]);
    expect((await medalhaDe(u, 'questoes.mestre'))?.tier).toBe(3);
    // avaliar de novo não duplica (BR-GAM-029)
    const nov2 = novidades(); await avaliarMedalhas(x1, nov2);
    expect(nov2.medalhas).toEqual([]);
    expect(await (await tcols()).medalhaEventos.countDocuments({ userId: u._id, medalhaId: 'questoes.mestre' })).toBe(3);
  });

  it('salto de vários tiers de uma vez concede o XP de cada tier (BR-GAM-026)', async () => {
    const u = await novoUsuario();
    const x = await criarCtx(u, em(0)), nov = novidades(); await garantirStats(x);
    await incrementar(x, 'conversas', 15, 'set'); await avaliarMedalhas(x, nov);
    expect(nov.medalhas[0]).toMatchObject({ id: 'idiomas.conversador', de: 0, para: 3, estado: 'new' });
    for (const t of [1, 2, 3]) expect(await xpDe(u, `idiomas.conversador:${t}`)).not.toBeNull();
  });

  it('nunca regride: contador menor não tira o tier (BR-GAM-027)', async () => {
    const u = await novoUsuario();
    const x = await criarCtx(u, em(0)); await garantirStats(x);
    await incrementar(x, 'palavrasEstudadas', 30, 'set'); await avaliarMedalhas(x, novidades());
    await incrementar(x, 'palavrasEstudadas', 0, 'set'); await avaliarMedalhas(x, novidades());
    expect((await medalhaDe(u, 'idiomas.vocabulario'))?.tier).toBe(2);
  });

  it('perfil de antes das medalhas: registra o que já tinha sem XP e já visto; depois volta ao normal', async () => {
    const u = await novoUsuario();
    const x = await criarCtx(u, em(0)); await garantirStats(x);
    await (await tcols()).stats.updateOne({ _id: u._id }, { $unset: { medalhasEm: '' }, $set: { 'contadores.licoes': 120 } });
    const nov = novidades(); await avaliarMedalhas(x, nov);
    const m = await medalhaDe(u, 'aprendizagem.estudioso');
    expect(m).toMatchObject({ tier: 4, vistoTier: 4 });
    expect(nov.medalhas).toEqual([]);
    expect(await xpDe(u, 'aprendizagem.estudioso:4')).toBeNull();
    expect((await (await tcols()).stats.findOne({ _id: u._id }))?.medalhasEm).toBeInstanceOf(Date);
    // próxima subida já paga XP e aparece como novidade
    const nov2 = novidades(), x2 = await criarCtx(u, em(DIA));
    await incrementar(x2, 'licoes', 250, 'set'); await avaliarMedalhas(x2, nov2);
    expect(nov2.medalhas[0]).toMatchObject({ id: 'aprendizagem.estudioso', de: 4, para: 5, estado: 'evolving' });
  });

  it('com MEDALHAS_XP desligada, o tier sobe e aparece como novidade, mas sem XP', async () => {
    process.env.MEDALHAS_XP = '0';
    try {
      const u = await novoUsuario();
      const x = await criarCtx(u, em(0)), nov = novidades(); await garantirStats(x);
      await incrementar(x, 'chefoes', 1, 'set'); await avaliarMedalhas(x, nov);
      expect(nov.medalhas[0]).toMatchObject({ id: 'desafios.avaliado', para: 1, estado: 'new', xp: 0 });
      expect(await xpDe(u, 'desafios.avaliado:1')).toBeNull();
    } finally { process.env.MEDALHAS_XP = '1'; }
  });

  it('medalhas "em breve" não são avaliadas', async () => {
    const u = await novoUsuario();
    const x = await criarCtx(u, em(0)); await garantirStats(x);
    await avaliarMedalhas(x, novidades());
    expect(await medalhaDe(u, 'idiomas.pronuncia')).toBeNull();
  });
});
