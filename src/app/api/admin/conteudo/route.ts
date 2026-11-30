import { ObjectId } from 'mongodb';
import { z } from 'zod';
import { corpo, rota } from '@/lib/api';
import { ErroTrilha } from '@/lib/trilha/servidor';
import type { Ctx } from '@/lib/gamificacao/motor';

// App pessoal: qualquer conta logada é admin, a não ser que ADMIN_EMAILS (separados por vírgula) esteja definido.
function exigirAdmin(x: Ctx) {
  const lista = (process.env.ADMIN_EMAILS ?? '').split(',').map(s => s.trim().toLowerCase()).filter(Boolean);
  if (lista.length && !lista.includes(x.user.email.toLowerCase())) throw new ErroTrilha('FORBIDDEN', 'Só para administradores.', 403);
}

/** Fila de revisão humana: relatos de erro, exercícios fora de circulação e dúvidas com 👎. */
export const GET = rota(async x => {
  exigirAdmin(x);
  const { c } = x;
  const [relatos, flagged, duvidas, licoes, custo] = await Promise.all([
    c.relatos.find({ resolvido: false }).sort({ criadoEm: -1 }).limit(100).toArray(),
    c.exercicios.find({ flagged: true }).limit(100).toArray(),
    c.duvidas.find({ util: false }).sort({ criadaEm: -1 }).limit(50).toArray(),
    c.licoes.aggregate<{ _id: string; n: number }>([{ $match: { status: 'publicado' } }, { $group: { _id: '$materia', n: { $sum: 1 } } }]).toArray(),
    c.chamadasIA.aggregate<{ _id: string; usd: number; n: number }>([{ $match: { criadaEm: { $gte: new Date(Date.now() - 30 * 864e5) } } }, { $group: { _id: '$recurso', usd: { $sum: '$custoUSD' }, n: { $sum: 1 } } }, { $sort: { usd: -1 } }]).toArray(),
  ]);
  return {
    relatos: relatos.map(r => ({ id: String(r._id), licaoId: r.licaoId, exercicioId: r.exercicioId, mensagem: r.mensagem, em: r.criadoEm })),
    flagged: flagged.map(e => ({ id: e._id, licaoId: e.licaoId, tipo: e.tipo, enunciado: e.publico.enunciado ?? `(gerador ${e.publico.gerador})` })),
    duvidas: duvidas.map(d => ({ id: String(d._id), licaoId: d.licaoId, pergunta: d.pergunta, resposta: d.resposta, em: d.criadaEm })),
    publicadas: Object.fromEntries(licoes.map(l => [l._id, l.n])),
    custo30d: custo.map(k => ({ recurso: k._id, usd: k.usd, chamadas: k.n })),
  };
});

export const POST = rota(async (x, req) => {
  exigirAdmin(x);
  const b = await corpo(req, z.object({ acao: z.enum(['resolver', 'reativar']), id: z.string() }));
  if (b.acao === 'resolver') {
    if (!ObjectId.isValid(b.id)) throw new ErroTrilha('NOT_FOUND', 'Relato não encontrado.', 404);
    await x.c.relatos.updateOne({ _id: new ObjectId(b.id) }, { $set: { resolvido: true } });
  } else {
    await x.c.exercicios.updateOne({ _id: b.id }, { $set: { flagged: false } });
    await x.c.relatos.updateMany({ exercicioId: b.id }, { $set: { resolvido: true } });
  }
  return { ok: true };
});
