import 'server-only';
import { NextResponse } from 'next/server';
import { z } from 'zod';
import { requireUser } from './auth';
import type { UserDoc } from './db';
import { criarCtx, type Ctx } from './gamificacao/motor';
import { ErroTrilha } from './trilha/servidor';
import { LimiteIA } from './ia';

/** Envolve uma rota: exige login, cria o contexto (dia de estudo, prefs) e traduz erros conhecidos. */
export function rota<T>(fn: (x: Ctx, req: Request, params: Record<string, string>) => Promise<T | NextResponse>) {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- o Next tipa params por rota; aqui todos são strings
  return async (req: Request, ctx: { params: Promise<any> }) => {
    const user = await requireUser();
    if (user instanceof NextResponse) return user;
    try {
      const r = await fn(await criarCtx(user as UserDoc), req, ((await ctx?.params) ?? {}) as Record<string, string>);
      return r instanceof NextResponse ? r : NextResponse.json(r);
    } catch (e) {
      if (e instanceof ErroTrilha) return NextResponse.json({ error: e.codigo, message: e.message, ...(e.detalhes ? { details: e.detalhes } : {}) }, { status: e.status });
      if (e instanceof LimiteIA) return NextResponse.json({ error: e.motivo === 'sem_ia' ? 'SEM_IA' : 'LIMITE_IA', message: e.message }, { status: e.motivo === 'sem_ia' ? 503 : 429 });
      if (e instanceof z.ZodError) return NextResponse.json({ error: 'INVALID_INPUT', message: e.issues.map(i => `${i.path.join('.')}: ${i.message}`).join('; ') }, { status: 400 });
      if (e instanceof Error && e.message.startsWith('LLM_INVALID_OUTPUT')) return NextResponse.json({ error: 'LLM_INVALID_OUTPUT', message: 'Não consegui corrigir agora. Sua resposta foi guardada; tente de novo em instantes.' }, { status: 502 });
      console.error(e);
      return NextResponse.json({ error: 'INTERNAL', message: e instanceof Error ? e.message : 'Erro interno' }, { status: 500 });
    }
  };
}

export async function corpo<S extends z.ZodTypeAny>(req: Request, schema: S): Promise<z.infer<S>> {
  return schema.parse(await req.json().catch(() => ({})));
}
