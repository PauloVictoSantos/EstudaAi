import { NextResponse } from 'next/server';
import { z } from 'zod';
import { corpo, rota } from '@/lib/api';
import { ObjectId } from '@/lib/db';
import { chavePublica, pushCols } from '@/lib/push';

/** Chave pública para o navegador se inscrever + quantos aparelhos deste aluno recebem notificações. */
export const GET = rota(async x => {
  const { subs } = await pushCols();
  return { chave: chavePublica(), aparelhos: await subs.countDocuments({ userId: x.user._id }) };
});

const Inscricao = z.object({ endpoint: z.string().url().max(2000), keys: z.object({ p256dh: z.string().max(200), auth: z.string().max(100) }) });

/** Guarda a inscrição deste aparelho. */
export const POST = rota(async (x, req) => {
  const s = await corpo(req, Inscricao);
  const { subs } = await pushCols();
  await subs.updateOne({ endpoint: s.endpoint },
    { $set: { userId: x.user._id, keys: s.keys, agente: req.headers.get('user-agent')?.slice(0, 200) ?? null }, $setOnInsert: { _id: new ObjectId(), criadoEm: new Date(), usadoEm: null } },
    { upsert: true });
  return { ok: true };
});

/** Desliga as notificações deste aparelho. */
export const DELETE = rota(async (x, req) => {
  const { endpoint } = await corpo(req, z.object({ endpoint: z.string().max(2000) }));
  const { subs } = await pushCols();
  await subs.deleteOne({ endpoint, userId: x.user._id });
  return NextResponse.json({ ok: true });
});
