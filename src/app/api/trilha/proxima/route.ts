import { NextResponse } from 'next/server';
import { rota } from '@/lib/api';
import { estadoTrilha } from '@/lib/trilha/servidor';
import { isMateria } from '@/lib/trilha/materias';

/** GET /api/trilha/proxima?m=mat → a próxima lição disponível da matéria (para emendar uma lição na outra). */
export const GET = rota(async (x, req) => {
  const m = new URL(req.url).searchParams.get('m');
  if (!isMateria(m)) return NextResponse.json({ error: 'INVALID_INPUT', message: 'Matéria inválida.' }, { status: 400 });
  const mods = await estadoTrilha(x, m);
  const licoes = mods.flatMap(md => md.licoes);
  const l = licoes.find(li => li.atual && li.id) ?? licoes.find(li => li.id && li.status === 'disponivel');
  const chefao = mods.find(md => md.chefao.status === 'disponivel');
  return { licao: l ? { id: l.id, titulo: l.titulo, posicao: l.posicao, minutos: l.minutos } : null, chefao: chefao ? { moduloId: chefao.id, titulo: chefao.titulo } : null };
});
