// Fase 3 no servidor de verdade (MongoDB em memória): correção semântica com cache e sem IA,
// treino adaptativo pela dificuldade e treino personalizado dos pontos fracos.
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
import { iniciarExecucao, responder, type CorretorIA } from './servidor';

const ID = 'mat-1-00-01', H = 'mat.nat.valor-posicional';
// 18 lacunas: dificuldade = etapa (1, 2, 3); a e1 é semântica
const EXERCICIOS = Array.from({ length: 18 }, (_, i) => ({
  id: `${ID}-e${i + 1}`, etapa: Math.floor(i / 6) + 1, dificuldade: Math.floor(i / 6) + 1, habilidade: H, explicacao: 'Porque sim.', dicas: ['d1', 'd2'],
  tipo: 'lacuna', enunciado: i === 0 ? 'O que o 3 representa em 345? ___' : `${i} + 1 = ___`, respostas: i === 0 ? ['três centenas', '300'] : [String(i + 1)], ...(i === 0 ? { semantica: true } : {}),
}));

let mongo: MongoMemoryServer;
let user: UserDoc;
const dia = new Date(Date.UTC(2026, 11, 14, 16));

/** IA de mentira: conta as chamadas e aceita respostas que falam de "centena". */
function iaFalsa() {
  const f = { chamadas: 0, corretor: (async (_ex, r) => { f.chamadas++; const ok = /centena/i.test(r.texto ?? ''); return { correto: ok, feedback: { correto: ok, motivo: ok ? 'Mesmo sentido.' : 'Não é o valor da casa.' } }; }) as CorretorIA };
  return f;
}

async function slotSemantico(execId: string) {
  const e = (await (await tcols()).execucoes.findOne({ _id: new ObjectId(execId) }))!;
  return e.itens.findIndex(i => i.k === 'ex' && i.exercicioId === `${ID}-e1`);
}

describe('Fase 3: recursos inteligentes no servidor', () => {
  beforeAll(async () => {
    mongo = await MongoMemoryServer.create();
    process.env.MONGODB_URI = mongo.getUri();
    process.env.MONGODB_DB = 'teste-fase3';
    const dir = await mkdtemp(path.join(os.tmpdir(), 'estudaai-fase3-'));
    await writeFile(path.join(dir, 'l01-f3.md'), `---\nid: ${ID}\ntitulo: Fase 3\nobjetivos: [Testar]\nhabilidades: [${H}]\nstatus: publicado\n---\n\n## Explicação\n\nTexto.\n\n## Resumo\n\n- a\n- b\n- c\n`);
    await writeFile(path.join(dir, 'l01-f3.exercicios.json'), JSON.stringify(EXERCICIOS));
    await sincronizar(await lerCurriculo(), [await lerLicao(path.join(dir, 'l01-f3.md'))]);
    const { users } = await cols();
    user = { _id: new ObjectId(), email: 'fase3@exemplo.com', passwordHash: 'x', createdAt: new Date(), exam: null, game: emptyGame(), prefs: { folga: 0 } };
    await users.insertOne(user);
  });
  afterAll(async () => { await closeDb(); await mongo?.stop(); });

  it('semântica: a exata não paga IA; a IA julga o resto; a mesma resposta vem do cache', async () => {
    const ia = iaFalsa();
    const x = await criarCtx(user, dia);
    const s1 = await iniciarExecucao(x, 'licao', ID);
    const slot1 = await slotSemantico(s1.execucaoId);
    expect(await responder(x, s1.execucaoId, slot1, { valor: '300' }, 0, novidades(), ia.corretor)).toMatchObject({ correto: true });
    expect(ia.chamadas).toBe(0);
    // repetição na mesma sessão, com outra redação: a IA decide e o veredito fica gravado
    const r = await responder(x, s1.execucaoId, slot1, { valor: 'Três Centenas inteiras' }, 0, novidades(), ia.corretor, 2);
    expect(r).toMatchObject({ correto: true, feedbackIA: { motivo: 'Mesmo sentido.' } });
    expect(ia.chamadas).toBe(1);
    // outra sessão: a mesma resposta (caixa e pontuação diferentes) não chama a IA de novo
    const s2 = await iniciarExecucao(x, 'licao', ID);
    const slot2 = await slotSemantico(s2.execucaoId);
    expect(await responder(x, s2.execucaoId, slot2, { valor: 'três centenas, inteiras!' }, 0, novidades(), ia.corretor)).toMatchObject({ correto: true });
    expect(ia.chamadas).toBe(1);
    // veredito negativo também vai para o cache
    expect(await responder(x, s2.execucaoId, slot2, { valor: 'trinta' }, 0, novidades(), ia.corretor, 2)).toMatchObject({ correto: false });
    const s3 = await iniciarExecucao(x, 'licao', ID);
    expect(await responder(x, s3.execucaoId, await slotSemantico(s3.execucaoId), { valor: 'Trinta' }, 0, novidades(), ia.corretor)).toMatchObject({ correto: false });
    expect(ia.chamadas).toBe(2);
    const gravadas = await (await tcols()).submissoes.find({ exercicioId: `${ID}-e1`, semantica: { $exists: true } }).toArray();
    expect(gravadas.map(g => [g.respostaNorm, g.semantica])).toEqual(expect.arrayContaining([['tres centenas inteiras', true], ['trinta', false]]));
  });

  it('semântica sem IA (sem chave, sem cota ou com falha): vale a correção exata, sem erro', async () => {
    const x = await criarCtx(user, dia);
    const s = await iniciarExecucao(x, 'licao', ID);
    const slot = await slotSemantico(s.execucaoId);
    const quebrada: CorretorIA = async () => { throw new Error('cota esgotada'); };
    expect(await responder(x, s.execucaoId, slot, { valor: 'o algarismo das centenas' }, 0, novidades(), quebrada)).toMatchObject({ correto: false, final: true });
    expect(await responder(x, s.execucaoId, slot, { valor: 'algo novo' }, 0, novidades(), undefined, 2)).toMatchObject({ correto: false });
    expect(await (await tcols()).submissoes.countDocuments({ respostaNorm: { $in: ['o algarismo das centenas', 'algo novo'] } })).toBe(0); // nada vai para o cache
  });

  it('treino adaptativo: quem acerta tudo recebe as mais difíceis; quem erra tudo, as mais fáceis', async () => {
    const c = await tcols();
    const dificuldades = async () => {
      const s = await iniciarExecucao(await criarCtx(user, dia), 'treino', H, { qtd: 6 });
      const exs = await c.exercicios.find({ _id: { $in: s.itens.map(i => i.id) } }).toArray();
      return s.itens.map(i => exs.find(e => e._id === i.id)!.dificuldade);
    };
    await c.dominio.updateOne({ userId: user._id, habilidade: H }, { $set: { ultimos: Array(10).fill(true), coroas: 0, atualizadoEm: dia } }, { upsert: true });
    expect(await dificuldades()).toEqual([3, 3, 3, 3, 3, 3]);
    await c.dominio.updateOne({ userId: user._id, habilidade: H }, { $set: { ultimos: Array(10).fill(false) } });
    expect(await dificuldades()).toEqual([1, 1, 1, 1, 1, 1]);
  });

  it('treino dos pontos fracos: só as habilidades fracas; sem nenhuma, avisa', async () => {
    const c = await tcols();
    const x = await criarCtx(user, dia);
    await c.dominio.updateOne({ userId: user._id, habilidade: H }, { $set: { ultimos: Array(10).fill(false) } }); // fraca
    const s = await iniciarExecucao(x, 'treino', 'fracos', { qtd: 5 });
    expect(s.itens).toHaveLength(5);
    const exs = await c.exercicios.find({ _id: { $in: s.itens.map(i => i.id) } }).toArray();
    expect(new Set(exs.map(e => e.habilidade))).toEqual(new Set([H]));
    expect((await iniciarExecucao(x, 'treino', 'fracos:ing').catch(e => e)).codigo).toBe('VAZIO'); // filtro por matéria
    await c.dominio.updateOne({ userId: user._id, habilidade: H }, { $set: { ultimos: Array(10).fill(true) } });
    expect((await iniciarExecucao(x, 'treino', 'fracos').catch(e => e)).codigo).toBe('VAZIO');
  });
});
