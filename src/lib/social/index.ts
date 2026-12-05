import 'server-only';
// Ranking entre amigos: cada aluno segue quem quiser (pelo código de amigo ou pelo e-mail)
// e vê a lista ordenada pelo fogo (sequência de dias). Só leitura sobre os dados dos outros.
import { randomInt } from 'node:crypto';
import { cols, ObjectId, type UserDoc } from '@/lib/db';
import { criarCtx } from '@/lib/gamificacao/motor';
import { tcols } from '@/lib/trilha/db';
import { CONQUISTAS, LOJA } from '@/lib/gamificacao/catalogo';
import * as R from '@/lib/gamificacao/regras';

export interface SeguindoDoc { _id: ObjectId; seguidorId: ObjectId; seguidoId: ObjectId; em: Date }
export const MAX_SEGUINDO = 200;

const ALFABETO = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // sem 0/O, 1/I: fácil de ditar
const novoCodigo = () => Array.from({ length: 6 }, () => ALFABETO[randomInt(ALFABETO.length)]).join('');

let indices: Promise<unknown> | undefined;
export async function social() {
  const c = await cols();
  const d = c.users.db;
  const seguindo = d.collection<SeguindoDoc>('seguindo');
  indices ??= Promise.all([
    seguindo.createIndex({ seguidorId: 1, seguidoId: 1 }, { unique: true }),
    seguindo.createIndex({ seguidoId: 1 }),
    c.users.createIndex({ codigo: 1 }, { unique: true, sparse: true }),
  ]).catch(e => { indices = undefined; throw e; });
  await indices;
  return { users: c.users, seguindo };
}

/** Código de amigo do usuário (criado na primeira vez que é pedido). */
export async function codigoDe(user: UserDoc): Promise<string> {
  if (user.codigo) return user.codigo;
  const { users } = await social();
  for (let i = 0; i < 8; i++) {
    const codigo = novoCodigo();
    try {
      const r = await users.updateOne({ _id: user._id, codigo: { $exists: false } }, { $set: { codigo } });
      if (r.modifiedCount) return (user.codigo = codigo);
      const atual = await users.findOne({ _id: user._id }, { projection: { codigo: 1 } });
      if (atual?.codigo) return (user.codigo = atual.codigo);
    } catch (e) { if ((e as { code?: number }).code !== 11000) throw e; } // código repetido: tenta outro
  }
  throw new Error('Não foi possível gerar o código de amigo.');
}

export const nomePublico = (u: UserDoc) => u.nome?.trim() || 'Estudante';

/** Estado público de um aluno, calculado sem alterar nada dele (o fogo considera os protetores que ele ainda tem). */
export async function resumoPublico(user: UserDoc) {
  const x = await criarCtx(user);
  const { c, dia, prefs } = x;
  const seg = R.segundaDe(dia);
  const [st, docs, moldura] = await Promise.all([
    c.stats.findOne({ _id: user._id }),
    c.atividade.find({ userId: user._id, dia: { $gte: R.somaDias(dia, -420) } }, { projection: { dia: 1, conta: 1, tipo: 1, metaCumprida: 1 } }).toArray(),
    c.itens.findOne({ userId: user._id, equipado: true, itemId: { $in: LOJA.filter(i => i.tipo === 'moldura').map(i => i.id) } }),
  ]);
  const dias: Record<string, R.DiaResumo> = Object.fromEntries(docs.map(d => [d.dia, { conta: d.conta, tipo: d.tipo, metaCumprida: d.metaCumprida }]));
  for (const d of R.usarProtetores(R.diasFaltados(dias, dia, prefs.folga), st?.protetores ?? 0)) dias[d] = { conta: false, tipo: 'protegido' };
  const seq = st ? R.calcularSequencia(dias, dia, prefs.folga) : 0;
  const diasMeta = docs.filter(d => d.metaCumprida && d.dia >= seg && d.dia <= R.somaDias(seg, 6)).length;
  const nivel = R.nivelDe(st?.xpTotal ?? 0);
  return {
    codigo: await codigoDe(user), nome: nomePublico(user),
    nivel: nivel.nivel, titulo: nivel.titulo, xpTotal: st?.xpTotal ?? 0,
    seq, seqMelhor: Math.max(st?.seqMelhor ?? 0, seq), corChama: R.corChama(seq),
    estudouHoje: !!dias[dia]?.conta,
    liga: R.liga(diasMeta), diasMeta,
    moldura: moldura ? LOJA.find(i => i.id === moldura.itemId)?.cor ?? null : null,
  };
}
export type ResumoPublico = Awaited<ReturnType<typeof resumoPublico>>;

/** Ordem do ranking: maior fogo; empate → maior recorde; depois mais XP. */
export const ordemRanking = (a: ResumoPublico, b: ResumoPublico) => b.seq - a.seq || b.seqMelhor - a.seqMelhor || b.xpTotal - a.xpTotal;

/** Conquistas visíveis no perfil de outra pessoa (as secretas aparecem só se ela já ganhou). */
export async function conquistasPublicas(userId: ObjectId) {
  const minhas = await (await tcols()).conquistas.find({ userId }).sort({ em: -1 }).toArray();
  return minhas.map(m => {
    const k = CONQUISTAS.find(k => k.id === m.conquistaId);
    return k ? { id: k.id, nome: k.nome, descricao: k.descricao, icone: k.icone, em: m.em } : null;
  }).filter(Boolean);
}
