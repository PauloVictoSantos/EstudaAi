import { z } from 'zod';
import { corpo, rota } from '@/lib/api';
import { novidades } from '@/lib/gamificacao/motor';
import { concluir } from '@/lib/trilha/servidor';

/** Fecha a sessão: XP e diamantes por etapa da lição, coroas, estrelas do chefão, revisão zerada. Idempotente. */
export const POST = rota(async (x, req) => {
  // pulados: questões que o aluno pulou (só existe no navegador); só podem reduzir o ganho (m_retry)
  const b = await corpo(req, z.object({ execucaoId: z.string(), pulados: z.array(z.number().int().min(0).max(500)).max(500).optional() }));
  const nov = novidades();
  const r = await concluir(x, b.execucaoId, nov, { pulados: b.pulados });
  return { ...r, novidades: nov };
});
