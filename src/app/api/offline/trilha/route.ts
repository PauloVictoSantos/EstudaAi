import { z } from 'zod';
import { corpo, rota } from '@/lib/api';
import { novidades } from '@/lib/gamificacao/motor';
import { ExecucaoOffline, importarExecucao, LIMITE_MAXIMO, montarPacote } from '@/lib/trilha/offline';
import { isMateria } from '@/lib/trilha/materias';

/** Pacote para estudar sem internet: as próximas lições de cada matéria (com gabarito) e palavras de inglês. */
// ?limite=8&materias=mat,ing&excluir=id1,id2
export const GET = rota(async (x, req) => {
  const q = new URL(req.url).searchParams;
  const limite = Math.min(LIMITE_MAXIMO, Math.max(0, Number(q.get('limite') ?? 8) || 0));
  const materias = (q.get('materias') ?? '').split(',').filter(isMateria);
  const excluir = (q.get('excluir') ?? '').split(',').filter(Boolean).slice(0, 200);
  return montarPacote(x, { limite, materias, excluir });
});

/** Sincroniza o que foi estudado offline. Idempotente pelo clienteId de cada sessão. */
export const POST = rota(async (x, req) => {
  const b = await corpo(req, z.object({ execucoes: z.array(ExecucaoOffline).max(50) }));
  const nov = novidades();
  const resultados = [];
  for (const run of b.execucoes) resultados.push(await importarExecucao(x.user, run, nov));
  return { resultados, novidades: nov };
});
