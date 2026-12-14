import 'server-only';
// Núcleo da trilha no servidor: estado das lições, execuções (lição, revisão, chefão, treino, vocabulário),
// correção, revisão espaçada e coroas. O gabarito nunca vai para o navegador antes da resposta.
import { ObjectId } from 'mongodb';
import { hashSeed } from '@/lib/geradores';
import { rng } from '@/lib/geradores/util';
import * as R from '@/lib/gamificacao/regras';
import { avaliarConquistas, concederCristais, concederXP, estornarEnergia, gastarEnergia, garantirStats, SemEnergia, incrementar, marcarDia, pagarBonusModulo, progredirMissao, type Ctx, type Novidades } from '@/lib/gamificacao/motor';
import { etapasDaSessao, nivelDoProgresso, repeticoesDe, resumoDaLicao, type QuestaoSessao } from '@/lib/gamificacao/economia';
import { CRISTAIS_CHEFAO_PERFEITO, TEMPORADA_ATUAL } from '@/lib/gamificacao/economyConfig';
import { nivelAlvo, ordenarPorNivel, vagasPorHabilidade } from './adaptativo';
import { avaliar, exercicioPublico, normalizarSemantica, palavraPublica, seedDaRodada, type RespostaAluno } from './publico';
import { aplicarConclusao, coroasDe, estadosDoModulo, etapaDaExecucao, etapasDe, ETAPAS_ESCALA_ANTIGA, iconeDaLicao, STEPS_PER_LESSON } from './coroas';
import { agendar, novoItem, PALAVRAS_POR_DIA, TETO_DIA_RUIM, TETO_RETORNO, TETO_REVISAO, type Resultado } from './srs';
import { MATERIA_IDS, MATERIAS, type Materia } from './materias';
import { blocosDeCampos } from './explicacao';
import type { ExecucaoDoc, ExercicioDoc, ItemExecucao, ItemRevisaoDoc, LicaoDoc, ModuloDoc, PalavraDoc } from './db';

export class ErroTrilha extends Error { constructor(public codigo: string, msg: string, public status = 400, public detalhes?: Record<string, unknown>) { super(msg); } }

// ---------- estado da trilha ----------
export type StatusLicao = 'bloqueada' | 'disponivel' | 'concluida' | 'dominada' | 'em_producao';
/** etapas: 0 a STEPS_PER_LESSON (3 = concluída); coroas: nível interno 0–5, não exibido (ver coroas.ts); as coroas das habilidades ficam em ModuloNaTrilha.habilidades. */
export interface LicaoNaTrilha { id: string | null; posicao: number; titulo: string; icone: string; status: StatusLicao; atual: boolean; rachada: boolean; coroas: number; etapas: number; minutos: number; precisao: number | null }
export interface ModuloNaTrilha {
  id: string; ano: number; posicao: number; titulo: string; descricao: string | null; projeto: string | null; cenario: string | null;
  liberado: boolean; licoes: LicaoNaTrilha[]; concluidas: number; total: number; publicadas: number;
  chefao: { status: 'bloqueado' | 'disponivel' | 'vencido' | 'amanha'; estrelas: number };
  habilidades: { id: string; nome: string; coroas: number }[];
}

export async function estadoTrilha(x: Ctx, materia: Materia): Promise<ModuloNaTrilha[]> {
  const { c, user, dia, prefs } = x;
  const [mods, licoes, prog, chef, dom, venc, habs] = await Promise.all([
    c.modulos.find({ materia }).sort({ ano: 1, posicao: 1 }).toArray(),
    c.licoes.find({ materia, status: 'publicado' }).sort({ posicao: 1 }).toArray(),
    c.progresso.find({ userId: user._id, materia }).toArray(),
    c.chefoes.find({ userId: user._id, moduloId: { $regex: `^${materia}-` }, terminadaEm: { $ne: null } }).toArray(),
    c.dominio.find({ userId: user._id, habilidade: { $regex: `^${materia}\\.` } }).toArray(),
    c.revisao.find({ userId: user._id, tipo: 'habilidade', vence: { $lt: dia } }, { projection: { itemId: 1 } }).toArray(),
    c.habilidades.find({ materia }).toArray(),
  ]);
  const progresso = new Map(prog.map(p => [p.licaoId, p]));
  const coroas = new Map(dom.map(d => [d.habilidade, d.coroas]));
  const rachadas = new Set(venc.map(v => v.itemId));
  const nomeHab = new Map(habs.map(h => [h._id, h.nome]));
  const out: ModuloNaTrilha[] = [];
  let anteriorOk: boolean = true;
  for (const m of mods) {
    const doModulo = licoes.filter(l => l.moduloId === m._id);
    // módulo opcional (base/reforço): some enquanto não tem lição publicada, está sempre liberado e não trava o seguinte
    if (m.opcional && !doModulo.length) continue;
    const total = Math.max(m.titulos.length, doModulo.length) || 16;
    // ordem obrigatória: o modo livre foi desligado; a preferência antiga fica salva, mas não abre nada
    const liberado: boolean = anteriorOk || !!m.opcional;
    const docs = Array.from({ length: total }, (_, i) => doModulo.find(d => d.posicao === i + 1) ?? null);
    const entradas = docs.map(l => ({ publicada: !!l, coroas: l ? coroasDe(progresso.get(l._id)) : 0 }));
    // desbloqueio sequencial: lição anterior com ≥1 coroa (regra pura em coroas.ts, testada)
    const estados = estadosDoModulo(entradas, { liberado, livre: false });
    const lista: LicaoNaTrilha[] = docs.map((l, i) => {
      const titulo = l?.titulo ?? m.titulos[i] ?? `Lição ${i + 1}`;
      if (!l) return { id: null, posicao: i + 1, titulo, icone: iconeDaLicao(titulo, materia, null, i + 1), status: 'em_producao', atual: false, rachada: false, coroas: 0, etapas: 0, minutos: 12, precisao: null };
      const p = progresso.get(l._id), cr = entradas[i].coroas;
      return {
        id: l._id, posicao: i + 1, titulo, icone: iconeDaLicao(titulo, materia, l.icone, i + 1), status: estados[i].status, atual: estados[i].atual,
        rachada: cr > 0 && l.habilidades.some(h => rachadas.has(h)), coroas: cr, etapas: etapasDe(p), minutos: l.minutos, precisao: cr > 0 ? p?.melhor ?? null : null,
      };
    });
    const concluidas = lista.filter(l => l.coroas >= 1).length;
    const tent = chef.filter(t => t.moduloId === m._id);
    const estrelas = Math.max(0, ...tent.map(t => t.estrelas));
    const falhouHoje = tent.some(t => t.dia === dia && t.estrelas === 0) && estrelas === 0;
    const todasFeitas = liberado && concluidas === total;
    const chefao = { status: (estrelas > 0 ? 'vencido' : !todasFeitas ? 'bloqueado' : falhouHoje ? 'amanha' : 'disponivel') as ModuloNaTrilha['chefao']['status'], estrelas };
    out.push({
      id: m._id, ano: m.ano, posicao: m.posicao, titulo: m.titulo, descricao: m.descricao, projeto: m.projeto, cenario: m.cenario, liberado, licoes: lista, concluidas, total,
      publicadas: doModulo.length, chefao, habilidades: m.habilidades.map(h => ({ id: h, nome: nomeHab.get(h) ?? h, coroas: coroas.get(h) ?? 0 })),
    });
    if (!m.opcional) anteriorOk = liberado && estrelas > 0;
  }
  return out;
}

/** Próxima lição de cada matéria (só das matérias pedidas: o plano do dia usa as do aluno). */
export async function proximasLicoes(x: Ctx, materias: readonly Materia[] = MATERIA_IDS) {
  const out: Partial<Record<Materia, { id: string; titulo: string; minutos: number } | null>> = {};
  const chefoes: { moduloId: string; titulo: string; materia: Materia }[] = [];
  // as matérias carregam em paralelo (cada uma faz várias consultas)
  const todas = await Promise.all(materias.map(m => estadoTrilha(x, m)));
  for (const [i, m] of materias.entries()) {
    const mods = todas[i];
    const l = mods.flatMap(md => md.licoes).find(li => li.atual && li.id);
    out[m] = l ? { id: l.id!, titulo: l.titulo, minutos: l.minutos } : null;
    for (const md of mods) if (md.chefao.status === 'disponivel') chefoes.push({ moduloId: md.id, titulo: md.titulo, materia: m });
  }
  return { proximas: out, chefoes };
}

// exercício para a tela e correção: ver ./publico.ts (compartilhado com o modo offline)
export type { ExercicioPublico, RespostaAluno } from './publico';

// ---------- execuções ----------
const SLOTS_CHEFAO = 15;

async function exerciciosDisponiveis(x: Ctx, filtro: Record<string, unknown>) {
  return x.c.exercicios.find({ ...filtro, status: 'publicado', flagged: false }).sort({ licaoId: 1, posicao: 1 }).toArray();
}

/** null = pode abrir; senão o motivo: falta a lição anterior ou o chefão do módulo anterior (mensagens diferentes). */
async function bloqueioDaLicao(x: Ctx, licao: LicaoDoc): Promise<null | 'licao' | 'chefao'> {
  const mods = await estadoTrilha(x, licao.materia);
  const md = mods.find(m => m.licoes.some(li => li.id === licao._id));
  const l = md?.licoes.find(li => li.id === licao._id);
  if (!md || !l || l.status === 'em_producao') return 'licao';
  if (l.status !== 'bloqueada') return null;
  return md.liberado ? 'licao' : 'chefao';
}

/** Quantos itens de revisão estão vencidos hoje (com o teto). */
export async function revisaoPendente(x: Ctx, teto = TETO_REVISAO) {
  return Math.min(teto, await x.c.revisao.countDocuments({ userId: x.user._id, vence: { $lte: x.dia } }));
}

export async function palavrasNovasHoje(x: Ctx) {
  const semana = R.diaDaSemana(x.dia);
  if (!x.prefs.inglesIntenso && (semana < 1 || semana > 4)) return 0;
  const introduzidas = await x.c.revisao.countDocuments({ userId: x.user._id, tipo: 'palavra', introduzidaEm: x.dia } as never);
  const restantes = PALAVRAS_POR_DIA - introduzidas;
  if (restantes <= 0) return 0;
  const conhecidas = await x.c.revisao.countDocuments({ userId: x.user._id, tipo: 'palavra' });
  const total = await x.c.palavras.countDocuments();
  return Math.max(0, Math.min(restantes, total - conhecidas));
}

type OpcoesExecucao = { diaRuim?: boolean; qtd?: number };
interface Cobranca { motivo: string; refId: string }

/**
 * Começa uma sessão. Aula nova e chefão cobram energia no início (GAM-001, BR-QBK-005), depois das validações e
 * antes de gravar qualquer coisa; se algo falhar depois da cobrança, a energia volta (BR-GAM-022).
 */
export async function iniciarExecucao(x: Ctx, tipo: ExecucaoDoc['tipo'], ref: string | null, o: OpcoesExecucao = {}) {
  const cobradas: Cobranca[] = [];
  try { return await montarExecucao(x, tipo, ref, o, cobradas); }
  catch (e) {
    for (const k of cobradas) await estornarEnergia(x, k.motivo, k.refId).catch(err => console.error('estorno de energia falhou', err));
    throw e;
  }
}

/** Cobra a energia da sessão; sem saldo → ErroTrilha ENERGIA_INSUFICIENTE com a próxima recarga (BR-GAM-023). */
async function cobrar(x: Ctx, custo: number, motivo: string, refId: string, cobradas: Cobranca[]) {
  try { if (await gastarEnergia(x, custo, motivo, refId)) cobradas.push({ motivo, refId }); }
  catch (e) {
    if (!(e instanceof SemEnergia)) throw e;
    const quando = e.proximaRecarga ? ` Você ganha +1 às ${e.proximaRecarga.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit', timeZone: x.prefs.fuso })}.` : '';
    throw new ErroTrilha('ENERGIA_INSUFICIENTE', `Esta sessão usa ${e.custo} ${e.custo === 1 ? 'raio' : 'raios'} e você tem ${e.tem}.${quando} Revisão e prática não gastam energia.`, 409,
      { energia: e.tem, custo: e.custo, proximaRecarga: e.proximaRecarga?.toISOString() ?? null });
  }
}

async function montarExecucao(x: Ctx, tipo: ExecucaoDoc['tipo'], ref: string | null, o: OpcoesExecucao, cobradas: Cobranca[]) {
  const { c, user } = x;
  const _id = new ObjectId();
  const seed = (exId: string, extra = 0) => hashSeed(String(user._id), exId, String(_id), extra);
  let itens: ItemExecucao[] = [];
  let licao: LicaoDoc | null = null, modulo: ModuloDoc | null = null;
  let economia: { vezesAntes: number; xpTotal: number; nivelInicio: number } | null = null;
  let nivelInicio: number | undefined;

  if (tipo === 'licao') {
    licao = await c.licoes.findOne({ _id: ref!, status: 'publicado' });
    if (!licao) throw new ErroTrilha('NOT_FOUND', 'Lição não encontrada.', 404);
    const bloqueio = await bloqueioDaLicao(x, licao);
    if (bloqueio) throw new ErroTrilha('BLOQUEADA', bloqueio === 'chefao' ? 'Vença o chefão do módulo anterior para liberar esta lição.' : 'Conclua a lição anterior para liberar esta.', 403, { motivo: bloqueio });
    const exs = await exerciciosDisponiveis(x, { licaoId: licao._id });
    // aula nova: 1 raio, uma vez por lição e dia (reabrir a mesma lição no mesmo dia não cobra de novo); refazer: 0
    const jaConcluida = (await c.progresso.findOne({ userId: user._id, licaoId: licao._id }, { projection: { status: 1 } }))?.status === 'concluida';
    await cobrar(x, R.custoEnergia('licao', jaConcluida), 'licao', `${licao._id}:${x.dia}`, cobradas);
    itens = exs.map(e => ({ k: 'ex', exercicioId: e._id, seedBase: seed(e._id) }));
    await c.progresso.updateOne({ userId: user._id, licaoId: licao._id }, { $setOnInsert: { moduloId: licao.moduloId, materia: licao.materia, status: 'em_andamento', precisao: null, melhor: null, iniciadaEm: x.agora, concluidaEm: null, diaConclusao: null } }, { upsert: true });
    await subirEtapa(x, licao._id, 1); // etapa 1: abriu a lição (teoria)
    // para o navegador mostrar o XP/diamantes do fim da lição na hora (economia.ts), antes do servidor confirmar
    const [prog, st] = await Promise.all([c.progresso.findOne({ userId: user._id, licaoId: licao._id }), garantirStats(x)]);
    // o degrau de XP é o do nível em que a lição começou (gravado na execução)
    nivelInicio = nivelDoProgresso(st).nivel;
    economia = { vezesAntes: repeticoesDe(prog, st.temporada ?? TEMPORADA_ATUAL), xpTotal: st.xpTotal, nivelInicio };
  } else if (tipo === 'revisao') {
    const st = await c.stats.findOne({ _id: user._id });
    const retorno = st?.ultimoDiaAtivo ? R.diffDias(x.dia, st.ultimoDiaAtivo) >= 3 : false;
    const teto = o.diaRuim ? TETO_DIA_RUIM : retorno ? TETO_RETORNO : TETO_REVISAO;
    const devidos = await c.revisao.find({ userId: user._id, vence: { $lte: x.dia } }).sort({ vence: 1, prioridade: -1 }).limit(200).toArray();
    // mais atrasados primeiro, depois habilidades fracas, depois palavras
    const ordem = (i: ItemRevisaoDoc) => (i.tipo === 'palavra' ? 2 : i.tipo === 'habilidade' && i.sequencia < 2 ? 1 : 0);
    const escolhidos = devidos.sort((a, b) => a.vence.localeCompare(b.vence) || ordem(a) - ordem(b)).slice(0, teto);
    for (const it of escolhidos) {
      if (it.tipo === 'palavra') { itens.push({ k: 'palavra', palavraId: it.itemId, nova: false }); continue; }
      const ex = it.tipo === 'exercicio' ? await c.exercicios.findOne({ _id: it.itemId, status: 'publicado', flagged: false }) : await exercicioDaHabilidade(x, it.itemId, seed(it.itemId));
      if (ex) itens.push({ k: 'ex', exercicioId: ex._id, seedBase: seed(ex._id, itens.length) });
    }
  } else if (tipo === 'chefao') {
    modulo = await c.modulos.findOne({ _id: ref! });
    if (!modulo) throw new ErroTrilha('NOT_FOUND', 'Módulo não encontrado.', 404);
    const md = (await estadoTrilha(x, modulo.materia)).find(m => m.id === modulo!._id)!;
    if (md.chefao.status === 'bloqueado') throw new ErroTrilha('BLOQUEADO', `O chefão libera quando as ${md.licoes.length} lições do módulo estão concluídas.`, 403);
    if (md.chefao.status === 'amanha') throw new ErroTrilha('AMANHA', 'Faça a revisão de reforço hoje. Uma nova tentativa, com questões diferentes, libera amanhã.', 403);
    await cobrar(x, R.custoEnergia('chefao'), 'chefao', `${modulo._id}:${x.dia}`, cobradas); // avaliação do módulo: 3 raios
    const doModulo = (await exerciciosDisponiveis(x, { moduloId: modulo._id })).filter(e => e.tipo !== 'dissertativa' && e.tipo !== 'falar');
    const anteriores = (await exerciciosDisponiveis(x, { materia: modulo.materia, moduloId: { $lt: modulo._id } })).filter(e => e.tipo !== 'dissertativa' && e.tipo !== 'codigo' && e.tipo !== 'falar');
    const r = rng(seed(modulo._id));
    const pegar = (lista: ExercicioDoc[], n: number, maxCodigo = 1) => {
      const out: ExercicioDoc[] = [], gerados = lista.filter(e => e.tipo === 'gerado');
      let codigos = 0;
      for (const e of r.shuffle(lista.filter(e => e.tipo !== 'gerado' && e.dificuldade >= 2))) { if (out.length >= n) break; if (e.tipo === 'codigo' && codigos++ >= maxCodigo) continue; out.push(e); }
      for (let i = 0; out.length < n && gerados.length && i < n * 3; i++) out.push(gerados[i % gerados.length]); // geradores repetem com números novos
      for (const e of r.shuffle(lista)) { if (out.length >= n) break; if (!out.includes(e) && e.tipo !== 'codigo') out.push(e); }
      return out;
    };
    const lista = [...pegar(doModulo, anteriores.length ? 10 : SLOTS_CHEFAO), ...pegar(anteriores, 5, 0)];
    itens = lista.slice(0, SLOTS_CHEFAO).map((e, i) => ({ k: 'ex', exercicioId: e._id, seedBase: seed(e._id, i) }));
    await c.chefoes.insertOne({ _id: new ObjectId(), userId: user._id, moduloId: modulo._id, execucaoId: _id, acertos: 0, total: itens.length, estrelas: 0, dia: x.dia, iniciadaEm: x.agora, terminadaEm: null });
  } else if (tipo === 'treino') {
    // Prática livre, sem bloqueio da trilha. ref: "<habilidade>" | "hab:<id>" | "mod:<id>" | "mat:<m>" | "licao:<id>"
    // | "fracos" | "fracos:<materia>" (personalizado: as habilidades fracas do aluno, com questões geradas na hora)
    const [k, v] = ref?.includes(':') ? [ref.slice(0, ref.indexOf(':')), ref.slice(ref.indexOf(':') + 1)] : ref === 'fracos' ? ['fracos', ''] : ['hab', ref ?? ''];
    const qtd = Math.max(3, Math.min(30, o.qtd ?? 10));
    const r = rng(seed(ref!));
    const doms = new Map((await c.dominio.find({ userId: user._id }).toArray()).map(d => [d.habilidade, d.ultimos]));
    // adaptativo: cada habilidade tem sua dificuldade-alvo; o treino escolhe questões perto dela
    const montar = (exs: ExercicioDoc[], n: number) => {
      const gerados = exs.filter(e => e.tipo === 'gerado');
      const fixos = exs.filter(e => e.tipo !== 'gerado');
      const alvoDe = (e: ExercicioDoc) => nivelAlvo(doms.get(e.habilidade) ?? []);
      const ordenados = ordenarPorNivel(fixos.map(e => ({ e, dificuldade: e.dificuldade - alvoDe(e) + 3 })), 3, xs => r.shuffle(xs)).map(x => x.e);
      const lista = [...ordenados.slice(0, gerados.length ? Math.ceil(n / 2) : n)];
      // geradores repetem com números novos; sem geradores, os fixos podem repetir para completar
      for (let i = 0; lista.length < n && (gerados.length || ordenados.length); i++) lista.push(gerados.length ? gerados[i % gerados.length] : ordenados[i % ordenados.length]);
      return lista;
    };
    let lista: ExercicioDoc[];
    if (k === 'fracos') {
      const fracas = (await pontosFracos(x)).filter(f => !v || f.materia === v).slice(0, 5).map(f => f.habilidade);
      if (!fracas.length) throw new ErroTrilha('VAZIO', 'Nenhum ponto fraco agora. Continue praticando! 💪', 409);
      const vagas = vagasPorHabilidade(fracas, qtd);
      lista = (await Promise.all(fracas.map(async h => montar((await exerciciosDisponiveis(x, { habilidade: h })).filter(e => !['dissertativa', 'codigo', 'falar'].includes(e.tipo)), vagas.filter(s => s === h).length)))).flat();
      if (!lista.length) throw new ErroTrilha('NOT_FOUND', 'Ainda não há exercícios publicados para os seus pontos fracos.', 404);
    } else {
      const filtro = k === 'mod' ? { moduloId: v } : k === 'mat' ? { materia: v } : k === 'licao' ? { licaoId: v } : { habilidade: v };
      const exs = (await exerciciosDisponiveis(x, filtro)).filter(e => e.tipo !== 'dissertativa');
      if (!exs.length) throw new ErroTrilha('NOT_FOUND', 'Ainda não há exercícios publicados aqui.', 404);
      lista = montar(exs, qtd);
    }
    itens = r.shuffle(lista).map((e, i) => ({ k: 'ex', exercicioId: e._id, seedBase: seed(e._id, i) }));
  } else if (tipo === 'vocabulario') {
    const n = await palavrasNovasHoje(x);
    const conhecidas = new Set((await c.revisao.find({ userId: user._id, tipo: 'palavra' }, { projection: { itemId: 1 } }).toArray()).map(i => i.itemId));
    const novas = n ? (await c.palavras.find({}).sort({ rank: 1 }).toArray()).filter(p => !conhecidas.has(p._id)).slice(0, n) : [];
    itens = novas.map(p => ({ k: 'palavra', palavraId: p._id, nova: true }));
    const devidas = await c.revisao.find({ userId: user._id, tipo: 'palavra', vence: { $lte: x.dia } }).sort({ vence: 1 }).limit(20).toArray();
    itens.push(...devidas.map(d => ({ k: 'palavra' as const, palavraId: d.itemId, nova: false })));
  }

  if (!itens.length && tipo !== 'licao') throw new ErroTrilha('VAZIO', tipo === 'revisao' ? 'Nada para revisar hoje. 🎉' : 'Nada para fazer aqui agora.', 409);
  await c.execucoes.insertOne({ _id, userId: user._id, tipo, refId: ref, itens, dia: x.dia, iniciadaEm: x.agora, terminadaEm: null, combo: 0, maiorCombo: 0, diaRuim: !!o.diaRuim, ...(nivelInicio ? { nivelInicio } : {}) });
  const pub = await publicarItens(x, itens);
  return { execucaoId: String(_id), tipo, licao: licao && licaoPublica(licao), modulo: modulo && { id: modulo._id, titulo: modulo.titulo, materia: modulo.materia }, itens: pub.itens, correcaoLocal: pub.correcaoLocal, economia };
}

/**
 * Itens para a tela + o que o aparelho precisa para corrigir na hora (o mesmo `avaliar` do servidor e do modo offline):
 * os exercícios com gabarito e a semente de cada slot. O servidor continua corrigindo de novo ao salvar (XP, revisão).
 */
async function publicarItens(x: Ctx, itens: ItemExecucao[]) {
  const exIds = itens.flatMap(i => (i.k === 'ex' ? [i.exercicioId] : [])), palIds = itens.flatMap(i => (i.k === 'palavra' ? [i.palavraId] : []));
  const [exs, pals] = await Promise.all([x.c.exercicios.find({ _id: { $in: exIds } }).toArray(), x.c.palavras.find({ _id: { $in: palIds } }).toArray()]);
  const publicos = itens.flatMap((it, slot) => {
    if (it.k === 'ex') { const e = exs.find(d => d._id === it.exercicioId); return e ? [exercicioPublico(e, slot, it.seedBase)] : []; }
    const p = pals.find(d => d._id === it.palavraId); return p ? [palavraPublica(p, slot, it.nova)] : [];
  });
  return {
    itens: publicos,
    correcaoLocal: { sementes: itens.map(i => (i.k === 'ex' ? i.seedBase : 0)), exercicios: exs },
  };
}

async function exercicioDaHabilidade(x: Ctx, habilidade: string, seed: number) {
  const exs = await exerciciosDisponiveis(x, { habilidade, tipo: { $nin: ['dissertativa', 'codigo', 'falar'] } });
  if (!exs.length) return null;
  const gerados = exs.filter(e => e.tipo === 'gerado');
  return rng(seed).pick(gerados.length ? gerados : exs); // gerado volta com números novos
}

export const licaoPublica = (l: LicaoDoc) => ({
  id: l._id, moduloId: l.moduloId, materia: l.materia, ano: l.ano, posicao: l.posicao, titulo: l.titulo, objetivos: l.objetivos, porQueImporta: l.porQueImporta,
  explicacao: l.explicacao, exemplo: l.exemplo, resumo: l.resumo, minutos: l.minutos, fonte: l.fonte, licenca: l.licenca, habilidades: l.habilidades,
  blocos: l.blocos?.length ? l.blocos : blocosDeCampos(l),
});

// ---------- correção ----------
export interface Correcao {
  correto: boolean | null; final: boolean; tentativa: number; xp: number; combo: number; bonusCombo: number;
  explicacao: string | null; certa: string | null; erroComum: string | null; feedbackIA?: unknown;
}

async function carregar(x: Ctx, execucaoId: string) {
  if (!ObjectId.isValid(execucaoId)) throw new ErroTrilha('NOT_FOUND', 'Execução não encontrada.', 404);
  const ex = await x.c.execucoes.findOne({ _id: new ObjectId(execucaoId), userId: x.user._id });
  if (!ex) throw new ErroTrilha('NOT_FOUND', 'Execução não encontrada.', 404);
  return ex;
}

const umaTentativa = (t: ExecucaoDoc['tipo']) => t === 'revisao' || t === 'chefao';

/** Correção por IA: dissertativa/foto, ou o veredito de sentido numa lacuna semântica. */
export type CorretorIA = (ex: ExercicioDoc, r: { texto?: string; imagem?: { data: Buffer; mime: string } }, tentativa: number) => Promise<{ correto: boolean; feedback: unknown }>;

/**
 * Resolve o `precisaIA` do avaliar. Dissertativa: a IA é obrigatória. Lacuna semântica: primeiro o cache (a mesma
 * resposta, já julgada para este exercício por qualquer aluno); sem IA, sem cota ou com falha, vale a correção exata.
 */
async function resolverIA(x: Ctx, ex: ExercicioDoc, correto: boolean | null, resposta: RespostaAluno, tentativa: number, corrigirIA?: CorretorIA)
  : Promise<{ correto: boolean | null; feedbackIA?: unknown; semantica?: { respostaNorm: string; semantica: boolean } }> {
  if ('valor' in resposta && ex.gabarito.semantica) {
    const respostaNorm = normalizarSemantica(resposta.valor);
    const prev = await x.c.submissoes.findOne({ exercicioId: ex._id, respostaNorm, semantica: { $exists: true } }, { projection: { semantica: 1, feedbackIA: 1 } });
    if (prev) return { correto: !!prev.semantica, feedbackIA: prev.feedbackIA, semantica: { respostaNorm, semantica: !!prev.semantica } };
    if (!corrigirIA) return { correto };
    try {
      const r = await corrigirIA(ex, { texto: resposta.valor }, tentativa);
      return { correto: r.correto, feedbackIA: r.feedback, semantica: { respostaNorm, semantica: r.correto } };
    } catch { return { correto }; }
  }
  if (!('texto' in resposta)) return { correto };
  if (!corrigirIA) throw new ErroTrilha('SEM_IA', 'Correção por IA indisponível.');
  const img = resposta.imagem ? { data: Buffer.from(resposta.imagem.base64, 'base64'), mime: resposta.imagem.mime } : undefined;
  if (img && img.data.length > 4 * 1024 * 1024) throw new ErroTrilha('INVALID_INPUT', 'Imagem grande demais (máx. 4 MB).');
  const r = await corrigirIA(ex, { texto: resposta.texto || undefined, imagem: img }, tentativa);
  return { correto: r.correto, feedbackIA: r.feedback };
}

export async function responder(x: Ctx, execucaoId: string, slot: number, resposta: RespostaAluno, dicasVistas: number, nov: Novidades,
  corrigirIA?: CorretorIA,
  rodada = 1, o: { tempoMs?: number } = {}): Promise<Correcao> {
  const { c, user } = x;
  const tempo = o.tempoMs != null ? { tempoMs: o.tempoMs } : {};
  const exec = await carregar(x, execucaoId);
  if (exec.terminadaEm) throw new ErroTrilha('TERMINADA', 'Esta sessão já terminou.', 409);
  const item = exec.itens[slot];
  if (!item) throw new ErroTrilha('INVALID_INPUT', 'Item inexistente.');
  const anteriores = await c.submissoes.find({ execucaoId: exec._id, slot }).sort({ tentativa: 1 }).toArray();
  const tentativa = anteriores.length + 1;
  // Rodada 2+: a questão voltou no fim da fila depois de um erro. Só registra (e dá um pouco de XP se acertar):
  // a nota da lição, o domínio e a agenda de revisão já foram decididos na 1ª rodada.
  if (rodada > 1) return responderRepeticao(x, exec, slot, item, resposta, rodada, tentativa, anteriores, nov, corrigirIA, tempo);
  if (anteriores.some(s => s.final)) throw new ErroTrilha('JA_RESPONDIDA', 'Você já respondeu esta questão.', 409);

  // ---- cartão de vocabulário ----
  if (item.k === 'palavra') {
    if (!('lembrou' in resposta)) throw new ErroTrilha('INVALID_INPUT', 'Resposta inválida.');
    const p = await c.palavras.findOne({ _id: item.palavraId });
    await c.submissoes.insertOne({ _id: new ObjectId(), userId: user._id, execucaoId: exec._id, slot, exercicioId: null, palavraId: item.palavraId, contexto: exec.tipo, tentativa: 1, dicas: 0, resposta, params: null, correto: resposta.lembrou, final: true, xp: 0, ...tempo, criadaEm: x.agora, dia: x.dia });
    await agendarItem(x, 'palavra', item.palavraId, item.nova ? (resposta.lembrou ? 'acertou' : 'errou') : resposta.lembrou ? 'acertou' : 'errou', { introduzidaEm: item.nova ? x.dia : undefined });
    if (item.nova) { await incrementar(x, 'palavrasEstudadas'); await progredirMissao(x, 'semana_32_palavras', 1, 'inc', nov); }
    const feitosHoje = await c.submissoes.countDocuments({ userId: user._id, dia: x.dia, palavraId: { $exists: true } });
    let xp = 0;
    if (feitosHoje % 10 === 0) xp = await concederXP(x, { quantia: R.XP.cartoes10, motivo: 'cartoes10', fonteTipo: 'dia', fonteId: `${x.dia}:${feitosHoje / 10}`, materia: 'ing' }, nov);
    await contarPalavras3(x);
    if (exec.tipo === 'revisao') await checarRevisaoZerada(x, nov);
    return { correto: resposta.lembrou, final: true, tentativa: 1, xp, combo: exec.combo, bonusCombo: 0, explicacao: p ? `${p.meaningPt}. ${p.examplePt}` : null, certa: p?.meaningPt ?? null, erroComum: null };
  }

  const ex = await c.exercicios.findOne({ _id: item.exercicioId });
  if (!ex) throw new ErroTrilha('NOT_FOUND', 'Exercício não encontrado.', 404);
  const av = avaliar(ex, item.seedBase, resposta);
  if (!av) throw new ErroTrilha('INVALID_INPUT', 'Resposta inválida para este tipo de exercício.');
  const g = ex.tipo === 'gerado' ? av : null;
  let correto = av.correto, feedbackIA: unknown, sem: { respostaNorm: string; semantica: boolean } | undefined;
  const { erroComum, certa } = av;
  if (av.precisaIA) ({ correto, feedbackIA, semantica: sem } = await resolverIA(x, ex, correto, resposta, tentativa, corrigirIA));
  if (av.tipoReal === 'codigo' && correto && anteriores.some(s => s.correto === false)) { await incrementar(x, 'codigoCorrigido'); await avaliarConquistas(x, 'codigo', nov); }

  const dicas = Math.max(dicasVistas, tentativa - 1);
  // Toda resposta é final: errou, o aluno vê a resposta certa e a questão volta no fim da fila (rodada 2+).
  const final = true;
  // combo: acertos seguidos de primeira
  let combo = exec.combo;
  if (correto && tentativa === 1 && dicas === 0) combo++; else if (correto !== null) combo = 0;
  const bonus = correto ? R.bonusCombo(combo) : 0;
  let xp = 0;
  // lição: o XP vem por etapa, no fim (economia.ts); chefão: pelas estrelas
  if (correto && exec.tipo !== 'chefao' && exec.tipo !== 'licao') {
    xp = await concederXP(x, { quantia: R.xpExercicio(dicas) + bonus, motivo: 'exercicio', fonteTipo: 'submissao', fonteId: `${exec._id}:${slot}`, materia: ex.materia }, nov);
  }
  await c.submissoes.insertOne({ _id: new ObjectId(), userId: user._id, execucaoId: exec._id, slot, exercicioId: ex._id, contexto: exec.tipo, tentativa, dicas, resposta: 'imagem' in resposta ? { texto: resposta.texto, imagem: true } : resposta, params: g ? { seed: item.seedBase } : null, correto: correto ?? false, final, xp, feedbackIA, ...sem, ...tempo, criadaEm: x.agora, dia: x.dia });
  await c.execucoes.updateOne({ _id: exec._id }, { $set: { combo }, $max: { maiorCombo: combo } });
  if (exec.tipo === 'licao' && exec.refId) await avancarEtapa(x, exec._id, exec.refId, exec.itens.length);
  await progredirMissao(x, 'acerte_5_seguidos', combo, 'max', nov);
  if (correto !== null) {
    if (correto && tentativa === 1) { await incrementar(x, 'acertos'); if (ex.materia === 'prog') await incrementar(x, 'acertosProg'); }
    if (correto && tentativa === 1 && dicas === 0) { await incrementar(x, 'semDicaSeguidos'); const st = await c.stats.findOne({ _id: user._id }); await incrementar(x, 'semDicaRecorde', st?.contadores.semDicaSeguidos ?? 0, 'max'); }
    else await incrementar(x, 'semDicaSeguidos', 0, 'set');
    await avaliarConquistas(x, 'exercicio', nov);
  }

  if (final && correto !== null) {
    await registrarDominio(x, ex.habilidade, !!correto && tentativa <= 2);
    const res: Resultado = !correto ? 'errou' : dicas > 0 ? 'dificil' : 'acertou';
    if (exec.tipo === 'licao' && !correto) {
      // errou na lição: volta amanhã (gerado volta como habilidade, com números novos)
      if (ex.tipo === 'gerado') await agendarItem(x, 'habilidade', ex.habilidade, 'errou');
      else await agendarItem(x, 'exercicio', ex._id, 'errou');
    }
    if (exec.tipo === 'revisao') {
      const itemRev = await c.revisao.findOne({ userId: user._id, tipo: 'exercicio', itemId: ex._id, vence: { $lte: x.dia } })
        ?? await c.revisao.findOne({ userId: user._id, tipo: 'habilidade', itemId: ex.habilidade, vence: { $lte: x.dia } });
      if (itemRev) await agendarItem(x, itemRev.tipo, itemRev.itemId, res);
      if (!correto && itemRev?.tipo === 'exercicio') await agendarItem(x, 'habilidade', ex.habilidade, 'errou'); // errar na revisão zera as coroas
      await checarRevisaoZerada(x, nov);
    }
    if (exec.tipo === 'chefao' && correto) await c.chefoes.updateOne({ execucaoId: exec._id }, { $inc: { acertos: 1 } });
  }

  const explicacao = final || correto ? (g?.explicacao ?? ex.explicacao) : null;
  return { correto, final, tentativa, xp, combo, bonusCombo: bonus, explicacao, certa: final ? certa : null, erroComum, feedbackIA };
}

/** Questão repetida (voltou na fila). Não mexe em nota, domínio, revisão nem combo; acerto vale o XP de "com dica". */
async function responderRepeticao(x: Ctx, exec: ExecucaoDoc, slot: number, item: ItemExecucao, resposta: RespostaAluno, rodada: number, tentativa: number,
  anteriores: { repeticao?: number; final: boolean }[], nov: Novidades,
  corrigirIA?: CorretorIA, tempo: { tempoMs?: number } = {}): Promise<Correcao> {
  const { c, user } = x;
  if (!anteriores.some(s => s.final)) throw new ErroTrilha('INVALID_INPUT', 'Responda a questão antes de repeti-la.');
  if (anteriores.some(s => s.repeticao === rodada)) throw new ErroTrilha('JA_RESPONDIDA', 'Você já respondeu esta repetição.', 409);
  const base = { _id: new ObjectId(), userId: user._id, execucaoId: exec._id, slot, contexto: exec.tipo, tentativa, dicas: 0, final: true, repeticao: rodada, ...tempo, criadaEm: x.agora, dia: x.dia };
  if (item.k === 'palavra') {
    if (!('lembrou' in resposta)) throw new ErroTrilha('INVALID_INPUT', 'Resposta inválida.');
    const p = await c.palavras.findOne({ _id: item.palavraId });
    await c.submissoes.insertOne({ ...base, exercicioId: null, palavraId: item.palavraId, resposta, params: null, correto: resposta.lembrou, xp: 0 });
    return { correto: resposta.lembrou, final: true, tentativa, xp: 0, combo: exec.combo, bonusCombo: 0, explicacao: p ? `${p.meaningPt}. ${p.examplePt}` : null, certa: p?.meaningPt ?? null, erroComum: null };
  }
  const ex = await c.exercicios.findOne({ _id: item.exercicioId });
  if (!ex) throw new ErroTrilha('NOT_FOUND', 'Exercício não encontrado.', 404);
  const seed = seedDaRodada(item.seedBase, rodada);
  const av = avaliar(ex, seed, resposta);
  if (!av) throw new ErroTrilha('INVALID_INPUT', 'Resposta inválida para este tipo de exercício.');
  let correto = av.correto, feedbackIA: unknown, sem: { respostaNorm: string; semantica: boolean } | undefined;
  if (av.precisaIA) ({ correto, feedbackIA, semantica: sem } = await resolverIA(x, ex, correto, resposta, tentativa, corrigirIA));
  let xp = 0;
  if (correto && exec.tipo !== 'chefao' && exec.tipo !== 'licao') xp = await concederXP(x, { quantia: R.xpExercicio(1), motivo: 'exercicio', fonteTipo: 'submissao', fonteId: `${exec._id}:${slot}:r${rodada}`, materia: ex.materia }, nov);
  await c.submissoes.insertOne({ ...base, exercicioId: ex._id, resposta: 'imagem' in resposta ? { texto: resposta.texto, imagem: true } : resposta, params: ex.tipo === 'gerado' ? { seed } : null, correto: correto ?? false, xp, feedbackIA, ...sem });
  return { correto, final: true, tentativa, xp, combo: exec.combo, bonusCombo: 0, explicacao: av.explicacao, certa: av.certa, erroComum: av.erroComum, feedbackIA };
}

/** Atualiza (ou cria) o item da fila de revisão e as coroas da habilidade. */
async function agendarItem(x: Ctx, tipo: ItemRevisaoDoc['tipo'], itemId: string, r: Resultado, extra: { introduzidaEm?: string } = {}) {
  const { c, user } = x;
  const atual = await c.revisao.findOne({ userId: user._id, tipo, itemId });
  const novo = agendar(atual ?? novoItem(), r);
  await c.revisao.updateOne({ userId: user._id, tipo, itemId }, {
    $set: { vence: R.somaDias(x.dia, novo.intervalo), intervalo: novo.intervalo, ease: novo.ease, sequencia: novo.sequencia, atualizadoEm: x.agora, prioridade: r === 'errou' ? 1 : 0 },
    $inc: { lapsos: r === 'errou' && atual ? 1 : 0 }, ...(extra.introduzidaEm ? { $setOnInsert: { introduzidaEm: extra.introduzidaEm } } : {}),
  }, { upsert: true });
  if (tipo === 'habilidade') {
    await c.dominio.updateOne({ userId: user._id, habilidade: itemId }, { $set: { coroas: R.coroas(novo.sequencia), atualizadoEm: x.agora }, $setOnInsert: { ultimos: [] } }, { upsert: true });
    await contarCoroas(x);
  }
  return novo;
}

async function registrarDominio(x: Ctx, habilidade: string, acertou: boolean) {
  await x.c.dominio.updateOne({ userId: x.user._id, habilidade }, { $push: { ultimos: { $each: [acertou], $slice: -20 } }, $set: { atualizadoEm: x.agora }, $setOnInsert: { coroas: 0 } }, { upsert: true });
}

async function contarCoroas(x: Ctx) {
  const doms = await x.c.dominio.find({ userId: x.user._id }).toArray();
  await incrementar(x, 'habilidades5', doms.filter(d => d.coroas >= 5).length, 'set');
  const fracoes = await x.c.habilidades.find({ _id: { $regex: '^mat\\.fracoes\\.' } }).toArray();
  const ok = fracoes.length > 0 && fracoes.every(f => (doms.find(d => d.habilidade === f._id)?.coroas ?? 0) >= 4);
  await incrementar(x, 'fracoesDominadas', ok ? 1 : 0, 'set');
}
async function contarPalavras3(x: Ctx) {
  await incrementar(x, 'palavras3', await x.c.revisao.countDocuments({ userId: x.user._id, tipo: 'palavra', sequencia: { $gte: 3 } }), 'set');
}

async function checarRevisaoZerada(x: Ctx, nov: Novidades) {
  if ((await x.c.revisao.countDocuments({ userId: x.user._id, vence: { $lte: x.dia } })) > 0) return;
  const ganho = await concederXP(x, { quantia: R.XP.revisaoZerada, motivo: 'revisao_zerada', fonteTipo: 'dia', fonteId: x.dia }, nov);
  if (!ganho) return;
  await marcarDia(x, { revisaoZerada: true }, nov);
  await progredirMissao(x, 'zere_revisao', 1, 'inc', nov);
  const ontem = await x.c.atividade.findOne({ userId: x.user._id, dia: R.somaDias(x.dia, -1) });
  const st = await x.c.stats.findOne({ _id: x.user._id });
  const seguidos = ontem?.revisaoZerada ? (st?.contadores.revisaoZeradaSeguidos ?? 0) + 1 : 1;
  await incrementar(x, 'revisaoZeradaSeguidos', seguidos, 'set');
  await incrementar(x, 'revisaoZeradaRecorde', seguidos, 'max');
  await avaliarConquistas(x, 'revisao', nov);
}

/** Etapa 2 do anel: metade dos exercícios respondida na 1ª rodada (ver etapaDaExecucao). */
async function avancarEtapa(x: Ctx, execucaoId: ObjectId, licaoId: string, total: number) {
  const respondidas = (await x.c.submissoes.distinct('slot', { execucaoId, repeticao: { $exists: false } })).length;
  await subirEtapa(x, licaoId, etapaDaExecucao(respondidas, total));
}

/**
 * Sobe as etapas de uma lição em andamento (nunca desce). Se o valor salvo ainda está na escala antiga (0–5),
 * converte na mesma operação (proporcional, para baixo: igual a migrarEtapas) e marca a escala nova.
 */
async function subirEtapa(x: Ctx, licaoId: string, etapa: number) {
  const salvo = { $ifNull: ['$etapas', 0] };
  const convertido = { $cond: [{ $eq: ['$etapasEscala', STEPS_PER_LESSON] }, salvo, { $floor: { $divide: [{ $multiply: [salvo, STEPS_PER_LESSON] }, ETAPAS_ESCALA_ANTIGA] } }] };
  await x.c.progresso.updateOne({ userId: x.user._id, licaoId, status: { $ne: 'concluida' } },
    [{ $set: { etapas: { $min: [STEPS_PER_LESSON - 1, { $max: [etapa, convertido] }] }, etapasEscala: STEPS_PER_LESSON } }]);
}

// ---------- conclusão ----------
/** Questões da sessão para a economia: erros (todas as rodadas), ajudas (dicas na 1ª resposta) e se voltou à fila. */
export function questoesDaSessao(n: number, subs: { slot: number; correto: boolean; dicas: number; tentativa: number; repeticao?: number; resposta: unknown }[], pulados: number[] = []): QuestaoSessao[] {
  const pul = new Set(pulados);
  const pulo = (r: unknown) => !!r && typeof r === 'object' && 'pular' in r;
  return Array.from({ length: n }, (_, slot) => {
    const doSlot = subs.filter(s => s.slot === slot);
    const primeira = doSlot.filter(s => !s.repeticao).sort((a, b) => a.tentativa - b.tentativa)[0];
    return { erros: doSlot.filter(s => s.correto === false && !pulo(s.resposta)).length, ajudas: primeira?.dicas ?? 0, voltou: pul.has(slot) || !primeira || !primeira.correto };
  });
}

/**
 * XP e diamantes da lição concluída, divididos nas etapas (uma vez por execução), e o nível antes/depois para a
 * barra do fim. O degrau de XP é o do nível em que a lição começou (sessão offline sem o dado: o nível de agora).
 */
async function premiarEtapas(x: Ctx, exec: ExecucaoDoc, questoes: QuestaoSessao[], vezesAntes: number, materia: Materia, nov: Novidades) {
  const nivelAntes = nivelDoProgresso(await garantirStats(x));
  const resumo = resumoDaLicao(etapasDaSessao(questoes, STEPS_PER_LESSON), vezesAntes, exec.nivelInicio ?? nivelAntes.nivel);
  let xpGanho = 0;
  for (const [k, e] of resumo.etapas.entries()) {
    const fonteId = `${exec._id}:${k + 1}`;
    xpGanho += await concederXP(x, { quantia: e.xp, motivo: 'licao_etapa', fonteTipo: 'execucao', fonteId, materia }, nov);
    await concederCristais(x, e.diamantes, 'licao_etapa', fonteId, nov);
  }
  const depois = nivelDoProgresso((await x.c.stats.findOne({ _id: x.user._id }))!);
  // o limite diário (3× a meta) pode reduzir o XP efetivo: a tela avisa
  return { resumo: { ...resumo, xpGanho, limiteDiario: xpGanho < resumo.xp }, nivel: { antes: nivelAntes, depois } };
}

export async function concluir(x: Ctx, execucaoId: string, nov: Novidades, o: { pulados?: number[] } = {}) {
  const { c, user } = x;
  const exec = await carregar(x, execucaoId);
  const subs = await c.submissoes.find({ execucaoId: exec._id }).toArray();
  // a nota conta a 1ª rodada; as repetições (questão que voltou na fila) só valem XP
  const finais = exec.itens.map((_, slot) => subs.filter(s => s.slot === slot && !s.repeticao).sort((a, b) => b.tentativa - a.tentativa)[0]).filter(Boolean);
  const avaliadas = finais.filter(s => !(s.resposta && typeof s.resposta === 'object' && 'pular' in s.resposta));
  const acertos = avaliadas.filter(s => s.correto && s.tentativa <= 2).length;
  const primeira = avaliadas.filter(s => s.correto && s.tentativa === 1 && s.dicas === 0).length;
  const total = avaliadas.length;
  const precisao = total ? acertos / total : 0;
  const minutos = Math.max(1, Math.min(60, Math.round((x.agora.getTime() - exec.iniciadaEm.getTime()) / 6e4)));
  const xpAntes = subs.reduce((s, d) => s + d.xp, 0);
  let resultado: Record<string, unknown> = { acertos, total, precisao, primeira, minutos, maiorCombo: exec.maiorCombo };
  const primeiraVez = !exec.terminadaEm;
  if (primeiraVez) await c.execucoes.updateOne({ _id: exec._id }, { $set: { terminadaEm: x.agora } });

  if (exec.tipo === 'licao' && primeiraVez) {
    const licao = (await c.licoes.findOne({ _id: exec.refId! }))!;
    // sessão completa = toda questão teve resposta (ou foi dispensada); sem isso não conclui nem rende XP
    const completa = finais.length === exec.itens.length;
    const concluida = completa && (precisao >= R.LIMIAR_LICAO || total === 0);
    resultado = { ...resultado, concluida, limiar: R.LIMIAR_LICAO };
    // XP e diamantes só para lição concluída; r = quantas vezes já tinha sido concluída na temporada (anti-farm)
    const antes = await c.progresso.findOne({ userId: user._id, licaoId: licao._id });
    const temporada = (await garantirStats(x)).temporada ?? TEMPORADA_ATUAL;
    const r = repeticoesDe(antes, temporada);
    if (concluida) {
      const econ = await premiarEtapas(x, exec, questoesDaSessao(exec.itens.length, subs, o.pulados), r, licao.materia, nov);
      resultado.economia = econ.resumo; resultado.nivel = econ.nivel;
      // última etapa: a passagem aprovada completa o anel (e sobe o nível interno da lição, até 5)
      const cr = aplicarConclusao(antes, true);
      await c.progresso.updateOne({ userId: user._id, licaoId: licao._id },
        { $set: { status: 'concluida', precisao, concluidaEm: x.agora, coroas: cr.coroas, etapas: cr.etapas, etapasEscala: STEPS_PER_LESSON, rep: { t: temporada, n: r + 1 } }, $max: { melhor: precisao },
          $setOnInsert: { moduloId: licao.moduloId, materia: licao.materia, iniciadaEm: x.agora, diaConclusao: null } }, { upsert: true });
      resultado.coroasLicao = { antes: coroasDe(antes), depois: cr.coroas, subiu: cr.subiu };
      if (!antes?.diaConclusao) await c.progresso.updateOne({ userId: user._id, licaoId: licao._id }, { $set: { diaConclusao: x.dia } });
      const perfeita = total > 0 && primeira === total;
      if (perfeita) await incrementar(x, 'licoesPerfeitas');
      if (subs.every(s => s.dicas === 0)) await progredirMissao(x, 'licao_sem_dica', 1, 'inc', nov);
      await marcarDia(x, { licao: licao.materia, minutos, diaRuim: exec.diaRuim }, nov);
      await incrementar(x, 'licoes');
      await progredirMissao(x, 'duas_licoes', 1, 'inc', nov);
      // 1 item por habilidade da lição, mesmo acertado: constrói as coroas
      const coroas: Record<string, number> = {};
      for (const h of licao.habilidades) {
        const exsHab = await c.exercicios.find({ licaoId: licao._id, habilidade: h }, { projection: { _id: 1 } }).toArray();
        const ids = new Set(exsHab.map(e => e._id));
        const doHab = finais.filter(s => s.exercicioId && ids.has(s.exercicioId));
        const ok = doHab.length === 0 || doHab.every(s => s.correto && s.tentativa <= 2);
        const ja = await c.revisao.findOne({ userId: user._id, tipo: 'habilidade', itemId: h });
        coroas[h] = R.coroas(ja && ok ? ja.sequencia : (await agendarItem(x, 'habilidade', h, ok ? 'acertou' : 'errou')).sequencia);
      }
      resultado.coroas = coroas;
      await avaliarConquistas(x, 'licao', nov);
      await avaliarConquistas(x, 'coroas', nov);
      // módulo inteiro concluído: +100 diamantes, uma única vez por temporada
      const doModulo = await c.licoes.find({ moduloId: licao.moduloId, status: 'publicado' }, { projection: { _id: 1 } }).toArray();
      const feitas = await c.progresso.countDocuments({ userId: user._id, licaoId: { $in: doModulo.map(l => l._id) }, status: 'concluida' });
      if (doModulo.length > 0 && feitas >= doModulo.length) {
        const mod = await c.modulos.findOne({ _id: licao.moduloId });
        if (mod && await pagarBonusModulo(x, mod, nov)) resultado.modulo = nov.modulo;
      }
    } else {
      await marcarDia(x, { minutos }, nov);
    }
  } else if (exec.tipo === 'chefao' && primeiraVez) {
    const t = (await c.chefoes.findOne({ execucaoId: exec._id }))!;
    const estrelas = R.estrelasChefao(acertos, total);
    await c.chefoes.updateOne({ _id: t._id }, { $set: { acertos, estrelas, terminadaEm: x.agora } });
    const mod = (await c.modulos.findOne({ _id: t.moduloId }))!;
    if (estrelas > 0) {
      await concederXP(x, { quantia: R.XP.chefao, motivo: 'chefao', fonteTipo: 'modulo', fonteId: mod._id, materia: mod.materia }, nov);
      for (let k = 1; k <= estrelas; k++) await concederXP(x, { quantia: R.XP.chefaoEstrela, motivo: 'chefao_estrela', fonteTipo: 'modulo', fonteId: `${mod._id}:${k}`, materia: mod.materia }, nov);
      await incrementar(x, 'chefoes');
      await progredirMissao(x, 'semana_chefao', 1, 'inc', nov);
      if (estrelas === 3) { await incrementar(x, 'chefaoPerfeito'); await concederCristais(x, CRISTAIS_CHEFAO_PERFEITO, 'chefao_3', mod._id, nov); }
      // Ano 1 concluído numa matéria?
      const mods = await estadoTrilha(x, mod.materia);
      if (mods.filter(m => m.ano === 1).every(m => m.chefao.estrelas > 0)) await incrementar(x, 'ano1Concluido', 1, 'set');
      await avaliarConquistas(x, 'chefao', nov);
    } else {
      // revisão de reforço com as habilidades erradas, para hoje
      const erradas = new Set<string>();
      for (const s of finais) if (!s.correto && s.exercicioId) { const e = await c.exercicios.findOne({ _id: s.exercicioId }); if (e) erradas.add(e.habilidade); }
      for (const h of erradas) await c.revisao.updateOne({ userId: user._id, tipo: 'habilidade', itemId: h }, { $set: { vence: x.dia, prioridade: 2, atualizadoEm: x.agora }, $setOnInsert: { intervalo: 0, ease: 2.5, sequencia: 0, lapsos: 0 } }, { upsert: true });
      resultado.reforco = [...erradas];
    }
    resultado = { ...resultado, estrelas, moduloId: mod._id };
    await marcarDia(x, { minutos }, nov);
  } else if (primeiraVez) {
    if (exec.tipo === 'vocabulario') await marcarDia(x, { vocabulario: true, minutos }, nov);
    else await marcarDia(x, { minutos, diaRuim: exec.diaRuim }, nov);
  }
  const xpTotal = (await c.xp.aggregate<{ t: number }>([{ $match: { userId: user._id, criadoEm: { $gte: exec.iniciadaEm } } }, { $group: { _id: null, t: { $sum: '$quantia' } } }]).toArray())[0]?.t ?? xpAntes;
  if (primeiraVez) await c.execucoes.updateOne({ _id: exec._id }, { $set: { resultado } });
  return { ...(exec.resultado ?? {}), ...resultado, xp: xpTotal, tipo: exec.tipo };
}

/** Habilidades com acerto < 60% nas últimas 20 tentativas, ou com 3+ lapsos (seção 11.4). */
export async function pontosFracos(x: Ctx) {
  const [doms, lapsos, habs] = await Promise.all([
    x.c.dominio.find({ userId: x.user._id }).toArray(),
    x.c.revisao.find({ userId: x.user._id, tipo: { $ne: 'palavra' }, lapsos: { $gte: 3 } }).toArray(),
    x.c.habilidades.find({}).toArray(),
  ]);
  const nome = new Map(habs.map(h => [h._id, h.nome]));
  return doms.map(d => ({ habilidade: d.habilidade, nome: nome.get(d.habilidade) ?? d.habilidade, materia: d.habilidade.split('.')[0] as Materia, tentativas: d.ultimos.length, precisao: d.ultimos.length ? d.ultimos.filter(Boolean).length / d.ultimos.length : 1, lapsos: lapsos.find(l => l.itemId === d.habilidade)?.lapsos ?? 0, coroas: d.coroas }))
    .filter(d => (d.tentativas >= 5 && d.precisao < 0.6) || d.lapsos >= 3)
    .sort((a, b) => a.precisao - b.precisao);
}

export const nomeMateria = (m: Materia) => MATERIAS[m].nome;
