import { rota } from '@/lib/api';
import { resumirTrilhas } from '@/lib/trilha/resumoTrilhas';

/** GET /api/trilha/resumo → progresso de cada trilha (para o seletor de matéria), sem montar as trilhas inteiras. */
export const GET = rota(async x => {
  const [mods, licoes, prog] = await Promise.all([
    x.c.modulos.find({}, { projection: { materia: 1, titulos: 1 } }).toArray(),
    x.c.licoes.find({ status: 'publicado' }, { projection: { moduloId: 1, materia: 1 } }).toArray(),
    x.c.progresso.find({ userId: x.user._id }, { projection: { licaoId: 1, materia: 1, coroas: 1, etapas: 1, etapasEscala: 1, status: 1 } }).toArray(),
  ]);
  return { trilhas: resumirTrilhas(mods, licoes, prog) };
});
