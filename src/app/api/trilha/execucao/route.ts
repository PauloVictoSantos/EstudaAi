import { z } from 'zod';
import { corpo, rota } from '@/lib/api';
import { iniciarExecucao } from '@/lib/trilha/servidor';

const Body = z.object({
  tipo: z.enum(['licao', 'revisao', 'chefao', 'treino', 'vocabulario']),
  ref: z.string().max(80).nullable().optional(),
  diaRuim: z.boolean().optional(),
  qtd: z.number().int().min(3).max(30).optional(),
});

/** Começa uma sessão: lição, revisão, chefão, treino de habilidade ou cartões de vocabulário. */
export const POST = rota(async (x, req) => {
  const b = await corpo(req, Body);
  const diaRuim = b.diaRuim || (await x.c.stats.findOne({ _id: x.user._id }))?.diaRuimEm === x.dia;
  return iniciarExecucao(x, b.tipo, b.ref ?? null, { diaRuim, qtd: b.qtd });
});
