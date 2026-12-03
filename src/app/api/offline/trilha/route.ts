import { z } from 'zod';
import { corpo, rota } from '@/lib/api';
import { novidades } from '@/lib/gamificacao/motor';
import { ExecucaoOffline, importarExecucao, montarPacote } from '@/lib/trilha/offline';

/** Pacote para estudar sem internet: as próximas lições de cada matéria (com gabarito) e palavras de inglês. */
export const GET = rota(async x => montarPacote(x));

/** Sincroniza o que foi estudado offline. Idempotente pelo clienteId de cada sessão. */
export const POST = rota(async (x, req) => {
  const b = await corpo(req, z.object({ execucoes: z.array(ExecucaoOffline).max(50) }));
  const nov = novidades();
  const resultados = [];
  for (const run of b.execucoes) resultados.push(await importarExecucao(x.user, run, nov));
  return { resultados, novidades: nov };
});
