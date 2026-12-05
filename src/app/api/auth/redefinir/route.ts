import { NextResponse } from 'next/server';
import { createHash } from 'node:crypto';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { cols } from '@/lib/db';
import { createSession } from '@/lib/auth';

const Body = z.object({ token: z.string().min(20).max(200), password: z.string().min(8).max(200) });

/** Troca a senha usando o token do e-mail e já entra na conta. */
export async function POST(req: Request) {
  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    const curta = parsed.error.issues.some(i => i.path[0] === 'password');
    return NextResponse.json({ error: 'INVALID_INPUT', message: curta ? 'A nova senha precisa ter pelo menos 8 caracteres.' : 'Link inválido. Peça um novo na tela de login.' }, { status: 400 });
  }
  const { users, resets } = await cols();
  const hash = createHash('sha256').update(parsed.data.token).digest('hex');
  // marca como usado de forma atômica: o mesmo link não funciona duas vezes
  const reset = await resets.findOneAndUpdate({ hash, usedAt: null, expiresAt: { $gt: new Date() } }, { $set: { usedAt: new Date() } });
  if (!reset) return NextResponse.json({ error: 'INVALID_TOKEN', message: 'Este link expirou ou já foi usado. Peça um novo na tela de login.' }, { status: 400 });

  await users.updateOne({ _id: reset.userId }, { $set: { passwordHash: await bcrypt.hash(parsed.data.password, 10) } });
  // outros links pendentes da mesma conta deixam de valer
  await resets.updateMany({ userId: reset.userId, usedAt: null }, { $set: { usedAt: new Date() } });
  await createSession(reset.userId.toHexString());
  return NextResponse.json({ ok: true });
}
