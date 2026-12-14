// Fluxo completo no servidor com MongoDB em memória: conteúdo → lição → erro → revisão → XP, coroas e sequência.
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { ObjectId } from 'mongodb';
import { closeDb, cols, type UserDoc } from '@/lib/db';
import { lerCurriculo, lerLicao, listarArquivosDeLicao } from './conteudo';
import { sincronizar } from './sync';
import { tcols } from './db';
import { gerar } from '@/lib/geradores';
import { concluir, estadoTrilha, iniciarExecucao, responder, revisaoPendente, type RespostaAluno } from './servidor';
import { criarCtx, estadoJogo, novidades, type Ctx } from '@/lib/gamificacao/motor';
import { importarExecucao, montarPacote } from './offline';
import { avaliar, ordemAlternativas, type RespostaAluno as Resp } from './publico';
import { randomUUID } from 'node:crypto';
import { emptyGame } from '@/lib/progress';

let mongo: MongoMemoryServer;
let user: UserDoc;
// terça, 24/11/2026, 12:00 em Manaus (16:00Z)
const dia = (n: number) => new Date(Date.UTC(2026, 10, 24 + n, 16));

beforeAll(async () => {
  mongo = await MongoMemoryServer.create();
  process.env.MONGODB_URI = mongo.getUri();
  process.env.MONGODB_DB = 'teste';
  const mods = await lerCurriculo();
  const licoes = await Promise.all((await listarArquivosDeLicao()).map(lerLicao));
  await sincronizar(mods, licoes);
  const { users } = await cols();
  user = { _id: new ObjectId(), email: 'teste@exemplo.com', passwordHash: 'x', createdAt: new Date(), exam: null, game: emptyGame(), prefs: { folga: 0 } };
  await users.insertOne(user);
});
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

// a trilha regular, sem o módulo opcional de base (mat-1-00), que fica sempre liberado e não trava nada
const trilhaMat = async (x: Parameters<typeof estadoTrilha>[0]) => (await estadoTrilha(x, 'mat')).filter(m => !/-00$/.test(m.id));

describe('fluxo da trilha', () => {
  it('lição 1 de Matemática: só ela está liberada', async () => {
    const x = await criarCtx(user, dia(0));
    const mods = await trilhaMat(x);
    expect(mods).toHaveLength(50); // 10 módulos × 5 anos
    expect(mods.map(m => m.ano)).toEqual([...mods.map(m => m.ano)].sort()); // do Ano 1 ao Ano 5
    expect(mods[10]).toMatchObject({ id: 'mat-2-01', liberado: false });
    const [l1, l2] = mods[0].licoes;
    expect(l1).toMatchObject({ id: 'mat-1-01-01', status: 'disponivel', atual: true });
    expect(l2.status).toBe('bloqueada');
    expect(mods[0].chefao.status).toBe('bloqueado');
    expect(mods[1].liberado).toBe(false);
    await expect(iniciarExecucao(x, 'licao', 'mat-1-01-02')).rejects.toThrow(/Conclua a lição anterior/);
  });

  it('acertando tudo de primeira: XP do degrau dividido nas etapas, 5 diamantes, nível, coroa e ofensiva', async () => {
    const x = await criarCtx(user, dia(0));
    const s = await iniciarExecucao(x, 'licao', 'mat-1-01-01');
    expect(s.itens).toHaveLength(18);
    expect(JSON.stringify(s.itens)).not.toMatch(/"correta"|"gabarito"|"respostas"/); // gabarito nunca vai ao navegador
    const etapas = async () => (await trilhaMat(x))[0].licoes[0].etapas;
    expect(await etapas()).toBe(1); // abriu a lição
    let xpEx = 0;
    const vistas: number[] = [];
    for (const it of s.itens) { xpEx += (await responder(x, s.execucaoId, it.slot, await resposta(x, s.execucaoId, it.slot, true), 0, novidades())).xp; vistas.push(await etapas()); }
    expect(vistas).toEqual([...Array(8).fill(1), ...Array(10).fill(2)]); // metade dos exercícios respondida = 2º segmento do anel
    expect(xpEx).toBe(0); // na lição o XP vem por etapa, no fim (economia.ts)
    const nov = novidades();
    const r = await concluir(x, s.execucaoId, nov);
    expect(r).toMatchObject({ concluida: true, acertos: 18, total: 18, coroas: { 'mat.nat.valor-posicional': 1 }, coroasLicao: { antes: 0, depois: 1, subiu: true } });
    // nível 1: degrau de 15 XP (sem bônus de perfeição), 5/5/5 nas etapas; 5 diamantes na 1ª conclusão
    expect(r).toMatchObject({ economia: { xp: 15, base: 15, descErros: 0, descAjuda: 0, diamantes: 5, vezesAntes: 0, xpGanho: 15, nivelInicio: 1 } });
    expect(((r as Record<string, unknown>).economia as { etapas: { xp: number }[] }).etapas.map(e => e.xp)).toEqual([5, 5, 5]);
    const nivel = (r as Record<string, unknown>).nivel as { antes: { nivel: number }; depois: { nivel: number } };
    expect(nivel.antes.nivel).toBe(1);
    expect(await tcols().then(c => c.cristais.countDocuments({ userId: user._id, motivo: 'nivel', quantia: { $gt: 0 } }))).toBe(0); // subir de nível não dá diamantes
    const jogo = await estadoJogo(x);
    expect(jogo.xpTotal).toBe(15 + nov.missoes.reduce((t, m) => t + m.xp, 0) + (await tcols().then(c => c.xp.find({ userId: user._id, motivo: 'missao' }).toArray())).filter(e => !nov.missoes.some(m => e.fonteId.startsWith(m.id))).reduce((t, e) => t + e.quantia, 0));
    expect(jogo.seq).toBe(1);
    expect(jogo.cristais).toBeGreaterThanOrEqual(10); // conquista "Primeiro passo"
    const mods = await trilhaMat(x);
    expect(mods[0].licoes[0]).toMatchObject({ status: 'concluida', coroas: 1, etapas: 3 }); // 3/3: concluída, anel completo
    expect(mods[0].licoes[1]).toMatchObject({ status: 'disponivel', atual: true, coroas: 0 });
    expect(mods[0].licoes[2].status).toBe('bloqueada');
    expect(typeof mods[0].licoes[0].icone).toBe('string');
  });

  it('concluir de novo não dá XP duas vezes', async () => {
    const x = await criarCtx(user, dia(0));
    const c = await tcols();
    const antes = (await c.stats.findOne({ _id: user._id }))!.xpTotal;
    const exec = (await c.execucoes.findOne({ userId: user._id, tipo: 'licao' }))!;
    await concluir(x, String(exec._id), novidades());
    expect((await c.stats.findOne({ _id: user._id }))!.xpTotal).toBe(antes);
    await expect(responder(x, String(exec._id), 0, { indice: 0 }, 0, novidades())).rejects.toThrow(/terminou/);
  });

  it('errou: mostra a resposta na hora, a questão volta na fila (rodada 2) e a nota conta só a 1ª resposta', async () => {
    const x = await criarCtx(user, dia(0));
    const s = await iniciarExecucao(x, 'licao', 'mat-1-01-02');
    expect(s.correcaoLocal.sementes.length).toBe(s.itens.length);
    expect(s.correcaoLocal.exercicios.length).toBeGreaterThan(0);
    const errada = await resposta(x, s.execucaoId, 0, false);
    const r1 = await responder(x, s.execucaoId, 0, errada, 0, novidades());
    expect(r1).toMatchObject({ correto: false, final: true, tentativa: 1 });
    expect(r1.certa).toBeTruthy();
    expect(r1.erroComum).toBeTruthy();
    // sem rodada nova, não aceita responder de novo
    await expect(responder(x, s.execucaoId, 0, errada, 0, novidades())).rejects.toThrow(/já respondeu/);
    // voltou no fim da fila: rodada 2
    const certa = await resposta(x, s.execucaoId, 0, true);
    const r2 = await responder(x, s.execucaoId, 0, certa, 0, novidades(), undefined, 2);
    expect(r2).toMatchObject({ correto: true, final: true });
    expect(r2.xp).toBe(0); // lição: XP só no fim, por etapa (a questão que voltou entra no fator de repetição)
    await expect(responder(x, s.execucaoId, 0, certa, 0, novidades(), undefined, 2)).rejects.toThrow(/repetição/);
    for (const it of s.itens.slice(1)) await responder(x, s.execucaoId, it.slot, await resposta(x, s.execucaoId, it.slot, true), 0, novidades());
    const fim = await concluir(x, s.execucaoId, novidades());
    expect(fim).toMatchObject({ concluida: true, acertos: 17, total: 18 });
    // 1 erro: round(15 × 0.85) = 13, dividido 5/4/4
    expect(fim).toMatchObject({ economia: { xp: 13, descErros: -2, etapas: [{ erros: 1, voltaram: 1, xp: 5 }, { xp: 4 }, { xp: 4 }] } });
    const c = await tcols();
    expect(await c.revisao.findOne({ userId: user._id, tipo: 'exercicio', itemId: 'mat-1-01-02-e1' })).toMatchObject({ vence: '2026-11-25', sequencia: 0 });
  });

  it('dia seguinte: revisão zerada rende XP mas a ofensiva só conta dias com lição concluída', async () => {
    const x = await criarCtx(user, dia(1));
    expect(await revisaoPendente(x)).toBeGreaterThanOrEqual(1);
    const s = await iniciarExecucao(x, 'revisao', null);
    for (const it of s.itens) await responder(x, s.execucaoId, it.slot, await resposta(x, s.execucaoId, it.slot, true), 0, novidades());
    await concluir(x, s.execucaoId, novidades());
    const c = await tcols();
    expect(await c.xp.findOne({ userId: user._id, motivo: 'revisao_zerada', fonteId: '2026-11-25' })).toBeTruthy();
    const j = await estadoJogo(x);
    expect(j.seq).toBe(1); // o dia de hoje (só revisão) não soma, mas também não quebra
    expect(j.chama.estado).toBe('em_risco');
  });

  it('protetor cobre a falta; sem protetor, a sequência quebra', async () => {
    const c = await tcols();
    await c.stats.updateOne({ _id: user._id }, { $set: { protetores: 2 } });
    // 25/11 (só revisão) e 26/11 (qui) sem lição; 27/11 (sex) estuda: os 2 congelamentos cobrem as faltas
    const x = await criarCtx(user, dia(3));
    const s = await iniciarExecucao(x, 'licao', 'mat-1-01-03');
    for (const it of s.itens) await responder(x, s.execucaoId, it.slot, await resposta(x, s.execucaoId, it.slot, true), 0, novidades());
    await concluir(x, s.execucaoId, novidades());
    const j = await estadoJogo(x);
    expect(j.protetores).toBe(0);
    expect(j.seq).toBe(2);
    expect(j.chama.estado).toBe('garantida');
    expect(j.congelamento).toMatchObject({ dias: 0, usadoEm: '2026-11-26' });
    expect(await c.atividade.findOne({ userId: user._id, dia: '2026-11-26' })).toMatchObject({ tipo: 'protegido' });
    // sábado (28/11) ainda sem estudo: o dia não acabou, não quebra. No domingo, o sábado vazio (sem protetor) quebra.
    const sab = await estadoJogo(await criarCtx(user, dia(4)));
    expect(sab.seq).toBe(2);
    expect(sab.aviso).toMatch(/Conclua uma lição hoje/); // aviso antes de perder, sem congelamento guardado
    expect((await estadoJogo(await criarCtx(user, dia(5)))).seq).toBe(0);
    expect((await c.stats.findOne({ _id: user._id }))!.seqAntesQuebra).toBe(2); // guardada para a recuperação
  });

  it('prática livre: só exercícios de qualquer módulo, lição ou matéria, sem bloqueio', async () => {
    const x = await criarCtx(user, dia(7));
    const porLicao = await iniciarExecucao(x, 'treino', 'licao:prog-1-01-03', { qtd: 5 }); // lição ainda bloqueada na trilha
    expect(porLicao.itens).toHaveLength(5);
    expect(porLicao.itens.every(i => i.id.startsWith('prog-1-01-03'))).toBe(true);
    expect((await iniciarExecucao(x, 'treino', 'mod:por-1-01', { qtd: 20 })).itens).toHaveLength(20);
    expect((await iniciarExecucao(x, 'treino', 'mat:ing', { qtd: 10 })).itens.every(i => i.materia === 'ing')).toBe(true);
    expect((await iniciarExecucao(x, 'treino', 'hab:mat.nat.ordem-das-operacoes')).itens).toHaveLength(10);
    await expect(iniciarExecucao(x, 'treino', 'mod:mat-5-10')).rejects.toThrow(/Ainda não há exercícios/);
  });

  it('offline: pacote, estudo sem internet e sincronização idempotente', async () => {
    const x = await criarCtx(user, dia(8));
    const p = await montarPacote(x);
    const l = p.licoes.find(k => k.licao.id === 'por-1-01-01')!;
    expect(l).toBeTruthy();
    expect(l.exercicios.some(e => e.tipo === 'dissertativa')).toBe(false); // precisa de IA: fica de fora
    expect(p.palavras.novas.length).toBeGreaterThan(0);
    // "no aparelho": responde certo usando a mesma correção do navegador
    const itens = l.exercicios.map((e, i) => ({ k: 'ex' as const, exercicioId: e._id, seedBase: 1000 + i }));
    const respostas = l.exercicios.map((e, slot) => {
      const certa: Resp = e.tipo === 'escolha' ? { indice: ordemAlternativas(e)?.indexOf(e.gabarito.correta!) ?? e.gabarito.correta! } : e.tipo === 'lacuna' ? { valor: e.gabarito.respostas![0] } : e.tipo === 'ordenar' ? { ordem: e.gabarito.blocos! } : e.tipo === 'pares' ? { pares: e.gabarito.pares!.map(p => p[1]) } : { valor: String(e.gabarito.resposta) };
      expect(avaliar(e, itens[slot].seedBase, certa)?.correto).toBe(true);
      return { slot, resposta: certa, dicas: 0, em: dia(8).getTime() + slot * 6e4 };
    });
    const run = { clienteId: randomUUID(), tipo: 'licao' as const, ref: 'por-1-01-01', iniciadaEm: dia(8).getTime(), itens, respostas, concluida: true };
    // sincroniza dois dias depois: o XP vale para o dia em que estudou
    const r = await importarExecucao(user, run, novidades());
    expect(r).toMatchObject({ status: 'importada', aceitas: itens.length, resultado: { concluida: true } });
    const c = await tcols();
    expect(await c.xp.countDocuments({ userId: user._id, motivo: 'licao_etapa', dia: '2026-12-02' })).toBe(3); // 3 etapas, no dia do estudo
    const xpAntes = (await c.stats.findOne({ _id: user._id }))!.xpTotal;
    // limite, alternância entre matérias e exclusão do que o aparelho já tem/concluiu
    const quatro = await montarPacote(x, { limite: 4, materias: ['mat', 'prog'] });
    expect(quatro.licoes.map(k => k.licao.materia)).toEqual(['mat', 'prog', 'mat', 'prog']);
    const sem = await montarPacote(x, { limite: 2, materias: ['por'], excluir: ['por-1-01-02'] });
    expect(sem.licoes.map(k => k.licao.id)).not.toContain('por-1-01-02');
    expect(sem.licoes).toHaveLength(2);
    expect((await montarPacote(x, { limite: 99 })).licoes.length).toBeLessThanOrEqual(20);
    expect(await importarExecucao(user, run, novidades())).toMatchObject({ status: 'ja_importada' });
    expect((await c.stats.findOne({ _id: user._id }))!.xpTotal).toBe(xpAntes);
  });

  it('chefão só libera com o módulo inteiro concluído', async () => {
    const x = await criarCtx(user, dia(7));
    await expect(iniciarExecucao(x, 'chefao', 'mat-1-01')).rejects.toThrow(/lições do módulo estão concluídas/);
  });

  it('refazer a lição: continua concluída (3/3); aprovado sobe o nível interno até 5', async () => {
    const x = await criarCtx(user, dia(7));
    const passar = async (certo: boolean) => {
      const s = await iniciarExecucao(x, 'licao', 'mat-1-01-01');
      for (const it of s.itens) await responder(x, s.execucaoId, it.slot, await resposta(x, s.execucaoId, it.slot, certo), 0, novidades());
      return concluir(x, s.execucaoId, novidades()) as Promise<Record<string, unknown>>;
    };
    const coroas = async () => (await trilhaMat(x))[0].licoes[0];
    expect((await passar(false)).coroasLicao).toBeUndefined();
    expect(await coroas()).toMatchObject({ status: 'concluida', coroas: 1, etapas: 3 }); // reprovar de novo não desfaz a conclusão
    const xps: number[] = [];
    for (const n of [2, 3, 4, 5]) { const r = await passar(true); expect(r.coroasLicao).toMatchObject({ depois: n, subiu: true }); xps.push((r.economia as { xp: number }).xp); }
    // anti-farm: max(1, round(degrau × 0.5^r)), r = 1…4; aqui o aluno já está no nível 5+ (degrau 12)
    expect(xps).toEqual([6, 3, 2, 1]);
    expect(await passar(true)).toMatchObject({ coroasLicao: { antes: 5, depois: 5, subiu: false } });
    expect(await coroas()).toMatchObject({ status: 'dominada', coroas: 5, etapas: 3 });
  });

  it('concluir sem responder as questões não conclui nem rende XP', async () => {
    const x = await criarCtx(user, dia(7));
    const c = await tcols();
    const antes = (await c.stats.findOne({ _id: user._id }))!.xpTotal;
    const s = await iniciarExecucao(x, 'licao', 'mat-1-01-01');
    const r = await concluir(x, s.execucaoId, novidades()) as Record<string, unknown>;
    expect(r.concluida).toBe(false);
    expect(r.economia).toBeUndefined();
    expect((await c.stats.findOne({ _id: user._id }))!.xpTotal).toBe(antes);
  });

  it('migração: progresso salvo na escala de 5 etapas vira 0–3 e lições concluídas continuam concluídas', async () => {
    const x = await criarCtx(user, dia(7));
    const c = await tcols();
    const base = { userId: user._id, moduloId: 'mat-1-01', materia: 'mat' as const, precisao: null, melhor: null, iniciadaEm: new Date(), concluidaEm: null, diaConclusao: null };
    await c.progresso.deleteMany({ userId: user._id, licaoId: { $in: ['mat-1-01-03', 'mat-1-01-04'] } });
    await c.progresso.insertOne({ ...base, licaoId: 'mat-1-01-03', status: 'concluida' }); // concluída antes das etapas existirem
    await c.progresso.insertOne({ ...base, licaoId: 'mat-1-01-04', status: 'em_andamento', etapas: 4 }); // 4 de 5
    let l = (await trilhaMat(x))[0].licoes;
    expect(l[2]).toMatchObject({ status: 'concluida', etapas: 3 });
    expect(l[3]).toMatchObject({ status: 'disponivel', etapas: 2 }); // floor(4 × 3/5) = 2
    // abrir a lição (etapa 1) converte o valor salvo e não faz o anel voltar
    await iniciarExecucao(x, 'licao', 'mat-1-01-04');
    expect(await c.progresso.findOne({ userId: user._id, licaoId: 'mat-1-01-04' })).toMatchObject({ etapas: 2, etapasEscala: 3 });
    l = (await trilhaMat(x))[0].licoes;
    expect(l[3].etapas).toBe(2);
    // a seguinte continua bloqueada e não abre pela API
    expect(l[4].status).toBe('bloqueada');
    await expect(iniciarExecucao(x, 'licao', 'mat-1-01-05')).rejects.toThrow(/Conclua a lição anterior/);
  });
});
