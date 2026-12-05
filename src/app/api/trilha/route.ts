import { rota } from '@/lib/api';
import { estadoTrilha } from '@/lib/trilha/servidor';
import { isMateria, MATERIA_IDS } from '@/lib/trilha/materias';

/** GET /api/trilha?m=mat → módulos com o estado de cada lição. Sem ?m, devolve as 4 matérias. */
export const GET = rota(async (x, req) => {
  const m = new URL(req.url).searchParams.get('m');
  const lista = isMateria(m) ? [m] : MATERIA_IDS;
  const out: Record<string, Awaited<ReturnType<typeof estadoTrilha>>> = {};
  for (const mat of lista) out[mat] = await estadoTrilha(x, mat);
  return { materias: out, livre: x.prefs.livre, maratona: x.prefs.maratona };
});
