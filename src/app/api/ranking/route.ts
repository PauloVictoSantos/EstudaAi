import { NextResponse } from 'next/server';
import { z } from 'zod';
import { corpo, rota } from '@/lib/api';
import { ObjectId } from '@/lib/db';
import { codigoDe, MAX_SEGUINDO, ordemRanking, resumoPublico, social } from '@/lib/social';

/** Ranking: você + quem você segue, ordenado pelos pontos. ?por=semana → só o XP desta semana. */
export const GET = rota(async (x, req) => {
  const por = new URL(req.url).searchParams.get('por') === 'semana' ? 'semana' : 'total';
  const { users, seguindo } = await social();
  const ids = (await seguindo.find({ seguidorId: x.user._id }).limit(MAX_SEGUINDO).toArray()).map(s => s.seguidoId);
  const outros = ids.length ? await users.find({ _id: { $in: ids } }).toArray() : [];
  const [eu, ...lista] = await Promise.all([x.user, ...outros].map(resumoPublico));
  const ranking = [{ ...eu, eu: true }, ...lista.map(r => ({ ...r, eu: false }))].sort(ordemRanking(por));
  return { por, meuCodigo: await codigoDe(x.user), seguindo: lista.length, ranking: ranking.map((r, i) => ({ ...r, posicao: i + 1 })) };
});

const Acao = z.object({ acao: z.enum(['seguir', 'deixar']), busca: z.string().trim().min(1).max(200) });

/** Seguir alguém (pelo código de amigo ou pelo e-mail) ou deixar de seguir (pelo código). */
export const POST = rota(async (x, req) => {
  const { acao, busca } = await corpo(req, Acao);
  const { users, seguindo } = await social();
  const alvo = busca.includes('@')
    ? await users.findOne({ email: busca.toLowerCase() })
    : await users.findOne({ codigo: busca.toUpperCase().replace(/[^A-Z0-9]/g, '') });
  if (!alvo) return NextResponse.json({ error: 'NOT_FOUND', message: 'Ninguém encontrado com esse código ou e-mail.' }, { status: 404 });
  if (alvo._id.equals(x.user._id)) return NextResponse.json({ error: 'SELF', message: 'Esse é você. 🙂' }, { status: 400 });

  if (acao === 'deixar') {
    await seguindo.deleteOne({ seguidorId: x.user._id, seguidoId: alvo._id });
    return { ok: true, segue: false };
  }
  if (await seguindo.countDocuments({ seguidorId: x.user._id }) >= MAX_SEGUINDO)
    return NextResponse.json({ error: 'LIMIT', message: `Você já segue ${MAX_SEGUINDO} pessoas.` }, { status: 400 });
  await seguindo.updateOne({ seguidorId: x.user._id, seguidoId: alvo._id }, { $setOnInsert: { _id: new ObjectId(), em: new Date() } }, { upsert: true });
  return { ok: true, segue: true, codigo: await codigoDe(alvo) };
});
