import { NextResponse } from 'next/server';
import { z } from 'zod';
import { requireUser } from '@/lib/auth';
import { cols, ObjectId } from '@/lib/db';
import { countWords } from '@/lib/essay';
import { awardXp } from '@/lib/progress';
import { avaliarConquistas, concederXP, criarCtx, incrementar, progredirMissao } from '@/lib/gamificacao/motor';
import { XP } from '@/lib/gamificacao/regras';

const c = z.number().min(0).max(200);
const Body = z.object({ themeTitle: z.string(), mode: z.string(), text: z.string().min(1).max(20000), comps: z.object({ c1: c, c2: c, c3: c, c4: c, c5: c }) });

const view = (e: { _id: ObjectId; total: number; words: number; createdAt: Date; themeTitle: string; comps: unknown }) =>
  ({ id: String(e._id), total: e.total, words: e.words, at: e.createdAt, themeTitle: e.themeTitle, comps: e.comps });

export async function GET() {
  const user = await requireUser();
  if (user instanceof NextResponse) return user;
  const { essays } = await cols();
  return NextResponse.json((await essays.find({ userId: user._id }).sort({ createdAt: -1 }).limit(20).toArray()).map(view));
}

/** Salva uma versão da redação (o texto do aluno, não arquivo). */
export async function POST(req: Request) {
  const user = await requireUser();
  if (user instanceof NextResponse) return user;
  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: 'INVALID_INPUT' }, { status: 400 });
  const b = parsed.data, { essays } = await cols();
  const doc = { _id: new ObjectId(), userId: user._id, ...b, total: Object.values(b.comps).reduce((x, y) => x + y, 0), words: countWords(b.text), createdAt: new Date() };
  const ultimas = await essays.find({ userId: user._id }).sort({ createdAt: -1 }).limit(3).toArray();
  await essays.insertOne(doc);
  const xp = await awardXp(user, 'essay', doc.createdAt, String(doc._id));
  // +20 XP se superar a média das últimas 3 (seção 5.2); contadores das conquistas Redator e Nota 900
  const x = await criarCtx(user), nov = xp.novidades;
  const media = ultimas.length ? ultimas.reduce((a, e) => a + e.total, 0) / ultimas.length : Infinity;
  if (doc.total > media) xp.gained += await concederXP(x, { quantia: XP.redacaoSuperou, motivo: 'redacao_superou', fonteTipo: 'essay', fonteId: String(doc._id), materia: 'por' }, nov);
  await incrementar(x, 'redacoes');
  await incrementar(x, 'maiorRedacao', doc.total, 'max');
  await progredirMissao(x, 'semana_redacao', 1, 'inc', nov);
  await avaliarConquistas(x, 'redacao', nov);
  return NextResponse.json({ version: view(doc), xp });
}
