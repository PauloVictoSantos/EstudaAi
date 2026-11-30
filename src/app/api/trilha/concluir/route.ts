import { z } from 'zod';
import { corpo, rota } from '@/lib/api';
import { novidades } from '@/lib/gamificacao/motor';
import { concluir } from '@/lib/trilha/servidor';

/** Fecha a sessão: XP da lição, coroas, estrelas do chefão, revisão zerada. Idempotente. */
export const POST = rota(async (x, req) => {
  const b = await corpo(req, z.object({ execucaoId: z.string() }));
  const nov = novidades();
  const r = await concluir(x, b.execucaoId, nov);
  return { ...r, novidades: nov };
});
