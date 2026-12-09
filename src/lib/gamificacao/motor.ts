import 'server-only';
// Motor de gamificação (seção 5.13): tudo calculado no servidor e idempotente.
// xp_eventos é o livro-razão; user_stats e atividade_diaria são caches recalculáveis.
import { ObjectId } from 'mongodb';
import type { UserDoc } from '@/lib/db';
import { duplicado, tcols, type AtividadeDoc, type StatsDoc, type TCols } from '@/lib/trilha/db';
import { lerPrefs, type Prefs } from '@/lib/trilha/prefs';
import type { Materia } from '@/lib/trilha/materias';
import { hashSeed, rng } from '@/lib/geradores/util';
import * as R from './regras';
import * as E from './economyConfig';
import { migrarProgresso, nivelDoProgresso, VERSAO_ECONOMIA } from './economia';
import { registrarXpLiga, resumoLiga } from './ligas';
import * as M from './medalhas';
import { CONQUISTAS, DESAFIOS_SEMANAIS, LOJA, MISSOES_DIARIAS, missao, type Contador, type Gatilho, type ItemLoja } from './catalogo';

export interface Ctx { user: UserDoc; prefs: Prefs; dia: string; agora: Date; c: TCols }
export async function criarCtx(user: UserDoc, agora = new Date()): Promise<Ctx> {
  const prefs = lerPrefs(user.prefs);
  return { user, prefs, dia: R.diaDeEstudo(agora, prefs.fuso, prefs.virada), agora, c: await tcols() };
}

/** O que mudou nesta requisição, para a interface mostrar (XP flutuante, conquista, subida de nível). */
export interface Novidades {
  xp: number; cristais: number; subiuNivel: number | null; marco: number | null; recuperada: boolean;
  /** Mudou de divisão na virada da semana (tela curta, pulável). */
  liga: { de: number; para: number; nome: string; subiu: boolean } | null;
  /** Concluiu o módulo inteiro: +100 diamantes uma única vez. */
  modulo: { id: string; titulo: string; diamantes: number } | null;
  conquistas: { id: string; nome: string; icone: string; cristais: number }[];
  /** Medalhas que subiram de tier nesta requisição (AchievementDelta, GAM-002 §10). */
  medalhas: { id: string; nome: string; de: number; para: number; estado: 'new' | 'evolving'; xp: number }[];
  missoes: { id: string; titulo: string; xp: number; cristais: number }[];
}
export const novidades = (): Novidades => ({ xp: 0, cristais: 0, subiuNivel: null, marco: null, recuperada: false, liga: null, modulo: null, conquistas: [], medalhas: [], missoes: [] });

// ---------- stats ----------
export async function garantirStats(x: Ctx): Promise<StatsDoc> {
  const { c, user } = x;
  const ja = await c.stats.findOne({ _id: user._id });
  if (ja) return ja.economia === VERSAO_ECONOMIA ? ja : migrarEconomia(x, ja);
  const legado = user.game?.xp ?? 0;
  const base: StatsDoc = {
    _id: user._id, xpTotal: 0, nivel: 1, seq: 0, seqMelhor: 0, seqAntesQuebra: null, ultimaRecuperacao: null,
    cristais: 0, protetores: 0, ultimoDiaAtivo: null, marcos: [], migradoLegado: true, atualizadoEm: x.agora, medalhasEm: x.agora, contadores: {},
    economia: VERSAO_ECONOMIA, xpAjusteNivel: 0,
    temporada: E.TEMPORADA_ATUAL, temporadaInicioEm: null, temporadaDia: null, divisao: 1, modulosBonusPagos: [],
  };
  try { await c.stats.insertOne(base); } catch (e) { if (!duplicado(e)) throw e; return (await c.stats.findOne({ _id: user._id }))!; }
  // Migra o XP e os dias do sistema anterior (modo ENEM) para o livro-razão.
  if (legado > 0) {
    await c.xp.insertOne({ userId: user._id, quantia: legado, motivo: 'legado', fonteTipo: 'legado', fonteId: 'v1', materia: null, dia: user.game.s.lastDay ?? x.dia, criadoEm: x.agora }).catch(e => { if (!duplicado(e)) throw e; });
    const nv = R.nivelDe(legado).nivel;
    await c.stats.updateOne({ _id: user._id }, { $set: { xpTotal: legado, nivel: nv, seqMelhor: user.game.s.streak ?? 0, 'contadores.nivel': nv } });
  }
  for (const [dia, tipo] of Object.entries(user.game?.days ?? {})) {
    await c.atividade.updateOne({ userId: user._id, dia }, { $setOnInsert: { ...atividadeVazia(), conta: tipo === 'study', tipo: tipo === 'study' ? 'normal' : 'protegido' } }, { upsert: true });
  }
  return (await c.stats.findOne({ _id: user._id }))!;
}

/**
 * Passa o progresso para a economia v3 uma vez por aluno: o nível passa a ser só o da curva para o XP guardado
 * (nenhuma migração eleva nível sem XP: economia.ts, migrarProgresso). XP e diamantes não mudam aqui.
 */
async function migrarEconomia(x: Ctx, st: StatsDoc): Promise<StatsDoc> {
  const m = migrarProgresso(st);
  const r = await x.c.stats.findOneAndUpdate({ _id: st._id, economia: { $ne: VERSAO_ECONOMIA } },
    { $set: { economia: VERSAO_ECONOMIA, xpAjusteNivel: 0, nivel: m.nivel, 'contadores.nivel': m.nivel } }, { returnDocument: 'after' });
  return r ?? (await x.c.stats.findOne({ _id: st._id }))!; // outra requisição migrou junto
}

/** Evento com data anterior ao início da temporada do aluno (ex.: sessão offline antiga sincronizada depois do reset). */
export const antesDaTemporada = (st: Pick<StatsDoc, 'temporadaInicioEm'> | null | undefined, quando: Date) => !!st?.temporadaInicioEm && quando < st.temporadaInicioEm;

const atividadeVazia = (): Omit<AtividadeDoc, 'userId' | 'dia'> => ({
  xp: 0, minutos: 0, licoes: 0, licoesPorMateria: {}, revisaoZerada: false, metaCumprida: false, conta: false, tipo: 'normal', primeiraAtividade: null, horaLocal: null,
});
const semXp = () => { const { xp: _x, ...r } = atividadeVazia(); return r; };

export async function incrementar(x: Ctx, contador: Contador, n = 1, modo: 'inc' | 'max' | 'set' = 'inc') {
  const k = `contadores.${contador}`;
  if (modo === 'inc') await x.c.stats.updateOne({ _id: x.user._id }, { $inc: { [k]: n } });
  else if (modo === 'max') await x.c.stats.updateOne({ _id: x.user._id }, { $max: { [k]: n } });
  else await x.c.stats.updateOne({ _id: x.user._id }, { $set: { [k]: n } });
}

// ---------- cristais ----------
export async function concederCristais(x: Ctx, quantia: number, motivo: string, fonteId: string, nov?: Novidades) {
  if (!quantia) return false;
  if (quantia > 0 && antesDaTemporada(await x.c.stats.findOne({ _id: x.user._id }, { projection: { temporadaInicioEm: 1 } }), x.agora)) return false;
  try { await x.c.cristais.insertOne({ userId: x.user._id, quantia, motivo, fonteId, criadoEm: x.agora }); } catch (e) { if (duplicado(e)) return false; throw e; }
  await x.c.stats.updateOne({ _id: x.user._id }, { $inc: { cristais: quantia } });
  if (nov && quantia > 0) nov.cristais += quantia;
  return true;
}

// ---------- energia / raio (GAM-001 §7) ----------
/** Feature flag (ADR-020): desligada, ninguém gasta energia e nada muda para o aluno. */
/** XP das medalhas (GAM-002 §4) atrás de flag: os tiers rendem 25–2500 XP e isso mexe no nível e no redutor diário (risco de inflação, ROADMAP §7). Desligada: medalhas sobem de tier normalmente, sem XP. */
export const xpMedalhasAtivo = () => ['1', 'true', 'sim'].includes((process.env.MEDALHAS_XP ?? '').toLowerCase());
export const energiaAtiva = () => ['1', 'true', 'sim'].includes((process.env.ENERGIA_ATIVA ?? '').toLowerCase());

export interface EnergiaPublica { valor: number; max: number; proximaRecarga: string | null; ativa: boolean }
export class SemEnergia extends Error {
  constructor(public tem: number, public custo: number, public proximaRecarga: Date | null) { super('Sem energia suficiente.'); }
}

/** Energia agora (cálculo preguiçoso, sem gravar). */
export async function lerEnergia(x: Ctx): Promise<EnergiaPublica> {
  const st = await x.c.stats.findOne({ _id: x.user._id }, { projection: { energia: 1, energiaEm: 1 } });
  const e = R.energiaAgora(st, x.agora);
  return { valor: e.valor, max: R.ENERGIA_MAX, proximaRecarga: e.proximaRecarga?.toISOString() ?? null, ativa: energiaAtiva() };
}

/**
 * Troca a energia gravada de forma otimista: lê, calcula e grava só se ninguém mexeu entre a leitura e a escrita.
 * `fn` devolve o estado novo ou null para não gravar.
 */
async function ajustarEnergia(x: Ctx, fn: (atual: R.EnergiaCalculada) => { energia: number; energiaEm: Date } | null) {
  await garantirStats(x);
  for (let i = 0; i < 8; i++) {
    const st = (await x.c.stats.findOne({ _id: x.user._id }, { projection: { energia: 1, energiaEm: 1 } }))!;
    const novo = fn(R.energiaAgora(st, x.agora));
    if (!novo) return false;
    const filtro = { _id: x.user._id, energia: st.energia ?? { $exists: false }, energiaEm: st.energiaEm ?? { $exists: false } };
    const r = await x.c.stats.updateOne(filtro as never, { $set: novo });
    if (r.matchedCount) return true;
  }
  throw new Error('Energia: muitas alterações ao mesmo tempo; tente de novo.');
}

/**
 * Gasta energia uma única vez por (motivo, refId) (BR-GAM-002). Já cobrado → não cobra de novo.
 * Sem saldo → SemEnergia (nada é gravado). Devolve quanto foi gasto agora.
 */
export async function gastarEnergia(x: Ctx, custo: number, motivo: string, refId: string): Promise<number> {
  if (custo <= 0 || !energiaAtiva()) return 0;
  const chave = { userId: x.user._id, motivo, refId, delta: { $lt: 0 } };
  if (await x.c.energia.findOne({ ...chave, estornadoEm: null })) return 0;
  // um estorno anterior libera a chave para cobrar de novo
  await x.c.energia.deleteMany({ ...chave, estornadoEm: { $ne: null } });
  try { await x.c.energia.insertOne({ userId: x.user._id, delta: -custo, motivo, refId, criadoEm: x.agora, estornadoEm: null }); }
  catch (e) { if (duplicado(e)) return 0; throw e; }
  let falta: R.EnergiaCalculada | null = null;
  try {
    await ajustarEnergia(x, atual => {
      if (atual.valor < custo) { falta = atual; return null; }
      return R.energiaDepoisDeGastar(atual, custo, x.agora);
    });
  } catch (e) { await x.c.energia.deleteOne({ userId: x.user._id, motivo, refId, delta: -custo }); throw e; }
  if (falta) {
    await x.c.energia.deleteOne({ userId: x.user._id, motivo, refId, delta: -custo });
    const f = falta as R.EnergiaCalculada;
    throw new SemEnergia(f.valor, custo, f.proximaRecarga);
  }
  return custo;
}

/** Devolve a energia de um gasto (BR-GAM-022: sessão que falhou por erro do sistema). Idempotente. */
export async function estornarEnergia(x: Ctx, motivo: string, refId: string): Promise<number> {
  const ev = await x.c.energia.findOneAndUpdate({ userId: x.user._id, motivo, refId, delta: { $lt: 0 }, estornadoEm: null }, { $set: { estornadoEm: x.agora } });
  if (!ev) return 0;
  await ajustarEnergia(x, atual => {
    const valor = Math.min(R.ENERGIA_MAX, atual.valor - ev.delta);
    return { energia: valor, energiaEm: valor >= R.ENERGIA_MAX ? x.agora : atual.em };
  });
  return -ev.delta;
}

/** Bateu a meta diária: energia cheia (BR-GAM-004). */
export async function encherEnergia(x: Ctx, motivo: string, refId: string) {
  if (!energiaAtiva()) return;
  let antes = R.ENERGIA_MAX;
  await ajustarEnergia(x, atual => { antes = atual.valor; return atual.valor >= R.ENERGIA_MAX ? null : { energia: R.ENERGIA_MAX, energiaEm: x.agora }; });
  if (antes < R.ENERGIA_MAX) await x.c.energia.insertOne({ userId: x.user._id, delta: R.ENERGIA_MAX - antes, motivo, refId, criadoEm: x.agora });
}

// ---------- XP ----------
export interface EventoXP { quantia: number; motivo: string; fonteTipo: string; fonteId: string; materia?: Materia | null }

/** Concede XP uma única vez por (motivo, fonteTipo, fonteId). Devolve o XP efetivo (0 se já contabilizado). */
export async function concederXP(x: Ctx, e: EventoXP, nov: Novidades): Promise<number> {
  const { c, user, dia, prefs } = x;
  if (antesDaTemporada(await garantirStats(x), x.agora)) return 0; // pontos de antes do reset não voltam
  const antes = await c.atividade.findOne({ userId: user._id, dia });
  const quantia = e.quantia > 0 ? Math.max(1, Math.round(e.quantia * R.fatorDiario(antes?.xp ?? 0, prefs.metaDiaria))) : 0;
  if (quantia <= 0) return 0;
  try {
    await c.xp.insertOne({ userId: user._id, quantia, motivo: e.motivo, fonteTipo: e.fonteTipo, fonteId: e.fonteId, materia: e.materia ?? null, dia, criadoEm: x.agora });
  } catch (err) { if (duplicado(err)) return 0; throw err; }
  nov.xp += quantia;

  const hora = R.horaLocal(x.agora, prefs.fuso);
  const at = (await c.atividade.findOneAndUpdate({ userId: user._id, dia },
    { $inc: { xp: quantia }, $setOnInsert: { ...semXp(), primeiraAtividade: x.agora, horaLocal: hora } }, { upsert: true, returnDocument: 'after' }))!;
  await horarios(x, at, hora, nov);
  if (!at.metaCumprida && at.xp >= prefs.metaDiaria) {
    // a ofensiva conta só dias com lição concluída (marcarDia); a meta rende diamantes e a missão semanal
    await c.atividade.updateOne({ userId: user._id, dia }, { $set: { metaCumprida: true } });
    await concederCristais(x, E.CRISTAIS_META_DIARIA, 'meta', dia, nov);
    await progredirMissao(x, 'semana_meta_5', 1, 'inc', nov);
    await encherEnergia(x, 'meta', dia);
  }

  const st = (await c.stats.findOneAndUpdate({ _id: user._id }, { $inc: { xpTotal: quantia }, $set: { ultimoDiaAtivo: dia, atualizadoEm: x.agora } }, { returnDocument: 'after' }))!;
  await registrarXpLiga(x, st, quantia, nov);
  const nv = nivelDoProgresso(st).nivel;
  if (nv > st.nivel) {
    await c.stats.updateOne({ _id: user._id }, { $set: { nivel: nv, 'contadores.nivel': nv } });
    for (let n = st.nivel + 1; n <= nv; n++) await concederCristais(x, E.DIAMANTES_SUBIDA_NIVEL, 'nivel', `${st.temporada ?? E.TEMPORADA_ATUAL}:nivel-${n}`, nov);
    for (const it of LOJA.filter(i => i.nivel && i.nivel <= nv)) await c.itens.updateOne({ userId: user._id, itemId: it.id }, { $setOnInsert: { em: x.agora, equipado: false } }, { upsert: true });
    nov.subiuNivel = nv;
    await avaliarConquistas(x, 'nivel', nov);
  }
  return quantia;
}

async function horarios(x: Ctx, at: AtividadeDoc & { antes7?: boolean; depois22?: boolean; antes8?: boolean }, hora: number, nov: Novidades) {
  const set: Record<string, boolean> = {};
  if (hora < 7 && !at.antes7) { set.antes7 = true; await incrementar(x, 'diasAntes7'); }
  if (hora >= 22 && !at.depois22) { set.depois22 = true; await incrementar(x, 'diasDepois22'); }
  if (hora < 8 && !at.antes8) { set.antes8 = true; await progredirMissao(x, 'antes_das_8', 1, 'max', nov); }
  if (Object.keys(set).length) { await x.c.atividade.updateOne({ userId: x.user._id, dia: x.dia }, { $set: set }); await avaliarConquistas(x, 'dia', nov); }
}

/** Marca o dia: lição concluída ou revisão zerada fazem o dia contar para a sequência. */
export async function marcarDia(x: Ctx, o: { licao?: Materia; revisaoZerada?: boolean; vocabulario?: boolean; ingles?: boolean; minutos?: number; diaRuim?: boolean }, nov: Novidades) {
  const { c, user, dia } = x;
  const inc: Record<string, number> = {}, set: Record<string, unknown> = {};
  if (o.licao) { inc.licoes = 1; inc[`licoesPorMateria.${o.licao}`] = 1; set.conta = true; }
  if (o.revisaoZerada) set.revisaoZerada = true; // a ofensiva conta só dias com lição concluída
  if (o.vocabulario) set.vocabularioFeito = true;
  if (o.ingles) set.inglesFeito = true;
  if (o.diaRuim) set.tipo = 'dia_ruim';
  if (o.minutos) inc.minutos = o.minutos;
  const antes = await c.atividade.findOneAndUpdate({ userId: user._id, dia },
    { ...(Object.keys(inc).length ? { $inc: inc } : {}), ...(Object.keys(set).length ? { $set: set } : {}), $setOnInsert: Object.fromEntries(Object.entries({ ...atividadeVazia(), primeiraAtividade: x.agora, horaLocal: R.horaLocal(x.agora, x.prefs.fuso) }).filter(([k]) => !(k in inc) && !(k in set) && !k.startsWith('licoesPorMateria'))) },
    { upsert: true, returnDocument: 'before' });
  if (set.conta && !antes?.conta) await atualizarSequencia(x, nov);
}

// ---------- sequência (seção 5.4) ----------
export async function atualizarSequencia(x: Ctx, nov: Novidades) {
  const { c, user, dia, prefs } = x;
  const st = await garantirStats(x);
  const desde = [R.somaDias(dia, -420), st.temporadaDia ?? ''].sort().at(-1)!; // a temporada nova começa a ofensiva do zero
  const docs = await c.atividade.find({ userId: user._id, dia: { $gte: desde } }, { projection: { dia: 1, conta: 1, tipo: 1, metaCumprida: 1 } }).toArray();
  const dias: Record<string, R.DiaResumo> = Object.fromEntries(docs.map(d => [d.dia, { conta: d.conta, tipo: d.tipo, metaCumprida: d.metaCumprida }]));
  let protetores = st.protetores;
  const proteger = async (lista: string[]) => {
    const { tipo: _t, ...resto } = atividadeVazia();
    for (const d of lista) {
      await c.atividade.updateOne({ userId: user._id, dia: d }, { $set: { tipo: 'protegido' }, $setOnInsert: resto }, { upsert: true });
      dias[d] = { conta: false, tipo: 'protegido' };
    }
  };
  // 1) protetores: usados sozinhos se cobrirem todas as faltas
  const usar = R.usarProtetores(R.diasFaltados(dias, dia, prefs.folga), protetores);
  if (usar.length) { await proteger(usar); protetores -= usar.length; }
  let seq = R.calcularSequencia(dias, dia, prefs.folga);
  const set: Partial<StatsDoc> & Record<string, unknown> = { protetores, atualizadoEm: x.agora };
  // 2) quebra e recuperação (1×/mês, cumprindo a meta 3 dias seguidos, quebra de no máximo 7 dias atrás)
  const quebraEm = (st as StatsDoc & { quebraEm?: string }).quebraEm;
  if (seq < st.seq && st.seq >= 2) { set.seqAntesQuebra = st.seq; set.quebraEm = dia; }
  else if (st.seqAntesQuebra && quebraEm && R.diffDias(dia, quebraEm) <= 7 && R.podeRecuperar(dias, dia, st.ultimaRecuperacao)) {
    const lacuna: string[] = [];
    for (let d = R.somaDias(dia, -3), i = 0; i < 30 && !dias[d]?.conta; d = R.somaDias(d, -1), i++) if (dias[d]?.tipo !== 'protegido') lacuna.push(d);
    await proteger(lacuna);
    seq = R.calcularSequencia(dias, dia, prefs.folga);
    Object.assign(set, { seqAntesQuebra: null, quebraEm: null, ultimaRecuperacao: dia });
    nov.recuperada = true;
  }
  // 3) "De volta ao jogo": 3 dias seguidos depois de 7+ dias parado
  if (seq === 3 && dias[dia]?.conta) {
    let d = R.somaDias(dia, -3), parado = 0;
    while (parado < 60 && !dias[d]?.conta) { d = R.somaDias(d, -1); parado++; }
    if (parado >= 7 && parado < 60) { await incrementar(x, 'retornos'); await avaliarConquistas(x, 'retorno', nov); }
  }
  // 4) marcos
  const marcos = [...(st.marcos ?? [])];
  for (const m of R.MARCOS_SEQUENCIA) if (seq >= m && !marcos.includes(m)) {
    marcos.push(m); nov.marco = m;
    await concederCristais(x, R.cristaisDoMarco(m), 'marco', `${st.temporada ?? E.TEMPORADA_ATUAL}:seq-${m}`, nov);
  }
  await c.stats.updateOne({ _id: user._id }, { $set: { ...set, seq, marcos, 'contadores.seq': seq }, $max: { seqMelhor: seq } });
  await avaliarConquistas(x, 'dia', nov);
  return seq;
}

// ---------- conquistas ----------
export async function avaliarConquistas(x: Ctx, gatilho: Gatilho, nov: Novidades) {
  const st = await x.c.stats.findOne({ _id: x.user._id });
  if (!st) return;
  const ja = new Set((await x.c.conquistas.find({ userId: x.user._id }, { projection: { conquistaId: 1 } }).toArray()).map(d => d.conquistaId));
  for (const cq of CONQUISTAS) {
    if (ja.has(cq.id) || !cq.gatilhos.includes(gatilho) || !cq.teste(st.contadores as Partial<Record<Contador, number>>)) continue;
    try { await x.c.conquistas.insertOne({ userId: x.user._id, conquistaId: cq.id, em: x.agora }); } catch (e) { if (duplicado(e)) continue; throw e; }
    await concederCristais(x, cq.cristais, 'conquista', cq.id, nov);
    nov.conquistas.push({ id: cq.id, nome: cq.nome, icone: cq.icone, cristais: cq.cristais });
  }
  await avaliarMedalhas(x, nov);
}

/**
 * Medalhas evolutivas (GAM-002). Cada tier novo grava um evento único por (aluno, medalha, tier), concede o XP do tier
 * e volta como novidade. Na primeira avaliação de um aluno que já tinha progresso, os tiers são registrados sem XP
 * (retroativos), para não despejar milhares de XP de uma vez (risco de inflação, ROADMAP §7).
 */
export async function avaliarMedalhas(x: Ctx, nov: Novidades) {
  const { c, user } = x;
  const st = await c.stats.findOne({ _id: user._id });
  if (!st) return;
  const guardadas = new Map((await c.medalhas.find({ userId: user._id }).toArray()).map(d => [d.medalhaId, d]));
  // perfil de antes das medalhas: a 1ª avaliação só registra o que ele já tinha (sem XP, já visto) e marca medalhasEm
  const primeiraVez = !st.medalhasEm, comXP = xpMedalhasAtivo();
  for (const def of M.MEDALHAS) {
    if (def.emBreve) continue;
    const valor = M.valorMetrica(def, st.contadores ?? {}, st.seqMelhor ?? 0);
    const atual = guardadas.get(def.id)?.tier ?? 0, atingido = M.tierPara(valor, def.limiares);
    const novos = M.tiersNovos(atual, atingido);
    if (!novos.length) continue;
    // 1) grava os eventos (únicos por tier): só os tiers inseridos por ESTA chamada contam
    const meus: { t: number; xp: number }[] = [];
    for (const t of novos) {
      const xp = primeiraVez || !comXP ? 0 : M.XP_DO_TIER(t);
      try { await c.medalhaEventos.insertOne({ userId: user._id, medalhaId: def.id, tier: t, xp, valor, retroativo: primeiraVez, em: x.agora }); }
      catch (e) { if (duplicado(e)) continue; throw e; }
      meus.push({ t, xp });
    }
    if (!meus.length) continue; // outra avaliação (concorrente ou reentrante) já registrou esses tiers
    // 2) grava o tier antes de dar XP: o XP pode subir o nível e reentrar aqui; a reentrada já vê o tier novo.
    //    Nunca regride ($max); retroativas já nascem vistas (sem "Nova" para tudo de uma vez).
    await c.medalhas.updateOne({ userId: user._id, medalhaId: def.id },
      { $max: { tier: atingido, ...(primeiraVez ? { vistoTier: atingido } : {}) }, $setOnInsert: primeiraVez ? {} : { vistoTier: 0 }, $set: { atualizadaEm: x.agora } }, { upsert: true });
    // 3) XP de cada tier novo (idempotente por fonteId)
    let xpTotal = 0;
    for (const { t, xp } of meus) if (xp) xpTotal += await concederXP(x, { quantia: xp, motivo: 'medalha', fonteTipo: 'medalha', fonteId: `${def.id}:${t}` }, nov);
    if (!primeiraVez) nov.medalhas.push({ id: def.id, nome: def.nome, de: atual, para: Math.max(...meus.map(m => m.t)), estado: atual === 0 ? 'new' : 'evolving', xp: xpTotal });
  }
  if (primeiraVez) await c.stats.updateOne({ _id: user._id, medalhasEm: { $exists: false } }, { $set: { medalhasEm: x.agora } });
}

// ---------- missões (seção 5.6) ----------
export async function garantirMissoes(x: Ctx) {
  const { c, user, dia } = x;
  const semana = R.segundaDe(dia);
  const existentes = await c.missoes.find({ userId: user._id, periodo: { $in: [dia, semana] } }).toArray();
  if (!existentes.some(m => m.periodo === dia)) {
    const pendentes = await c.revisao.countDocuments({ userId: user._id, vence: { $lte: dia } });
    const conversaHoje = [1, 4, 5].includes(R.diaDaSemana(dia));
    const r = rng(hashSeed(String(user._id), dia));
    const opcoes = MISSOES_DIARIAS.filter(m => (m.requer !== 'revisao' || pendentes > 0) && (m.requer !== 'conversa' || conversaHoje));
    for (const m of r.shuffle(opcoes).slice(0, 3)) await c.missoes.updateOne({ userId: user._id, missaoId: m.id, periodo: dia }, { $setOnInsert: { progresso: 0, alvo: m.alvo, concluidaEm: null } }, { upsert: true });
  }
  if (!existentes.some(m => m.periodo === semana)) {
    const m = DESAFIOS_SEMANAIS[hashSeed(String(user._id), semana) % DESAFIOS_SEMANAIS.length];
    await c.missoes.updateOne({ userId: user._id, missaoId: m.id, periodo: semana }, { $setOnInsert: { progresso: 0, alvo: m.alvo, concluidaEm: null } }, { upsert: true });
  }
  return c.missoes.find({ userId: user._id, periodo: { $in: [dia, semana] } }).toArray();
}

export async function progredirMissao(x: Ctx, missaoId: string, valor: number, modo: 'inc' | 'max', nov: Novidades) {
  const m = missao(missaoId);
  if (!m) return;
  await garantirMissoes(x);
  const periodo = m.tipo === 'diaria' ? x.dia : R.segundaDe(x.dia);
  const filtro = { userId: x.user._id, missaoId, periodo, concluidaEm: null };
  const doc = await x.c.missoes.findOne(filtro);
  if (!doc) return; // missão não sorteada hoje
  const progresso = modo === 'inc' ? doc.progresso + valor : Math.max(doc.progresso, valor);
  if (progresso === doc.progresso) return;
  const feita = progresso >= doc.alvo;
  const r = await x.c.missoes.updateOne(filtro, { $set: { progresso: Math.min(progresso, doc.alvo), ...(feita ? { concluidaEm: x.agora } : {}) } });
  if (feita && r.modifiedCount) {
    await concederXP(x, { quantia: m.xp, motivo: 'missao', fonteTipo: 'missao', fonteId: `${missaoId}:${periodo}` }, nov);
    await concederCristais(x, m.cristais, 'missao', `${missaoId}:${periodo}`, nov);
    nov.missoes.push({ id: m.id, titulo: m.titulo, xp: m.xp, cristais: m.cristais });
    if (missaoId === 'semana_meta_5') { await incrementar(x, 'semanasMeta'); await avaliarConquistas(x, 'dia', nov); }
  }
}

// ---------- estado para a interface ----------
export async function estadoJogo(x: Ctx) {
  const { c, user, dia, prefs } = x;
  const nov = novidades();
  await garantirStats(x);
  // a meta pode ter sido reduzida nas Configurações depois do XP de hoje
  const hojeDoc = await c.atividade.findOne({ userId: user._id, dia });
  if (hojeDoc && !hojeDoc.metaCumprida && hojeDoc.xp >= prefs.metaDiaria) {
    await c.atividade.updateOne({ userId: user._id, dia }, { $set: { metaCumprida: true } });
    await concederCristais(x, E.CRISTAIS_META_DIARIA, 'meta', dia, nov);
    await progredirMissao(x, 'semana_meta_5', 1, 'inc', nov);
    await encherEnergia(x, 'meta', dia);
  }
  await atualizarSequencia(x, nov);
  const st = (await c.stats.findOne({ _id: user._id }))!;
  const seg = R.segundaDe(dia);
  const semanaDocs = await c.atividade.find({ userId: user._id, dia: { $gte: seg, $lte: R.somaDias(seg, 6) } }).toArray();
  const hoje = semanaDocs.find(d => d.dia === dia);
  const missoes = (await garantirMissoes(x)).map(m => ({ ...missao(m.missaoId)!, progresso: m.progresso, alvo: m.alvo, feita: !!m.concluidaEm, semanal: m.periodo !== dia }));
  const nivel = R.nivelDe(st.xpTotal);
  const estudouHoje = !!hoje?.conta;
  // congelamento (protetor): "usado" quando protegeu ontem ou anteontem; o selo mostra os dias de proteção restantes
  const protegidoRecente = (await c.atividade.findOne({ userId: user._id, dia: { $in: [R.somaDias(dia, -1), R.somaDias(dia, -2)] }, tipo: 'protegido' }, { sort: { dia: -1 } }))?.dia ?? null;
  return {
    dia, xpTotal: st.xpTotal, nivel, cristais: st.cristais, protetores: st.protetores, seq: st.seq, seqMelhor: st.seqMelhor,
    corChama: R.corChama(st.seq), meta: { xp: hoje?.xp ?? 0, alvo: prefs.metaDiaria, cumprida: !!hoje?.metaCumprida },
    semana: Array.from({ length: 7 }, (_, i) => {
      const d = R.somaDias(seg, i), a = semanaDocs.find(s => s.dia === d);
      return { dia: d, conta: !!a?.conta, tipo: a?.tipo ?? (prefs.folga != null && R.diaDaSemana(d) === prefs.folga ? 'folga' : 'normal'), meta: !!a?.metaCumprida, futuro: d > dia, hoje: d === dia };
    }),
    chama: { estado: R.estadoChama(st.seq, estudouHoje), marco: R.marcoAtual(st.seq), proximoMarco: R.MARCOS_SEQUENCIA.find(m => m > st.seq) ?? null },
    congelamento: { dias: st.protetores, max: E.MAX_PROTETORES, usadoEm: protegidoRecente },
    /** Aviso honesto antes de perder a ofensiva: tem ofensiva, ainda não estudou hoje e não há congelamento guardado. */
    aviso: st.seq > 0 && !estudouHoje && st.protetores === 0 ? `Conclua uma lição hoje para manter sua ofensiva de ${st.seq} ${st.seq === 1 ? 'dia' : 'dias'}.` : null,
    liga: await resumoLiga(x, nivel.nivel),
    temporada: st.temporada ?? E.TEMPORADA_ATUAL,
    missoes, novidades: nov, contadores: st.contadores,
    energia: await lerEnergia(x),
  };
}
export type EstadoJogo = Awaited<ReturnType<typeof estadoJogo>>;

// ---------- módulo completo (seção 4) ----------
/** +100 diamantes quando o módulo inteiro está concluído: uma única vez por módulo e temporada (moduleBonusPaid). */
export async function pagarBonusModulo(x: Ctx, modulo: { _id: string; titulo: string }, nov: Novidades) {
  const st = await garantirStats(x);
  if (antesDaTemporada(st, x.agora)) return false;
  const r = await x.c.stats.updateOne({ _id: x.user._id, modulosBonusPagos: { $ne: modulo._id } }, { $addToSet: { modulosBonusPagos: modulo._id } });
  if (!r.modifiedCount) return false;
  await incrementar(x, 'modulos');
  await concederCristais(x, E.DIAMANTES_MODULO, 'modulo', `${st.temporada ?? E.TEMPORADA_ATUAL}:${modulo._id}`, nov);
  nov.modulo = { id: modulo._id, titulo: modulo.titulo, diamantes: E.DIAMANTES_MODULO };
  return true;
}

// ---------- loja (seção 4) ----------
export class SemSaldo extends Error { constructor(public falta: number) { super(`Faltam ${falta} cristais.`); } }
/**
 * Compra com débito atômico: só passa com saldo suficiente (o saldo nunca fica negativo, nem com dois cliques).
 * Devolve false se o item (não consumível) já é seu ou se já tem o máximo de protetores; nada é cobrado nesses casos.
 */
export async function comprarItem(x: Ctx, it: ItemLoja): Promise<'ok' | 'ja_tem' | 'maximo'> {
  const { c, user } = x;
  await garantirStats(x);
  if (it.tipo !== 'protetor' && await c.itens.findOne({ userId: user._id, itemId: it.id })) return 'ja_tem';
  const filtro = { _id: user._id, cristais: { $gte: it.preco }, ...(it.tipo === 'protetor' ? { protetores: { $lt: E.MAX_PROTETORES } } : {}) };
  const r = await c.stats.updateOne(filtro, { $inc: { cristais: -it.preco, ...(it.tipo === 'protetor' ? { protetores: 1 } : {}) } });
  if (!r.modifiedCount) {
    const st = (await c.stats.findOne({ _id: user._id }))!;
    if (st.cristais < it.preco) throw new SemSaldo(it.preco - st.cristais);
    return 'maximo';
  }
  if (it.tipo !== 'protetor') {
    try { await c.itens.insertOne({ userId: user._id, itemId: it.id, em: x.agora, equipado: false }); } catch (e) {
      if (!duplicado(e)) throw e;
      await c.stats.updateOne({ _id: user._id }, { $inc: { cristais: it.preco } }); // compra repetida ao mesmo tempo: devolve
      return 'ja_tem';
    }
  }
  await c.cristais.insertOne({ userId: user._id, quantia: -it.preco, motivo: 'compra', fonteId: `${it.id}:${new ObjectId()}`, criadoEm: x.agora });
  return 'ok';
}
export { ObjectId };
