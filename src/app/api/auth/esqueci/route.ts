import { NextResponse } from 'next/server';
import { createHash, randomBytes } from 'node:crypto';
import { z } from 'zod';
import { cols, ObjectId } from '@/lib/db';
import { enviarEmail } from '@/lib/email';

const Body = z.object({ email: z.string().email() });
const VALIDADE_MS = 60 * 60 * 1000; // 1 hora
const INTERVALO_MS = 60 * 1000; // no máximo um e-mail por minuto para a mesma conta

/** Pede um link de redefinição de senha. Responde igual exista ou não a conta (não revela quem tem cadastro). */
export async function POST(req: Request) {
  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: 'INVALID_INPUT', message: 'Informe um e-mail válido.' }, { status: 400 });
  const ok = NextResponse.json({ ok: true });
  const { users, resets } = await cols();
  const user = await users.findOne({ email: parsed.data.email.trim().toLowerCase() });
  if (!user) return ok;

  const recente = await resets.findOne({ userId: user._id, createdAt: { $gt: new Date(Date.now() - INTERVALO_MS) } });
  if (recente) return ok;

  const token = randomBytes(32).toString('base64url');
  const hash = createHash('sha256').update(token).digest('hex');
  await resets.insertOne({ _id: new ObjectId(), userId: user._id, hash, expiresAt: new Date(Date.now() + VALIDADE_MS), usedAt: null, createdAt: new Date() });

  const base = process.env.APP_URL || new URL(req.url).origin;
  const link = `${base}/redefinir?token=${token}`;
  try {
    await enviarEmail(user.email, 'Redefinir sua senha do EstudaAI',
      `Recebemos um pedido para redefinir sua senha.\n\nAbra este link para criar uma nova (vale por 1 hora):\n${link}\n\nSe não foi você, ignore este e-mail: sua senha continua a mesma.`,
      `<p>Recebemos um pedido para redefinir sua senha.</p><p><a href="${link}">Criar uma nova senha</a> (o link vale por 1 hora).</p><p>Se não foi você, ignore este e-mail: sua senha continua a mesma.</p>`);
  } catch (e) {
    console.error(e);
    await resets.deleteOne({ hash });
    return NextResponse.json({ error: 'EMAIL_FAILED', message: 'Não foi possível enviar o e-mail agora. Tente de novo em alguns minutos.' }, { status: 502 });
  }
  return ok;
}
