import { ObjectId } from 'mongodb';
import { z } from 'zod';
import { corpo, rota } from '@/lib/api';
import { acharCenario } from '@/lib/ia/trilha';
import { ErroTrilha } from '@/lib/trilha/servidor';
import { hasGemini } from '@/lib/gemini';

/** Começa uma conversa num cenário (a 1ª fala da IA já vem pronta, sem custo). */
export const POST = rota(async (x, req) => {
  const b = await corpo(req, z.object({ cenario: z.string().max(40) }));
  if (!hasGemini()) throw new ErroTrilha('SEM_IA', 'A conversa precisa da IA: defina GEMINI_API_KEY no .env.local.', 503);
  const cen = acharCenario(b.cenario);
  if (!cen) throw new ErroTrilha('NOT_FOUND', 'Cenário não encontrado.', 404);
  const _id = new ObjectId();
  await x.c.conversas.insertOne({ _id, userId: x.user._id, cenario: cen.id, papel: cen.papel, nivel: x.prefs.nivelIngles, modo: 'texto', palavrasAlvo: cen.palavras, turnos: [{ papel: 'ai', texto: cen.abertura, em: x.agora }], iniciadaEm: x.agora, terminadaEm: null, resumo: null });
  return { id: String(_id) };
});
