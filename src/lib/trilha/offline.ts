import 'server-only';
// Modo offline (seção 6.8): o pacote que o aparelho baixa e a importação do que foi estudado sem internet.
// Ao voltar a conexão, o servidor refaz a correção de cada resposta (o gabarito do servidor é o que vale)
// na data em que ela foi dada: XP, sequência e revisão ficam como se você estivesse online.
import { ObjectId } from 'mongodb';
import { z } from 'zod';
import type { UserDoc } from '@/lib/db';
import { criarCtx, type Ctx, type Novidades } from '@/lib/gamificacao/motor';
import { somaDias } from '@/lib/gamificacao/regras';
import { duplicado } from './db';
import { MATERIA_IDS, type Materia } from './materias';
import { concluir, ErroTrilha, estadoTrilha, licaoPublica, responder } from './servidor';

export const LIMITES_OFFLINE = [4, 8, 12, 20] as const;
export const LIMITE_MAXIMO = 20;

/**
 * Escolhe até `limite` lições: a partir da lição atual de cada matéria, alternando entre as matérias
 * (1 de cada, depois a 2ª de cada…). `excluir`: lições que o aparelho já tem ou já concluiu offline.
 */
export async function montarPacote(x: Ctx, o: { limite?: number; materias?: Materia[]; excluir?: string[] } = {}) {
  const { c, user, dia } = x;
  const limite = Math.max(0, Math.min(LIMITE_MAXIMO, o.limite ?? 8));
  const fora = new Set(o.excluir ?? []);
  const filas: string[][] = [];
  for (const m of o.materias?.length ? o.materias : MATERIA_IDS) {
    const lista = (await estadoTrilha(x, m)).flatMap(md => md.licoes).filter(l => l.id);
    const i = lista.findIndex(l => l.atual);
    if (i >= 0) filas.push(lista.slice(i).map(l => l.id!).filter(id => !fora.has(id)).slice(0, limite));
  }
  const ids: string[] = [];
  for (let k = 0; ids.length < limite && filas.some(q => q.length > k); k++) for (const q of filas) if (q[k] && ids.length < limite) ids.push(q[k]);
  const [licoes, exercicios, conhecidas, devidas] = await Promise.all([
    c.licoes.find({ _id: { $in: ids }, status: 'publicado' }).toArray(),
    c.exercicios.find({ licaoId: { $in: ids }, status: 'publicado', flagged: false, tipo: { $ne: 'dissertativa' } }).sort({ licaoId: 1, posicao: 1 }).toArray(),
    c.revisao.find({ userId: user._id, tipo: 'palavra' }, { projection: { itemId: 1 } }).toArray(),
    c.revisao.find({ userId: user._id, tipo: 'palavra', vence: { $lte: somaDias(dia, 7) } }, { projection: { itemId: 1 } }).toArray(),
  ]);
  const ja = new Set(conhecidas.map(k => k.itemId));
  const novas = (await c.palavras.find({}).sort({ rank: 1 }).limit(ja.size + 40).toArray()).filter(p => !ja.has(p._id)).slice(0, 24);
  const revisar = await c.palavras.find({ _id: { $in: devidas.map(d => d.itemId) } }).toArray();
  return {
    versao: Date.now(), dia,
    licoes: ids.flatMap(id => {
      const l = licoes.find(d => d._id === id);
      return l ? [{ licao: licaoPublica(l), exercicios: exercicios.filter(e => e.licaoId === id) }] : [];
    }),
    palavras: { novas, revisar },
  };
}
export type Pacote = Awaited<ReturnType<typeof montarPacote>>;

const Item = z.union([
  z.object({ k: z.literal('ex'), exercicioId: z.string().max(60), seedBase: z.number().int().nonnegative() }),
  z.object({ k: z.literal('palavra'), palavraId: z.string().max(80), nova: z.boolean() }),
]);
export const ExecucaoOffline = z.object({
  clienteId: z.string().uuid(),
  tipo: z.enum(['licao', 'vocabulario']),
  ref: z.string().max(60).nullable(),
  iniciadaEm: z.number(),
  itens: z.array(Item).min(1).max(60),
  respostas: z.array(z.object({ slot: z.number().int().min(0).max(59), resposta: z.unknown(), dicas: z.number().int().min(0).max(5).default(0), em: z.number(), rodada: z.number().int().min(1).max(50).default(1) })).max(400),
  concluida: z.boolean(),
});
export type ExecucaoOffline = z.input<typeof ExecucaoOffline>;

/** Datas do aparelho: nunca no futuro nem mais velhas que 30 dias. */
const data = (ms: number) => new Date(Math.min(Date.now(), Math.max(Date.now() - 30 * 864e5, ms)));

export async function importarExecucao(user: UserDoc, run: ExecucaoOffline, nov: Novidades) {
  const x0 = await criarCtx(user, data(run.iniciadaEm));
  const { c } = x0;
  if (await c.execucoes.findOne({ userId: user._id, clienteId: run.clienteId })) return { clienteId: run.clienteId, status: 'ja_importada' as const };
  const exIds = run.itens.flatMap(i => (i.k === 'ex' ? [i.exercicioId] : []));
  if (exIds.length && (await c.exercicios.countDocuments({ _id: { $in: exIds } })) !== new Set(exIds).size) return { clienteId: run.clienteId, status: 'conteudo_mudou' as const };
  const _id = new ObjectId();
  try {
    await c.execucoes.insertOne({ _id, clienteId: run.clienteId, userId: user._id, tipo: run.tipo, refId: run.ref, itens: run.itens, dia: x0.dia, iniciadaEm: x0.agora, terminadaEm: null, combo: 0, maiorCombo: 0 });
  } catch (e) { if (duplicado(e)) return { clienteId: run.clienteId, status: 'ja_importada' as const }; throw e; }
  if (run.tipo === 'licao' && run.ref) {
    const l = await c.licoes.findOne({ _id: run.ref });
    if (l) await c.progresso.updateOne({ userId: user._id, licaoId: l._id }, { $setOnInsert: { moduloId: l.moduloId, materia: l.materia, status: 'em_andamento', precisao: null, melhor: null, iniciadaEm: x0.agora, concluidaEm: null, diaConclusao: null } }, { upsert: true });
  }
  let aceitas = 0, ultima = run.iniciadaEm;
  for (const r of [...run.respostas].sort((a, b) => a.em - b.em)) {
    try {
      await responder(await criarCtx(user, data(r.em)), String(_id), r.slot, r.resposta as never, r.dicas ?? 0, nov, undefined, r.rodada ?? 1);
      aceitas++; ultima = Math.max(ultima, r.em);
    } catch (e) { if (!(e instanceof ErroTrilha)) throw e; } // resposta repetida ou inválida: ignora
  }
  let resultado: Record<string, unknown> | null = null;
  if (run.concluida) resultado = await concluir(await criarCtx(user, data(ultima)), String(_id), nov);
  return { clienteId: run.clienteId, status: 'importada' as const, aceitas, resultado };
}
