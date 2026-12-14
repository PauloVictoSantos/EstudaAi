import { NextResponse } from 'next/server';
import { rota } from '@/lib/api';
import { medalha } from '@/lib/gamificacao/medalhas';

/** PATCH /api/medalhas/:id/visto (GAM-002 §10, BR-GAM-011): o aluno viu o tier atual; "Nova"/"Evoluiu" vira desbloqueada. */
export const PATCH = rota(async (x, _req, p) => {
  if (!medalha(p.id)) return NextResponse.json({ error: 'NOT_FOUND', message: 'Medalha não encontrada.' }, { status: 404 });
  const d = await x.c.medalhas.findOne({ userId: x.user._id, medalhaId: p.id });
  if (d && d.vistoTier < d.tier) await x.c.medalhas.updateOne({ _id: d._id }, { $set: { vistoTier: d.tier } });
  return { ok: true };
});
