// Fase 4: as 9 trilhas no servidor (MongoDB em memória), com conteúdo sintético mínimo:
// desbloqueio entre lições e entre módulos em TODAS as trilhas, progresso independente por trilha,
// migração do Inglês antigo e o resumo usado pelo seletor de matéria.
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { ObjectId } from 'mongodb';
import { closeDb, cols, type UserDoc } from '@/lib/db';
import { emptyGame } from '@/lib/progress';
import { criarCtx, novidades } from '@/lib/gamificacao/motor';
import { ExercicioArquivo, FrontmatterLicao, normalizarExercicio, type LicaoCarregada, type ModuloCarregado } from './conteudo';
import { blocosDaLicao } from './explicacao';
import { sincronizar } from './sync';
import { tcols } from './db';
import { concluir, estadoTrilha, iniciarExecucao, responder } from './servidor';
import { MATERIA_IDS, areaDe, type Materia } from './materias';
import { resumirTrilhas } from './resumoTrilhas';

let mongo: MongoMemoryServer;
let user: UserDoc;
const agora = new Date(Date.UTC(2026, 11, 1, 16));

// 2 módulos × 2 lições por trilha; cada lição com 3 questões (uma por etapa)
function conteudo(): { mods: ModuloCarregado[]; licoes: LicaoCarregada[] } {
  const mods: ModuloCarregado[] = [], licoes: LicaoCarregada[] = [];
  for (const t of MATERIA_IDS) for (const pos of [1, 2]) {
    const mid = `${t}-1-0${pos}`, hab = `${t}.teste.m${pos}`;
    mods.push({ id: mid, titulo: `Módulo ${pos} de ${t}`, habilidades: { [hab]: 'Habilidade de teste' }, licoes: ['Lição A', 'Lição B'], materia: t, ano: 1, posicao: pos });
    for (const l of [1, 2]) {
      const id = `${mid}-0${l}`;
      const exercicios = [1, 2, 3].map(k => normalizarExercicio(ExercicioArquivo.parse({
        id: `${id}-e${k}`, etapa: k, tipo: 'escolha', dificuldade: k, habilidade: hab, enunciado: `Pergunta ${k} de ${id}`,
        alternativas: ['certa', 'errada'], correta: 0, dicas: ['dica 1', 'dica 2'], explicacao: 'porque sim',
      })));
      const corpo = '## Explicação\n\n### A\n\nTexto.\n\n## Resumo\n\n- a\n- b\n- c\n';
      licoes.push({
        arquivo: `${id}.md`, fm: FrontmatterLicao.parse({ id, titulo: l === 1 ? 'Lição A' : 'Lição B', objetivos: ['aprender'], habilidades: [hab], status: 'publicado', minutos: 12 }) as LicaoCarregada['fm'],
        porQueImporta: '', explicacao: '### A\n\nTexto.', exemplo: '', resumo: ['a', 'b', 'c'], blocos: blocosDaLicao(corpo, ['aprender']), exercicios, hash: `h-${id}`, palavras: 1,
      });
    }
  }
  return { mods, licoes };
}

beforeAll(async () => {
  mongo = await MongoMemoryServer.create();
  process.env.MONGODB_URI = mongo.getUri();
  process.env.MONGODB_DB = 'teste-trilhas';
  const { mods, licoes } = conteudo();
  await sincronizar(mods, licoes);
  const { users } = await cols();
  user = { _id: new ObjectId(), email: 'trilhas@exemplo.com', passwordHash: 'x', createdAt: new Date(), exam: null, game: emptyGame(), prefs: { folga: 0 } };
  await users.insertOne(user);
});
afterAll(async () => { await closeDb(); await mongo?.stop(); });

/** Faz a lição inteira acertando tudo e conclui. */
async function fazerLicao(id: string) {
  const x = await criarCtx(user, agora);
  const s = await iniciarExecucao(x, 'licao', id);
  for (const it of s.itens) await responder(x, s.execucaoId, it.slot, { indice: it.alternativas!.indexOf('certa') }, 0, novidades());
  return concluir(x, s.execucaoId, novidades());
}

describe('desbloqueio nas 9 trilhas', () => {
  it('em toda trilha só a 1ª lição começa liberada, e o 2º módulo começa fechado', async () => {
    const x = await criarCtx(user, agora);
    for (const t of MATERIA_IDS) {
      const mods = await estadoTrilha(x, t);
      expect(mods.map(m => m.id)).toEqual([`${t}-1-01`, `${t}-1-02`]);
      expect(mods[0].licoes.map(l => l.status)).toEqual(['disponivel', 'bloqueada']);
      expect(mods[0].licoes[0].atual).toBe(true);
      expect(mods[1].liberado).toBe(false);
      await expect(iniciarExecucao(x, 'licao', `${t}-1-01-02`)).rejects.toThrow(/Conclua a lição anterior/);
      await expect(iniciarExecucao(x, 'licao', `${t}-1-02-01`)).rejects.toThrow();
    }
  });

  it('concluir a lição 1 libera a 2 da mesma trilha e não mexe nas outras trilhas', async () => {
    for (const t of ['esp', 'bio', 'qui'] as Materia[]) {
      const r = await fazerLicao(`${t}-1-01-01`);
      expect(r).toMatchObject({ tipo: 'licao' });
      expect(r.xp).toBeGreaterThan(0);
      const x = await criarCtx(user, agora);
      const [m1] = await estadoTrilha(x, t);
      expect(m1.licoes.map(l => l.status)).toEqual(['concluida', 'disponivel']);
      expect(m1.licoes[0].etapas).toBe(3); // as 3 etapas do anel cheias
    }
    // trilhas não tocadas continuam no começo (progresso independente)
    const x = await criarCtx(user, agora);
    for (const t of ['ing', 'fra', 'fis', 'mat'] as Materia[]) {
      const [m1] = await estadoTrilha(x, t);
      expect(m1.licoes.map(l => l.status)).toEqual(['disponivel', 'bloqueada']);
    }
  });

  it('o 2º módulo só abre com o chefão do 1º vencido (≥ 1 estrela)', async () => {
    await fazerLicao('esp-1-01-02');
    let x = await criarCtx(user, agora);
    let mods = await estadoTrilha(x, 'esp');
    expect(mods[0].chefao.status).toBe('disponivel');
    expect(mods[1].liberado).toBe(false);
    const c = await tcols();
    await c.chefoes.insertOne({ _id: new ObjectId(), userId: user._id, moduloId: 'esp-1-01', execucaoId: new ObjectId(), acertos: 12, total: 15, estrelas: 1, dia: x.dia, iniciadaEm: agora, terminadaEm: agora });
    x = await criarCtx(user, agora);
    mods = await estadoTrilha(x, 'esp');
    expect(mods[1].liberado).toBe(true);
    expect(mods[1].licoes[0]).toMatchObject({ status: 'disponivel', atual: true });
    // a estrela do chefão de Espanhol não abre o módulo 2 de Francês
    expect((await estadoTrilha(x, 'fra'))[1].liberado).toBe(false);
  });
});

describe('Inglês antigo → Inglês dentro de Linguagens', () => {
  it('progresso salvo no formato antigo (materia "ing", sem coroas) continua valendo, sem migração de dados', async () => {
    const c = await tcols();
    await c.progresso.insertOne({ userId: user._id, licaoId: 'ing-1-01-01', moduloId: 'ing-1-01', materia: 'ing', status: 'concluida', precisao: 0.9, melhor: 0.9, iniciadaEm: agora, concluidaEm: agora, diaConclusao: '2026-11-20' });
    const x = await criarCtx(user, agora);
    const [m1] = await estadoTrilha(x, 'ing');
    expect(m1.licoes[0]).toMatchObject({ status: 'concluida', coroas: 1, etapas: 3 });
    expect(m1.licoes[1].status).toBe('disponivel');
    expect(areaDe('ing').id).toBe('ling');
  });
});

describe('resumo do seletor de matéria', () => {
  it('cada trilha tem o seu progresso', async () => {
    const c = await tcols();
    const [mods, licoes, prog] = await Promise.all([
      c.modulos.find({}).toArray(), c.licoes.find({ status: 'publicado' }).toArray(), c.progresso.find({ userId: user._id }).toArray(),
    ]);
    const r = resumirTrilhas(mods, licoes, prog);
    expect(r.esp).toMatchObject({ licoes: 4, concluidas: 2, etapas: 6 });
    expect(r.bio).toMatchObject({ concluidas: 1, etapas: 3 });
    expect(r.ing).toMatchObject({ concluidas: 1 });
    expect(r.fra).toMatchObject({ concluidas: 0, etapas: 0, pct: 0 });
    expect(r.esp.pct).toBeCloseTo(6 / 12);
  });
});
