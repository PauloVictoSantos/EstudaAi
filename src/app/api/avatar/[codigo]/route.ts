import { NextResponse } from 'next/server';
import { requireUser } from '@/lib/auth';
import { social } from '@/lib/social';

/** Foto de perfil pelo código de amigo (só para quem está logado). */
export async function GET(_req: Request, ctx: { params: Promise<{ codigo: string }> }) {
  const eu = await requireUser();
  if (eu instanceof NextResponse) return eu;
  const { codigo } = await ctx.params;
  const { users, avatares } = await social();
  const u = await users.findOne({ codigo: codigo.toUpperCase() }, { projection: { _id: 1 } });
  const a = u ? await avatares.findOne({ _id: u._id }) : null;
  if (!a) return new NextResponse(null, { status: 404 });
  return new NextResponse(new Uint8Array(a.data.buffer), {
    headers: { 'content-type': a.mime, 'cache-control': 'private, max-age=31536000, immutable', 'x-content-type-options': 'nosniff' },
  });
}
