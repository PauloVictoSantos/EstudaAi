import 'server-only';
// Ligas semanais (Estratégia de Pontuação, seção 6): 10 divisões, XP da semana, grupos de até 30 alunos da mesma
// divisão e faixa de nível. Os 7 primeiros sobem e os 5 últimos descem (proporcional em grupos menores: regras.ts).
// A semana vira na segunda-feira (dia de estudo do aluno): o XP semanal recomeça; XP total e nível não mudam.
// O resultado de uma semana é calculado na primeira vez que o aluno ganha XP depois dela (nada roda em segundo plano).
// Semana sem estudo não muda a divisão.
import { ObjectId } from 'mongodb';
import { duplicado, type LigaMembroDoc, type StatsDoc } from '@/lib/trilha/db';
import * as R from './regras';
import * as E from './economyConfig';
import { nivelPorXp } from './economia';
import type { Ctx, Novidades } from './motor';

/** Posição (1 = primeiro) e tamanho do grupo de um membro. */
async function posicaoNoGrupo(x: Ctx, m: LigaMembroDoc) {
  const todos = await x.c.ligaMembros.find({ grupo: m.grupo }, { projection: { userId: 1, xp: 1, entrouEm: 1 } }).toArray();
  todos.sort(R.ordemLiga);
  return { posicao: todos.findIndex(t => t.userId.equals(m.userId)) + 1, n: todos.length };
}

/** Fecha as semanas anteriores ainda sem resultado e devolve a divisão da semana atual. */
async function fecharSemanas(x: Ctx, st: StatsDoc, semana: string, nov: Novidades | null): Promise<number> {
  const abertas = await x.c.ligaMembros.find({ userId: x.user._id, semana: { $lt: semana }, resultado: null }).sort({ semana: 1 }).toArray();
  let divisao = st.divisao ?? 1;
  for (const m of abertas) {
    const { posicao, n } = await posicaoNoGrupo(x, m);
    const zona = R.zonaDaPosicao(posicao, n, m.divisao);
    const r = await x.c.ligaMembros.updateOne({ userId: x.user._id, semana: m.semana, resultado: null }, { $set: { resultado: zona } });
    if (r.modifiedCount) divisao = R.proximaDivisao(m.divisao, zona);
  }
  if (divisao !== (st.divisao ?? 1)) {
    await x.c.stats.updateOne({ _id: x.user._id }, { $set: { divisao } });
    if (nov) nov.liga = { de: st.divisao ?? 1, para: divisao, nome: R.nomeLiga(divisao), subiu: divisao > (st.divisao ?? 1) };
  }
  return divisao;
}

/** Entra num grupo da semana (o primeiro com vaga da mesma divisão e faixa de nível, ou um novo). */
async function entrarNaSemana(x: Ctx, st: StatsDoc, nov: Novidades | null): Promise<LigaMembroDoc> {
  const { c, user } = x;
  const semana = R.segundaDe(x.dia);
  const ja = await c.ligaMembros.findOne({ userId: user._id, semana });
  if (ja) return ja;
  const divisao = await fecharSemanas(x, st, semana, nov);
  const faixa = R.faixaDeNivel(nivelPorXp(st.xpTotal).nivel);
  const g = await c.ligaGrupos.findOneAndUpdate({ semana, divisao, faixa, n: { $lt: E.LIGA_TAMANHO_GRUPO } }, { $inc: { n: 1 } }, { sort: { criadoEm: 1 }, returnDocument: 'after' });
  let grupo = g?._id;
  if (!grupo) {
    grupo = `${semana}:${divisao}:${faixa}:${new ObjectId()}`;
    await c.ligaGrupos.insertOne({ _id: grupo, semana, divisao, faixa, n: 1, criadoEm: x.agora });
  }
  const doc: LigaMembroDoc = { userId: user._id, semana, divisao, faixa, grupo, xp: 0, entrouEm: x.agora, resultado: null };
  try { await c.ligaMembros.insertOne(doc); } catch (e) {
    if (!duplicado(e)) throw e;
    await c.ligaGrupos.updateOne({ _id: grupo }, { $inc: { n: -1 } }); // outra requisição entrou junto
    return (await c.ligaMembros.findOne({ userId: user._id, semana }))!;
  }
  return doc;
}

/** Soma o XP ganho ao XP da semana na liga (chamado por concederXP). */
export async function registrarXpLiga(x: Ctx, st: StatsDoc, quantia: number, nov: Novidades) {
  if (quantia <= 0) return;
  const m = await entrarNaSemana(x, st, nov);
  await x.c.ligaMembros.updateOne({ userId: x.user._id, semana: m.semana }, { $inc: { xp: quantia } });
}

/** Resumo da liga para a tela "Hoje". Sem XP na semana ainda: mostra a divisão e como entrar. */
export async function resumoLiga(x: Ctx, _nivel?: number) {
  const st = await x.c.stats.findOne({ _id: x.user._id });
  const semana = R.segundaDe(x.dia);
  const m = await x.c.ligaMembros.findOne({ userId: x.user._id, semana });
  const divisao = m?.divisao ?? st?.divisao ?? 1;
  const base = { divisao, nome: R.nomeLiga(divisao), total: E.LIGAS.length, semana, viraEm: R.somaDias(semana, 7) };
  if (!m) return { ...base, noGrupo: false as const, xp: 0, posicao: null, n: 0, zona: null, sobem: 0, descem: 0 };
  const { posicao, n } = await posicaoNoGrupo(x, m);
  const v = R.vagasDoGrupo(n, divisao);
  return { ...base, noGrupo: true as const, xp: m.xp, posicao, n, zona: R.zonaDaPosicao(posicao, n, divisao), ...v };
}
export type ResumoLiga = Awaited<ReturnType<typeof resumoLiga>>;

/** Classificação completa do grupo da semana (para a página de ranking). */
export async function classificacaoDoGrupo(x: Ctx) {
  const m = await x.c.ligaMembros.findOne({ userId: x.user._id, semana: R.segundaDe(x.dia) });
  if (!m) return null;
  const todos = (await x.c.ligaMembros.find({ grupo: m.grupo }).toArray()).sort(R.ordemLiga);
  return { divisao: m.divisao, nome: R.nomeLiga(m.divisao), membros: todos.map((t, i) => ({ userId: t.userId, xp: t.xp, posicao: i + 1, zona: R.zonaDaPosicao(i + 1, todos.length, m.divisao), eu: t.userId.equals(x.user._id) })) };
}
