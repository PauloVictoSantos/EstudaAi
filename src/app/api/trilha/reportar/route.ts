import { ObjectId } from 'mongodb';
import { z } from 'zod';
import { corpo, rota } from '@/lib/api';
import { ErroTrilha } from '@/lib/trilha/servidor';

/** "Reportar erro": o exercício sai de circulação na hora e aparece no /admin/conteudo. */
export const POST = rota(async (x, req) => {
  const b = await corpo(req, z.object({ licaoId: z.string().max(40).nullable().optional(), exercicioId: z.string().max(50).nullable().optional(), mensagem: z.string().max(1000).default('') }));
  if (!b.licaoId && !b.exercicioId) throw new ErroTrilha('INVALID_INPUT', 'Informe a lição ou o exercício.');
  await x.c.relatos.insertOne({ _id: new ObjectId(), userId: x.user._id, licaoId: b.licaoId ?? null, exercicioId: b.exercicioId ?? null, mensagem: b.mensagem, resolvido: false, criadoEm: x.agora });
  if (b.exercicioId) await x.c.exercicios.updateOne({ _id: b.exercicioId }, { $set: { flagged: true } });
  return { ok: true };
});
