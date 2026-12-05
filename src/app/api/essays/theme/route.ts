import { NextResponse } from 'next/server';
import { z } from 'zod';
import { requireUser } from '@/lib/auth';
import { generateTheme, hasAI } from '@/lib/ai';
import { THEMES } from '@/lib/essay';
import { LimiteIA, liberarIA } from '@/lib/ia';

const Body = z.object({ used: z.array(z.string()) });

/** Tema inédito: gerado por Claude quando disponível; senão, o próximo tema da lista que ainda não foi usado. */
export async function POST(req: Request) {
  const user = await requireUser();
  if (user instanceof NextResponse) return user;
  const used = Body.safeParse(await req.json().catch(() => null)).data?.used ?? [];
  if (hasAI()) {
    try {
      const { onUso } = await liberarIA(user._id, 'tema_redacao');
      return NextResponse.json({ theme: await generateTheme(used, onUso), generated: true });
    } catch (e) { if (!(e instanceof LimiteIA)) console.error(e); /* limite ou falha: cai para a lista */ }
  }
  const free = THEMES.filter(t => !used.includes(t.title));
  const pool = free.length ? free : THEMES;
  return NextResponse.json({ theme: pool[Math.floor(Math.random() * pool.length)], generated: false });
}
